import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateAvailableSlots, getAvailableDates } from "@/lib/availability";

// API para el bot de WhatsApp
// Este endpoint recibe mensajes del bot y devuelve respuestas

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      phoneNumber, // Número del cliente que escribe
      message, // Mensaje recibido
      userId, // ID del negocio (se obtiene del número de WhatsApp configurado)
    } = body;

    if (!phoneNumber || !userId) {
      return NextResponse.json(
        { error: "phoneNumber y userId son requeridos" },
        { status: 400 }
      );
    }

    await prisma.$executeRawUnsafe(`SET LOCAL app.user_id = '${userId}'`);

    // Obtener configuración del negocio
    const businessHours = await prisma.businessHours.findUnique({
      where: { userId },
    });

    const lunchBreak = await prisma.lunchBreak.findUnique({
      where: { userId },
    });

    const services = await prisma.service.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
    });

    // Procesar mensaje (simplificado - en producción usarías un sistema de NLP)
    const messageLower = message.toLowerCase().trim();

    // Si el mensaje contiene palabras clave de inicio
    if (messageLower.match(/hola|hi|buenos|dias|tardes|quiero|agendar|cita|reservar/)) {
      // Mostrar servicios disponibles
      if (services.length === 0) {
        return NextResponse.json({
          response: "Lo siento, no hay servicios disponibles en este momento.",
          type: "text",
        });
      }

      let servicesText = "¡Hola! 👋 Estos son nuestros servicios disponibles:\n\n";
      services.forEach((service, index) => {
        servicesText += `${index + 1}. ${service.name} (${service.duration} min)`;
        if (service.price) {
          servicesText += ` - $${service.price}`;
        }
        servicesText += "\n";
      });
      servicesText += "\nResponde con el número del servicio que deseas.";

      return NextResponse.json({
        response: servicesText,
        type: "text",
        context: { step: "select_service", services },
      });
    }

    // Si el mensaje es un número (selección de servicio)
    const serviceNumber = parseInt(message);
    if (!isNaN(serviceNumber) && serviceNumber > 0 && serviceNumber <= services.length) {
      const selectedService = services[serviceNumber - 1];

      // Obtener fechas disponibles
      const hours: { [key: string]: string | null } = {};
      if (businessHours) {
        hours.monday = businessHours.monday;
        hours.tuesday = businessHours.tuesday;
        hours.wednesday = businessHours.wednesday;
        hours.thursday = businessHours.thursday;
        hours.friday = businessHours.friday;
        hours.saturday = businessHours.saturday;
        hours.sunday = businessHours.sunday;
      }

      const availableDates = getAvailableDates(hours, 14); // Próximos 14 días

      if (availableDates.length === 0) {
        return NextResponse.json({
          response: "Lo siento, no hay fechas disponibles en este momento.",
          type: "text",
        });
      }

      let datesText = `Perfecto! Has seleccionado: *${selectedService.name}*\n\n`;
      datesText += "Estas son las fechas disponibles:\n\n";
      availableDates.slice(0, 7).forEach((date, index) => {
        const dateObj = new Date(date);
        const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'long' });
        const day = dateObj.getDate();
        const month = dateObj.toLocaleDateString('es-ES', { month: 'long' });
        datesText += `${index + 1}. ${dayName} ${day} de ${month}\n`;
      });
      datesText += "\nResponde con el número de la fecha que prefieres.";

      return NextResponse.json({
        response: datesText,
        type: "text",
        context: {
          step: "select_date",
          serviceId: selectedService.id,
          serviceDuration: selectedService.duration,
          availableDates,
        },
      });
    }

    // Respuesta por defecto
    return NextResponse.json({
      response: "Hola! 👋 Para agendar una cita, escribe 'hola' o 'quiero agendar'",
      type: "text",
    });
  } catch (error) {
    console.error("Error processing WhatsApp message:", error);
    return NextResponse.json(
      { error: "Error al procesar el mensaje" },
      { status: 500 }
    );
  }
}

// Obtener horarios disponibles para una fecha específica
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const date = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");

    if (!userId || !date || !serviceId) {
      return NextResponse.json(
        { error: "userId, date y serviceId son requeridos" },
        { status: 400 }
      );
    }

    await prisma.$executeRawUnsafe(`SET LOCAL app.user_id = '${userId}'`);

    const service = await prisma.service.findFirst({
      where: { id: serviceId, userId },
    });

    if (!service) {
      return NextResponse.json(
        { error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    const businessHours = await prisma.businessHours.findUnique({
      where: { userId },
    });

    const lunchBreak = await prisma.lunchBreak.findUnique({
      where: { userId },
    });

    const existingAppointments = await prisma.appointment.findMany({
      where: {
        userId,
        date,
        status: { not: "cancelled" },
      },
      select: { time: true, duration: true },
    });

    const hours: { [key: string]: string | null } = {};
    if (businessHours) {
      hours.monday = businessHours.monday;
      hours.tuesday = businessHours.tuesday;
      hours.wednesday = businessHours.wednesday;
      hours.thursday = businessHours.thursday;
      hours.friday = businessHours.friday;
      hours.saturday = businessHours.saturday;
      hours.sunday = businessHours.sunday;
    }

    const bufferTime = businessHours?.bufferTime || 0;
    const availableSlots = calculateAvailableSlots(
      date,
      hours,
      lunchBreak,
      existingAppointments.map(apt => ({
        date: apt.time,
        time: apt.time,
        duration: apt.duration,
      })),
      service.duration,
      15, // slotInterval
      bufferTime
    );

    return NextResponse.json({
      date,
      serviceId,
      availableSlots,
    });
  } catch (error) {
    console.error("Error fetching available slots:", error);
    return NextResponse.json(
      { error: "Error al obtener horarios disponibles" },
      { status: 500 }
    );
  }
}

