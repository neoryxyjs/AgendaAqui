import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener configuración de colación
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

    let lunchBreak = await prisma.lunchBreak.findUnique({
      where: { userId },
    });

    // Si no existe, crear uno por defecto
    if (!lunchBreak) {
      lunchBreak = await prisma.lunchBreak.create({
        data: {
          userId,
          startTime: "13:00",
          endTime: "14:00",
          isActive: true,
        },
      });
    }

    return NextResponse.json({ lunchBreak });
  } catch (error) {
    console.error("Error fetching lunch break:", error);
    return NextResponse.json(
      { error: "Error al obtener la configuración de colación" },
      { status: 500 }
    );
  }
}

// Actualizar configuración de colación
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, startTime, endTime, isActive } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Validar formato de tiempo
    if (startTime && !/^\d{2}:\d{2}$/.test(startTime)) {
      return NextResponse.json(
        { error: "Formato inválido para startTime. Use HH:MM" },
        { status: 400 }
      );
    }

    if (endTime && !/^\d{2}:\d{2}$/.test(endTime)) {
      return NextResponse.json(
        { error: "Formato inválido para endTime. Use HH:MM" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const lunchBreak = await prisma.lunchBreak.upsert({
      where: { userId },
      update: {
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(isActive !== undefined && { isActive }),
      },
      create: {
        userId,
        startTime: startTime || "13:00",
        endTime: endTime || "14:00",
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({
      success: true,
      lunchBreak,
      message: "Configuración de colación actualizada exitosamente",
    });
  } catch (error) {
    console.error("Error updating lunch break:", error);
    return NextResponse.json(
      { error: "Error al actualizar la configuración de colación" },
      { status: 500 }
    );
  }
}

