import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { calculateAvailableSlots, getAvailableDates } from "@/lib/availability";

// Obtener fechas y horarios disponibles
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const date = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Obtener configuración del negocio
    const businessHours = await prisma.businessHours.findUnique({
      where: { userId },
    });

    const lunchBreak = await prisma.lunchBreak.findUnique({
      where: { userId },
    });

    // Si se solicita una fecha específica, devolver horarios disponibles
    if (date) {
      // Obtener servicio para conocer su duración
      let serviceDuration = 30; // Default
      if (serviceId) {
        const service = await prisma.service.findFirst({
          where: { id: serviceId, userId },
        });
        if (service) {
          serviceDuration = service.duration;
        }
      }

      // Obtener citas existentes para esa fecha
      const existingAppointments = await prisma.appointment.findMany({
        where: {
          userId,
          date,
          status: {
            not: "cancelled",
          },
        },
        select: {
          time: true,
          duration: true,
        },
      });

      // Convertir businessHours a formato esperado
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
          date: apt.time, // Reutilizamos el campo, pero en realidad es time
          time: apt.time,
          duration: apt.duration,
        })),
        serviceDuration,
        15, // slotInterval
        bufferTime
      );

      return NextResponse.json({
        date,
        availableSlots,
        serviceDuration,
      });
    }

    // Si no se especifica fecha, devolver fechas disponibles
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

    const availableDates = getAvailableDates(hours, 30);

    return NextResponse.json({
      availableDates,
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Error al obtener disponibilidad" },
      { status: 500 }
    );
  }
}

