import { google } from 'googleapis';
import { prisma } from './prisma';

/**
 * Obtiene el cliente de Google Calendar autenticado
 */
export async function getGoogleCalendarClient(userId: string) {
  const config = await prisma.googleCalendarConfig.findUnique({
    where: { userId },
  });

  if (!config || !config.accessToken || !config.isActive) {
    throw new Error('Google Calendar no está configurado o activo');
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

  oauth2Client.setCredentials({
    access_token: config.accessToken,
    refresh_token: config.refreshToken,
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

/**
 * Crea un evento en Google Calendar
 */
export async function createCalendarEvent(
  userId: string,
  appointment: {
    clientName: string;
    date: string;
    time: string;
    duration: number;
    serviceName?: string;
    notes?: string;
  }
) {
  try {
    const calendar = await getGoogleCalendarClient(userId);
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.calendarId) {
      throw new Error('Calendar ID no configurado');
    }

    // Crear fecha/hora de inicio
    const startDateTime = new Date(`${appointment.date}T${appointment.time}`);
    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + appointment.duration);

    const event = {
      summary: `Cita: ${appointment.clientName}${appointment.serviceName ? ` - ${appointment.serviceName}` : ''}`,
      description: appointment.notes || '',
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'America/Santiago',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'America/Santiago',
      },
    };

    const response = await calendar.events.insert({
      calendarId: config.calendarId,
      requestBody: event,
    });

    return response.data.id || null;
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }
}

/**
 * Actualiza un evento en Google Calendar
 */
export async function updateCalendarEvent(
  userId: string,
  eventId: string,
  appointment: {
    clientName: string;
    date: string;
    time: string;
    duration: number;
    serviceName?: string;
    notes?: string;
  }
) {
  try {
    const calendar = await getGoogleCalendarClient(userId);
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.calendarId) {
      throw new Error('Calendar ID no configurado');
    }

    const startDateTime = new Date(`${appointment.date}T${appointment.time}`);
    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + appointment.duration);

    const event = {
      summary: `Cita: ${appointment.clientName}${appointment.serviceName ? ` - ${appointment.serviceName}` : ''}`,
      description: appointment.notes || '',
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'America/Santiago',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'America/Santiago',
      },
    };

    await calendar.events.update({
      calendarId: config.calendarId,
      eventId,
      requestBody: event,
    });
  } catch (error) {
    console.error('Error updating calendar event:', error);
    throw error;
  }
}

/**
 * Elimina un evento de Google Calendar
 */
export async function deleteCalendarEvent(userId: string, eventId: string) {
  try {
    const calendar = await getGoogleCalendarClient(userId);
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.calendarId) {
      throw new Error('Calendar ID no configurado');
    }

    await calendar.events.delete({
      calendarId: config.calendarId,
      eventId,
    });
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    throw error;
  }
}

/**
 * Obtiene eventos de Google Calendar
 */
export async function getCalendarEvents(
  userId: string,
  options?: {
    timeMin?: Date;
    timeMax?: Date;
    maxResults?: number;
  }
) {
  try {
    const calendar = await getGoogleCalendarClient(userId);
    const config = await prisma.googleCalendarConfig.findUnique({
      where: { userId },
    });

    if (!config || !config.calendarId) {
      throw new Error('Calendar ID no configurado');
    }

    const timeMin = options?.timeMin || new Date();
    const timeMax = options?.timeMax;

    const response = await calendar.events.list({
      calendarId: config.calendarId,
      timeMin: timeMin.toISOString(),
      timeMax: timeMax?.toISOString(),
      maxResults: options?.maxResults || 250,
      singleEvents: true,
      orderBy: 'startTime',
    });

    return response.data.items || [];
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    throw error;
  }
}

/**
 * Sincroniza eventos de Google Calendar y los convierte en citas
 */
export async function syncCalendarEventsToAppointments(userId: string) {
  try {
    const events = await getCalendarEvents(userId, {
      timeMin: new Date(new Date().setHours(0, 0, 0, 0)), // Desde hoy
      maxResults: 500,
    });

    const syncedAppointments = [];

    for (const event of events) {
      // Saltar eventos que ya fueron creados desde el dashboard (tienen un formato específico)
      if (event.summary?.startsWith('Cita: ')) {
        continue;
      }

      // Saltar eventos todo el día
      if (event.start?.date && !event.start.dateTime) {
        continue;
      }

      if (!event.start?.dateTime || !event.summary) {
        continue;
      }

      const startDate = new Date(event.start.dateTime);
      const endDate = event.end?.dateTime ? new Date(event.end.dateTime) : new Date(startDate.getTime() + 60 * 60 * 1000);
      
      const duration = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60)); // Duración en minutos

      const date = startDate.toISOString().split('T')[0];
      const time = startDate.toTimeString().split(' ')[0].substring(0, 5);

      // Extraer nombre del cliente del título del evento
      // Si el evento no empieza con "Cita:", asumimos que es un evento externo
      const clientName = event.summary || 'Evento de Google Calendar';
      const notes = event.description || '';

      // Verificar si ya existe una cita con este evento de Google Calendar
      const existingAppointment = await prisma.appointment.findFirst({
        where: {
          userId,
          OR: [
            { googleCalendarEventId: event.id },
            { date, time },
          ],
        },
      });

      if (existingAppointment) {
        // Si existe, actualizar el googleCalendarEventId si no lo tiene
        if (!existingAppointment.googleCalendarEventId && event.id) {
          await prisma.appointment.update({
            where: { id: existingAppointment.id },
            data: { googleCalendarEventId: event.id },
          });
        }
        continue;
      }

      // Crear la cita
      const appointment = await prisma.appointment.create({
        data: {
          userId,
          clientName,
          clientPhone: notes.includes('Tel:') ? notes.match(/Tel: ([\d\s+-]+)/)?.[1] || '' : '',
          date,
          time,
          duration,
          status: 'confirmed',
          notes: notes || `Sincronizado desde Google Calendar - Event ID: ${event.id}`,
          googleCalendarEventId: event.id || null,
        },
      });

      syncedAppointments.push(appointment);
    }

    return {
      synced: syncedAppointments.length,
      total: events.length,
      appointments: syncedAppointments,
    };
  } catch (error) {
    console.error('Error syncing calendar events:', error);
    throw error;
  }
}

