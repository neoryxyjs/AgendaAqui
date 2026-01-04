import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { syncCalendarEventsToAppointments } from "@/lib/google-calendar";

// Sincronizar eventos de Google Calendar hacia el dashboard
export async function POST(request: Request) {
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

    // Verificar que Google Calendar esté configurado
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.isActive) {
      return NextResponse.json(
        { error: "Google Calendar no está conectado o activo" },
        { status: 400 }
      );
    }

    // Sincronizar eventos
    const result = await syncCalendarEventsToAppointments(userId);

    return NextResponse.json({
      success: true,
      message: `Se sincronizaron ${result.synced} eventos de Google Calendar`,
      synced: result.synced,
      total: result.total,
      appointments: result.appointments,
    });
  } catch (error: any) {
    console.error("Error syncing calendar events:", error);
    return NextResponse.json(
      {
        error: error.message || "Error al sincronizar eventos de Google Calendar",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

