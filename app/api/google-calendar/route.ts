import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener configuración de Google Calendar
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

    // Verificar si las variables de entorno están configuradas
    const isConfigured = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

    await setUserContext(userId);

    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
      select: {
        id: true,
        calendarId: true,
        googleEmail: true,
        googleName: true,
        isActive: true,
        syncEnabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ 
      config,
      isConfigured,
      needsRestart: !isConfigured && process.env.NODE_ENV === 'development'
    });
  } catch (error) {
    console.error("Error fetching Google Calendar config:", error);
    return NextResponse.json(
      { error: "Error al obtener la configuración" },
      { status: 500 }
    );
  }
}

// Guardar tokens de Google Calendar (después de OAuth)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, accessToken, refreshToken, calendarId } = body;

    if (!userId || !accessToken) {
      return NextResponse.json(
        { error: "userId y accessToken son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const config = await prisma.googleCalendarConfig.upsert({
      where: { userId },
      update: {
        accessToken,
        refreshToken: refreshToken || undefined,
        calendarId: calendarId || undefined,
        isActive: true,
      },
      create: {
        userId,
        accessToken,
        refreshToken: refreshToken || null,
        calendarId: calendarId || null,
        isActive: true,
        syncEnabled: true,
      },
    });

    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        calendarId: config.calendarId,
        isActive: config.isActive,
        syncEnabled: config.syncEnabled,
      },
      message: "Google Calendar conectado exitosamente",
    });
  } catch (error) {
    console.error("Error saving Google Calendar config:", error);
    return NextResponse.json(
      { error: "Error al guardar la configuración" },
      { status: 500 }
    );
  }
}

// Actualizar configuración
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, isActive, syncEnabled, calendarId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const config = await prisma.googleCalendarConfig.update({
      where: { userId },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(syncEnabled !== undefined && { syncEnabled }),
        ...(calendarId && { calendarId }),
      },
    });

    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        calendarId: config.calendarId,
        isActive: config.isActive,
        syncEnabled: config.syncEnabled,
      },
      message: "Configuración actualizada exitosamente",
    });
  } catch (error) {
    console.error("Error updating Google Calendar config:", error);
    return NextResponse.json(
      { error: "Error al actualizar la configuración" },
      { status: 500 }
    );
  }
}

// Desconectar Google Calendar
export async function DELETE(request: Request) {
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

    // Desactivar y limpiar la configuración
    await prisma.googleCalendarConfig.update({
      where: { userId },
      data: {
        isActive: false,
        syncEnabled: false,
        accessToken: null,
        refreshToken: null,
        googleEmail: null,
        googleName: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Google Calendar desconectado exitosamente",
    });
  } catch (error) {
    console.error("Error disconnecting Google Calendar:", error);
    return NextResponse.json(
      { error: "Error al desconectar Google Calendar" },
      { status: 500 }
    );
  }
}

// Obtener URL de autorización de Google OAuth
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Verificar que las variables de entorno estén configuradas
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return NextResponse.json(
        { 
          error: "Google Calendar no está configurado. Por favor, configura GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en las variables de entorno.",
          needsConfig: true
        },
        { status: 500 }
      );
    }

    const { google } = await import('googleapis');
    
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 
      (process.env.NEXT_PUBLIC_APP_URL 
        ? `${process.env.NEXT_PUBLIC_APP_URL}/api/google-calendar/callback`
        : 'http://localhost:3000/api/google-calendar/callback');

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );

    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ];

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: userId,
      prompt: 'consent',
    });

    return NextResponse.json({
      success: true,
      authUrl,
      message: "Usa esta URL para autorizar Google Calendar",
    });
  } catch (error: any) {
    console.error("Error generating auth URL:", error);
    return NextResponse.json(
      { 
        error: error.message || "Error al generar URL de autorización",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

