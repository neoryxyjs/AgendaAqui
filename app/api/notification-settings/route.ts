import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener configuración de notificaciones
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

    let settings = await prisma.notificationSettings.findUnique({
      where: { userId },
    });

    // Si no existe, crear uno por defecto
    if (!settings) {
      settings = await prisma.notificationSettings.create({
        data: {
          userId,
          emailNotifications: true,
          ownerNewAppointment: true,
          ownerCancellation: true,
          clientReminder: true,
          reminderDaysBefore: 1,
          reminderHoursBefore: 2,
        },
      });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error fetching notification settings:", error);
    return NextResponse.json(
      { error: "Error al obtener configuración" },
      { status: 500 }
    );
  }
}

// Actualizar configuración de notificaciones
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, ...settings } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const updatedSettings = await prisma.notificationSettings.upsert({
      where: { userId },
      update: settings,
      create: {
        userId,
        emailNotifications: settings.emailNotifications !== false,
        ownerNewAppointment: settings.ownerNewAppointment !== false,
        ownerCancellation: settings.ownerCancellation !== false,
        clientReminder: settings.clientReminder !== false,
        reminderDaysBefore: settings.reminderDaysBefore || 1,
        reminderHoursBefore: settings.reminderHoursBefore || 2,
      },
    });

    return NextResponse.json({
      success: true,
      settings: updatedSettings,
    });
  } catch (error) {
    console.error("Error updating notification settings:", error);
    return NextResponse.json(
      { error: "Error al actualizar configuración" },
      { status: 500 }
    );
  }
}

