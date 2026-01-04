import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { google } from "googleapis";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state"); // userId

    if (!code || !state) {
      return NextResponse.redirect(
        new URL("/dashboard?error=missing_params", request.url)
      );
    }

    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 
      (process.env.NEXT_PUBLIC_APP_URL 
        ? `${process.env.NEXT_PUBLIC_APP_URL}/api/google-calendar/callback`
        : 'http://localhost:3000/api/google-calendar/callback');

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );

    // Intercambiar código por tokens
    const { tokens } = await oauth2Client.getToken(code);
    
    if (!tokens.access_token) {
      return NextResponse.redirect(
        new URL("/dashboard?error=no_access_token", request.url)
      );
    }

    // Obtener información del usuario de Google
    oauth2Client.setCredentials(tokens);
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    
    // Obtener información del calendario
    const calendar = await import('googleapis').then(m => m.google.calendar({ version: 'v3', auth: oauth2Client }));
    const calendarList = await calendar.calendarList.list();
    const primaryCalendar = calendarList.data.items?.find(cal => cal.primary) || calendarList.data.items?.[0];

    // Guardar configuración con información del usuario
    await prisma.googleCalendarConfig.upsert({
      where: { userId: state },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || undefined,
        calendarId: primaryCalendar?.id || undefined,
        googleEmail: userInfo.data.email || undefined,
        googleName: userInfo.data.name || undefined,
        isActive: true,
      },
      create: {
        userId: state,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || null,
        calendarId: primaryCalendar?.id || null,
        googleEmail: userInfo.data.email || null,
        googleName: userInfo.data.name || null,
        isActive: true,
        syncEnabled: true,
      },
    });

    return NextResponse.redirect(
      new URL("/dashboard?google_calendar=connected", request.url)
    );
  } catch (error) {
    console.error("Error in Google Calendar callback:", error);
    return NextResponse.redirect(
      new URL("/dashboard?error=callback_failed", request.url)
    );
  }
}

