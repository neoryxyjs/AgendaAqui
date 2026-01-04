import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener horarios de trabajo
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    let businessHours = await prisma.businessHours.findUnique({
      where: { userId },
    });

    // Si no existe, crear uno por defecto
    if (!businessHours) {
      businessHours = await prisma.businessHours.create({
        data: {
          userId,
          monday: "09:00-18:00",
          tuesday: "09:00-18:00",
          wednesday: "09:00-18:00",
          thursday: "09:00-18:00",
          friday: "09:00-18:00",
          saturday: null,
          sunday: null,
          bufferTime: 0,
        },
      });
    }

    return NextResponse.json({ businessHours });
  } catch (error) {
    console.error("Error fetching business hours:", error);
    return NextResponse.json(
      { error: "Error al obtener los horarios" },
      { status: 500 }
    );
  }
}

// Actualizar horarios de trabajo
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, ...hours } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Validar formato de horarios (HH:MM-HH:MM o null)
    const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    for (const day of dayNames) {
      if (hours[day] !== null && hours[day] !== undefined) {
        if (hours[day] && !/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(hours[day])) {
          return NextResponse.json(
            { error: `Formato inválido para ${day}. Use HH:MM-HH:MM` },
            { status: 400 }
          );
        }
      }
    }

    const businessHours = await prisma.businessHours.upsert({
      where: { userId },
      update: hours,
      create: {
        userId,
        ...hours,
      },
    });

    return NextResponse.json({
      success: true,
      businessHours,
      message: "Horarios actualizados exitosamente",
    });
  } catch (error) {
    console.error("Error updating business hours:", error);
    return NextResponse.json(
      { error: "Error al actualizar los horarios" },
      { status: 500 }
    );
  }
}

