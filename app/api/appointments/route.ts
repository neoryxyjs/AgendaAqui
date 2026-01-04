import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { createCalendarEvent } from "@/lib/google-calendar";
import { sendNewAppointmentNotification } from "@/lib/email";

// Obtener todas las citas
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Establecer contexto del usuario para RLS
    await setUserContext(userId);

    const where: { userId: string; date?: string } = { userId };
    if (date) {
      where.date = date;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        service: {
          select: {
            id: true,
            name: true,
            duration: true,
          },
        },
      },
      orderBy: [
        { date: "asc" },
        { time: "asc" },
      ],
    });

    return NextResponse.json({
      appointments,
      total: appointments.length,
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json(
      { error: "Error al obtener las citas" },
      { status: 500 }
    );
  }
}

// Crear nueva cita
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientName, clientPhone, clientEmail, date, time, serviceId, userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Establecer contexto del usuario para RLS
    await setUserContext(userId);

    // Validar que no haya conflicto de horario
    const conflict = await prisma.appointment.findFirst({
      where: {
        userId,
        date,
        time,
        status: {
          not: "cancelled",
        },
      },
    });

    if (conflict) {
      return NextResponse.json(
        {
          error: "Ya existe una cita en este horario. Por favor, selecciona otro.",
          conflict: true,
        },
        { status: 409 }
      );
    }

    // Obtener duración del servicio si se proporciona serviceId
    let duration = 30; // Default
    if (serviceId) {
      const service = await prisma.service.findFirst({
        where: { id: serviceId, userId },
      });
      if (service) {
        duration = service.duration;
      }
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        clientName,
        clientPhone,
        clientEmail: clientEmail || null,
        date,
        time,
        duration,
        status: "pending",
        userId,
        serviceId: serviceId || null,
      },
    });

    // Obtener servicio para el mensaje
    const service = serviceId 
      ? await prisma.service.findFirst({ where: { id: serviceId, userId } })
      : null;

    // Crear evento en Google Calendar si está configurado
    try {
      const calendarEventId = await createCalendarEvent(userId, {
        clientName,
        date,
        time,
        duration,
        serviceName: service?.name,
        notes: body.notes || null,
      });

      // Actualizar appointment con el ID del evento (convertir undefined a null)
      const eventId = calendarEventId || null;
      await prisma.appointment.update({
        where: { id: newAppointment.id },
        data: { googleCalendarEventId: eventId },
      });

      newAppointment.googleCalendarEventId = eventId;
    } catch (error) {
      // Si falla la creación en Google Calendar, no fallar la cita
      console.error("Error creating Google Calendar event:", error);
    }

    // Enviar notificación al dueño si está configurado
    try {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const notificationSettings = await prisma.notificationSettings.findUnique({
        where: { userId },
      });

      if (user && (notificationSettings?.ownerNewAppointment !== false)) {
        await sendNewAppointmentNotification(user.email, {
          clientName,
          clientPhone,
          clientEmail,
          date,
          time,
          serviceName: service?.name,
          duration,
        });
      }
    } catch (error) {
      console.error("Error sending owner notification:", error);
    }

    // Enviar mensaje de confirmación por WhatsApp si está configurado
    try {
      const whatsappConfig = await prisma.whatsAppConfig.findUnique({
        where: { userId },
      });

      if (whatsappConfig?.isActive && whatsappConfig.autoReply && clientPhone) {
        const { sendWhatsAppMessage } = await import('@/lib/whatsapp-baileys');
        
        // Formatear mensaje de confirmación
        let confirmationMessage = whatsappConfig.confirmationMessage || 
          `✅ ¡Cita confirmada!

📅 Fecha: ${date}
🕐 Hora: ${time}
💇 Servicio: ${service?.name || 'Servicio general'}
${service?.price ? `💰 Precio: $${service.price.toLocaleString('es-CL')}` : ''}

¡Te esperamos! 👋`;

        // Reemplazar variables
        confirmationMessage = confirmationMessage
          .replace(/\[FECHA\]/g, new Date(date).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }))
          .replace(/\[HORA\]/g, time)
          .replace(/\[SERVICIO\]/g, service?.name || 'Servicio general')
          .replace(/\[PRECIO\]/g, service?.price ? service.price.toLocaleString('es-CL') : '')
          .replace(/\[NOMBRE\]/g, clientName);

        await sendWhatsAppMessage(userId, clientPhone, confirmationMessage);
      }
    } catch (error) {
      // Si falla el envío de WhatsApp, no fallar la cita
      console.error("Error sending WhatsApp confirmation:", error);
    }

    return NextResponse.json({
      success: true,
      appointment: newAppointment,
      message: "Cita creada exitosamente",
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    
    // Error de constraint único (doble reserva)
    if (error && typeof error === 'object' && 'code' in error && error.code === "P2002") {
      return NextResponse.json(
        {
          error: "Ya existe una cita en este horario. Por favor, selecciona otro.",
          conflict: true,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Error al crear la cita" },
      { status: 500 }
    );
  }
}

// Actualizar estado de cita
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Establecer contexto del usuario para RLS
    await setUserContext(userId);

    const appointment = await prisma.appointment.findFirst({
      where: {
        id,
        userId, // Asegurar que la cita pertenece al usuario
      },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Cita no encontrada" },
        { status: 404 }
      );
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      appointment: updatedAppointment,
      message: "Estado de cita actualizado",
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return NextResponse.json(
      { error: "Error al actualizar la cita" },
      { status: 500 }
    );
  }
}

// Eliminar cita
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (!id || !userId) {
      return NextResponse.json(
        { error: "ID de cita y userId son requeridos" },
        { status: 400 }
      );
    }

    // Establecer contexto del usuario para RLS
    await setUserContext(userId);

    // Verificar que la cita pertenece al usuario
    const appointment = await prisma.appointment.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Cita no encontrada" },
        { status: 404 }
      );
    }

    await prisma.appointment.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Cita eliminada exitosamente",
    });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return NextResponse.json(
      { error: "Error al eliminar la cita" },
      { status: 500 }
    );
  }
}

