import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { google } from "googleapis";
import { getGoogleCalendarClient } from "@/lib/google-calendar";

// Actualizar información del usuario de Google (email, nombre)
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

    // Obtener configuración actual
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.accessToken || !config.isActive) {
      return NextResponse.json(
        { error: "Google Calendar no está conectado o activo" },
        { status: 400 }
      );
    }

    // Obtener información del usuario de Google
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 
      (process.env.NEXT_PUBLIC_APP_URL 
        ? `${process.env.NEXT_PUBLIC_APP_URL}/api/google-calendar/callback`
        : 'http://localhost:3000/api/google-calendar/callback');

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );

    oauth2Client.setCredentials({
      access_token: config.accessToken,
      refresh_token: config.refreshToken,
    });

    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    // Actualizar configuración con información del usuario
    const updatedConfig = await prisma.googleCalendarConfig.update({
      where: { userId },
      data: {
        googleEmail: userInfo.data.email || null,
        googleName: userInfo.data.name || null,
      },
    });

    return NextResponse.json({
      success: true,
      config: {
        id: updatedConfig.id,
        calendarId: updatedConfig.calendarId,
        googleEmail: updatedConfig.googleEmail,
        googleName: updatedConfig.googleName,
        isActive: updatedConfig.isActive,
        syncEnabled: updatedConfig.syncEnabled,
      },
      message: "Información del usuario actualizada",
    });
  } catch (error: any) {
    console.error("Error refreshing user info:", error);
    return NextResponse.json(
      {
        error: error.message || "Error al actualizar información del usuario",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

