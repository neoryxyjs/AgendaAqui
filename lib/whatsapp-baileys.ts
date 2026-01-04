import makeWASocket, {
  ConnectionState,
  DisconnectReason,
  useMultiFileAuthState,
  WASocket,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import P from 'pino';
import { prisma, setUserContext } from './prisma';
import { getAvailableDates, calculateAvailableSlots } from './availability';
import { createCalendarEvent } from './google-calendar';
import * as fs from 'fs';

const logger = P({ level: 'silent' }); // Silenciar logs de Baileys por defecto

let socket: WASocket | null = null;
let isConnecting = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
let currentQRCode: string | null = null; // Almacenar el QR code actual

/**
 * Obtiene o crea la configuración de WhatsApp para un usuario
 */
async function getWhatsAppConfig(userId: string) {
  const config = await prisma.whatsAppConfig.findUnique({
    where: { userId },
  });

  // Permitir conexión aunque no esté activo (para generar QR)
  if (!config) {
    throw new Error('WhatsApp no está configurado');
  }

  return config;
}

/**
 * Inicia la conexión de WhatsApp con Baileys
 */
export async function connectWhatsApp(userId: string): Promise<WASocket> {
  // Si ya hay una conexión activa, retornarla
  if (socket && socket.user) {
    console.log('✅ Ya hay una conexión activa, retornando socket existente');
    return socket;
  }

  // Si ya está conectando, esperar un momento y verificar de nuevo
  if (isConnecting) {
    console.log('⏳ Ya hay una conexión en progreso, esperando...');
    // Esperar y verificar si se completó
    await new Promise(resolve => setTimeout(resolve, 2000));
    if (socket && socket.user) {
      isConnecting = false;
      return socket;
    }
    // Si después de esperar aún no hay conexión, resetear y continuar
    console.log('⚠️ Conexión anterior no completada, reseteando...');
    isConnecting = false;
  }

  isConnecting = true;
  reconnectAttempts = 0;
  currentQRCode = null; // Limpiar QR anterior

  try {
    await getWhatsAppConfig(userId);

    // Usar el directorio de sesión basado en el userId
    const authDir = `.whatsapp-sessions/${userId}`;
    console.log('Iniciando conexión WhatsApp para usuario:', userId);
    console.log('Directorio de sesión:', authDir);
    
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { state, saveCreds } = await useMultiFileAuthState(authDir);
    
    console.log('Estado de autenticación:', {
      hasCreds: !!state.creds,
      registered: state.creds?.registered,
      me: state.creds?.me?.id,
    });

    const { version } = await fetchLatestBaileysVersion();
    console.log('Versión de Baileys:', version);
    
    socket = makeWASocket({
      version,
      logger,
      printQRInTerminal: true,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      getMessage: async () => {
        // Implementar caché de mensajes si es necesario
        return undefined;
      },
      // Configuraciones adicionales para mejorar la conexión
      browser: ['AgendaAqui', 'Chrome', '1.0.0'],
      syncFullHistory: false,
      markOnlineOnConnect: true,
    });
    
    console.log('✅ Socket creado, esperando eventos de conexión...');

    // Manejar actualizaciones de credenciales
    socket.ev.on('creds.update', saveCreds);

    // Manejar cambios de conexión
    socket.ev.on('connection.update', async (update: Partial<ConnectionState>) => {
      const { connection, lastDisconnect, qr, isNewLogin } = update;
      
      console.log('🔔 connection.update recibido:', {
        connection,
        hasQR: !!qr,
        qrLength: qr?.length,
        isNewLogin,
        lastDisconnect: lastDisconnect ? 'present' : 'none',
      });

      if (qr) {
        // QR code disponible - guardarlo para mostrarlo al usuario
        currentQRCode = qr;
        console.log('✅ QR Code generado y almacenado para usuario:', userId);
        console.log('QR Code length:', qr.length);
        // El QR también se imprime automáticamente por Baileys con printQRInTerminal: true
      }

      if (connection === 'connecting') {
        console.log('🔄 Conectando... (QR escaneado, esperando autenticación)');
        isConnecting = true;
        // No limpiar el QR todavía, esperar a que se complete la conexión
      }

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;

        console.log('❌ Conexión cerrada. Status:', statusCode, 'Should reconnect:', shouldReconnect);

        // Resetear estado de conexión
        isConnecting = false;
        
        if (shouldReconnect && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttempts++;
          console.log(`🔄 Reintentando conexión (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})...`);
          // Esperar antes de reconectar y resetear isConnecting
          setTimeout(() => {
            isConnecting = false; // Asegurar que se resetee antes de reconectar
            connectWhatsApp(userId).catch((error) => {
              console.error('Error en reconexión:', error);
              isConnecting = false;
            });
          }, 3000);
        } else {
          socket = null;
          isConnecting = false;
          currentQRCode = null;
          console.log('❌ Conexión cerrada permanentemente');
        }
      } else if (connection === 'open') {
        console.log('✅✅✅ WhatsApp conectado exitosamente! ✅✅✅');
        console.log('📱 Información del socket:', {
          user: socket?.user?.id,
          me: socket?.user?.name,
        });
        currentQRCode = null; // Limpiar QR cuando se conecta
        isConnecting = false;
        reconnectAttempts = 0;
        
        // Actualizar estado en la base de datos
        try {
          const updated = await prisma.whatsAppConfig.update({
            where: { userId },
            data: { isActive: true },
          });
          console.log('✅ Estado de WhatsApp actualizado en la base de datos:', {
            isActive: updated.isActive,
            phoneNumber: updated.phoneNumber,
          });
        } catch (error) {
          console.error('❌ Error actualizando estado en BD:', error);
        }
      }
    });

    // Manejar mensajes entrantes
    socket.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      for (const message of messages) {
        if (!message.key.fromMe && message.message) {
          await handleIncomingMessage(userId, message);
        }
      }
    });

    return socket;
  } catch (error) {
    isConnecting = false;
    console.error('❌ Error conectando WhatsApp:', error);
    // No lanzar el error para evitar loops, solo loguearlo
    if (socket) {
      return socket;
    }
    throw error;
  }
}

/**
 * Maneja mensajes entrantes y responde automáticamente
 */
async function handleIncomingMessage(userId: string, message: {
  key: { remoteJid?: string };
  message?: {
    conversation?: string;
    extendedTextMessage?: { text?: string };
  };
}) {
  try {
    const config = await getWhatsAppConfig(userId);
    
    if (!config.autoReply) {
      return; // Respuestas automáticas desactivadas
    }

    const phoneNumber = message.key.remoteJid?.replace('@s.whatsapp.net', '') || '';
    const messageText = message.message?.conversation || 
                       message.message?.extendedTextMessage?.text || 
                       '';

    if (!messageText) return;

    // Obtener configuración del negocio
    const businessHours = await prisma.businessHours.findUnique({
      where: { userId },
    });

    const lunchBreak = await prisma.lunchBreak.findUnique({
      where: { userId },
    });

    const services = await prisma.service.findMany({
      where: { userId, isActive: true },
      orderBy: { name: 'asc' },
    });

    // Procesar mensaje con la lógica del bot
    const response = await processBotMessage(userId, phoneNumber, messageText, {
      businessHours,
      lunchBreak,
      services,
    });

    // Enviar respuesta
    if (socket && response) {
      await socket.sendMessage(message.key.remoteJid!, {
        text: response.text || response.message || '',
      });
    }
  } catch (error) {
    console.error('Error manejando mensaje entrante:', error);
  }
}

/**
 * Obtiene o crea el estado de la conversación
 */
async function getOrCreateConversation(userId: string, phoneNumber: string) {
  let conversation = await prisma.whatsAppConversation.findUnique({
    where: {
      userId_phoneNumber: {
        userId,
        phoneNumber,
      },
    },
  });

  if (!conversation) {
    conversation = await prisma.whatsAppConversation.create({
      data: {
        userId,
        phoneNumber,
        step: 'welcome',
      },
    });
  }

  return conversation;
}

/**
 * Actualiza el estado de la conversación
 */
async function updateConversation(
  userId: string,
  phoneNumber: string,
  data: {
    step?: string;
    serviceId?: string | null;
    selectedDate?: string | null;
    selectedTime?: string | null;
    clientName?: string | null;
    availableDates?: string[] | null;
    availableSlots?: string[] | null;
  }
) {
  return await prisma.whatsAppConversation.upsert({
    where: {
      userId_phoneNumber: {
        userId,
        phoneNumber,
      },
    },
    update: data,
    create: {
      userId,
      phoneNumber,
      step: data.step || 'welcome',
      ...data,
    },
  });
}

/**
 * Procesa el mensaje del bot y devuelve la respuesta
 */
async function processBotMessage(
  userId: string,
  phoneNumber: string,
  message: string,
  config: {
    businessHours: { monday?: string | null; tuesday?: string | null; [key: string]: string | null | undefined } | null;
    lunchBreak: { startTime?: string; endTime?: string; isActive?: boolean } | null;
    services: Array<{ id: string; name: string; duration: number; price?: number | null }>;
  }
): Promise<{ text?: string; message?: string }> {
  const messageLower = message.toLowerCase().trim();

  // Obtener estado de la conversación
  const conversation = await getOrCreateConversation(userId, phoneNumber);

  // Mensaje de bienvenida personalizado
  const whatsappConfig = await prisma.whatsAppConfig.findUnique({
    where: { userId },
  });

  // Si es un saludo inicial o se reinicia la conversación
  if (messageLower.match(/hola|hi|buenos|dias|tardes|quiero|agendar|cita|reservar|servicios|reiniciar|empezar|inicio/)) {
    // Reiniciar conversación
    await updateConversation(userId, phoneNumber, { step: 'welcome' });
    
    if (config.services.length === 0) {
      return {
        text: whatsappConfig?.welcomeMessage || 
              "Lo siento, no hay servicios disponibles en este momento.\n\nPor favor, contacta directamente con nosotros.",
      };
    }

    // Si hay mensaje personalizado, usarlo y agregar servicios
    let response = whatsappConfig?.welcomeMessage || 
                  "¡Hola! 👋 Bienvenido a nuestro servicio de agendamiento.\n\n";
    
    // Si el mensaje personalizado no incluye servicios, agregarlos
    if (!whatsappConfig?.welcomeMessage || !whatsappConfig.welcomeMessage.includes("Servicios disponibles")) {
      response += "📋 Servicios disponibles:\n";
      config.services.forEach((service, index) => {
        response += `${index + 1}. ${service.name} (${service.duration} min)`;
        if (service.price) {
          response += ` - $${service.price.toLocaleString('es-CL')}`;
        }
        response += "\n";
      });
      response += "\n👉 Responde con el *número* del servicio que deseas agendar (ej: 1, 2, 3...).";
    }

    return { text: response };
  }

  // Selección de servicio (solo si estamos en welcome)
  if (conversation.step === 'welcome') {
    // Extraer número del mensaje (puede venir solo o con texto)
    const numberMatch = messageLower.match(/\d+/);
    if (numberMatch) {
      const serviceNumber = parseInt(numberMatch[0]);
      if (serviceNumber > 0 && serviceNumber <= config.services.length) {
        const selectedService = config.services[serviceNumber - 1];
        
        // Obtener fechas disponibles usando la función de availability
        const hours: { [key: string]: string | null } = {};
        if (config.businessHours) {
          hours.monday = config.businessHours.monday;
          hours.tuesday = config.businessHours.tuesday;
          hours.wednesday = config.businessHours.wednesday;
          hours.thursday = config.businessHours.thursday;
          hours.friday = config.businessHours.friday;
          hours.saturday = config.businessHours.saturday;
          hours.sunday = config.businessHours.sunday;
        }
        
        const availableDates = getAvailableDates(hours, 30); // Próximos 30 días
        
        if (availableDates.length === 0) {
          return {
            text: "Lo siento, no hay fechas disponibles en este momento.\n\nPor favor, contacta directamente con nosotros.",
          };
        }

        let response = `✅ Has seleccionado: *${selectedService.name}*\n`;
        if (selectedService.price) {
          response += `💰 Precio: $${selectedService.price.toLocaleString('es-CL')}\n`;
        }
        response += `⏱️ Duración: ${selectedService.duration} min\n\n`;
        response += "📅 Fechas disponibles:\n\n";
        availableDates.slice(0, 7).forEach((date, index) => {
          const dateObj = new Date(date);
          const day = dateObj.getDate();
          const month = dateObj.getMonth() + 1;
          const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
          response += `${index + 1}. ${dayName} ${day}/${month.toString().padStart(2, '0')}\n`;
        });
        response += "\n👉 Responde con el *número* de la fecha (ej: 1, 2, 3...).";

        // Guardar estado: servicio seleccionado y fechas disponibles
        await updateConversation(userId, phoneNumber, {
          step: 'date_selected',
          serviceId: selectedService.id,
          availableDates: availableDates.slice(0, 7),
        });

        return { text: response };
      } else {
        // Número fuera de rango
        return {
          text: `❌ Por favor, selecciona un número válido entre 1 y ${config.services.length}.\n\n📋 Servicios disponibles:\n${config.services.map((s, i) => `${i + 1}. ${s.name}`).join('\n')}\n\n👉 Responde con el número del servicio (ej: 1, 2, 3...).`,
        };
      }
    }
    // Si no es un número y estamos en welcome, no hacer nada (ya se manejó el saludo arriba)
  }

  // Selección de fecha (solo si tenemos servicio seleccionado)
  if (conversation.step === 'date_selected' && conversation.serviceId) {
    const numberMatch = messageLower.match(/\d+/);
    const storedDates = conversation.availableDates as string[] | null;
    
    if (numberMatch && storedDates) {
      const dateNumber = parseInt(numberMatch[0]);
      if (dateNumber > 0 && dateNumber <= storedDates.length) {
        const selectedDate = storedDates[dateNumber - 1];
        
        // Obtener servicio para conocer su duración
        const service = config.services.find(s => s.id === conversation.serviceId);
        const serviceDuration = service?.duration || 30;
        
        // Obtener citas existentes para esa fecha
        await setUserContext(userId);
        const existingAppointments = await prisma.appointment.findMany({
          where: {
            userId,
            date: selectedDate,
            status: { not: 'cancelled' },
          },
          select: { time: true, duration: true },
        });

        // Obtener horarios de trabajo
        const hours: { [key: string]: string | null } = {};
        if (config.businessHours) {
          hours.monday = config.businessHours.monday;
          hours.tuesday = config.businessHours.tuesday;
          hours.wednesday = config.businessHours.wednesday;
          hours.thursday = config.businessHours.thursday;
          hours.friday = config.businessHours.friday;
          hours.saturday = config.businessHours.saturday;
          hours.sunday = config.businessHours.sunday;
        }

        // Obtener buffer time de business hours
        const businessHoursConfig = await prisma.businessHours.findUnique({
          where: { userId },
        });
        const bufferTime = businessHoursConfig?.bufferTime || 0;

        // Calcular horarios disponibles
        const availableSlots = calculateAvailableSlots(
          selectedDate,
          hours,
          config.lunchBreak,
          existingAppointments.map(apt => ({
            date: selectedDate,
            time: apt.time,
            duration: apt.duration,
          })),
          serviceDuration,
          15, // Intervalo de 15 minutos
          bufferTime
        );

        if (availableSlots.length === 0) {
          return {
            text: `❌ No hay horarios disponibles para esa fecha.\n\nPor favor, selecciona otra fecha.`,
          };
        }

        const dateObj = new Date(selectedDate);
        const day = dateObj.getDate();
        const month = dateObj.getMonth() + 1;
        const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
        const formattedDate = `${dayName} ${day}/${month.toString().padStart(2, '0')}`;

        let response = `📅 Fecha: *${formattedDate}*\n\n`;
        response += "🕐 Horarios disponibles:\n\n";
        
        // Mostrar TODOS los horarios disponibles, agrupados si son muchos
        if (availableSlots.length > 20) {
          // Si hay muchos, mostrar en grupos más compactos
          const groups: string[] = [];
          for (let i = 0; i < availableSlots.length; i += 3) {
            const group = availableSlots.slice(i, i + 3).map((time, idx) => `${i + idx + 1}. ${time}`).join('  ');
            groups.push(group);
          }
          response += groups.join('\n');
        } else {
          // Mostrar todos los horarios
          availableSlots.forEach((time, index) => {
            response += `${index + 1}. ${time}\n`;
          });
        }
        
        response += `\n👉 Responde con el *número* del horario (ej: 1, 2, 3...).`;

        // Guardar estado: fecha seleccionada y horarios disponibles (TODOS)
        await updateConversation(userId, phoneNumber, {
          step: 'time_selected',
          selectedDate,
          availableSlots: availableSlots, // Guardar TODOS los slots
        });

        return { text: response };
      } else {
        // Número fuera de rango
        return {
          text: `❌ Por favor, selecciona un número válido entre 1 y ${storedDates.length}.\n\n📅 Fechas disponibles:\n${storedDates.map((d, i) => {
            const dateObj = new Date(d);
            const day = dateObj.getDate();
            const month = dateObj.getMonth() + 1;
            const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
            return `${i + 1}. ${dayName} ${day}/${month.toString().padStart(2, '0')}`;
          }).join('\n')}\n\n👉 Responde con el número de la fecha.`,
        };
      }
    }
  }

  // Selección de horario (solo si tenemos fecha seleccionada)
  if (conversation.step === 'time_selected' && conversation.selectedDate && conversation.serviceId) {
    const numberMatch = messageLower.match(/\d+/);
    const storedSlots = conversation.availableSlots as string[] | null;
    
    if (numberMatch && storedSlots) {
      const timeNumber = parseInt(numberMatch[0]);
      if (timeNumber > 0 && timeNumber <= storedSlots.length) {
        const selectedTime = storedSlots[timeNumber - 1];
        
        // Guardar estado: horario seleccionado, ahora pedimos el nombre
        await updateConversation(userId, phoneNumber, {
          step: 'name_requested',
          selectedTime,
        });

        return {
          text: "✅ Horario seleccionado: *" + selectedTime + "*\n\n" +
                "Para completar tu reserva, necesito tu nombre:\n\n" +
                "👉 Responde con tu *nombre completo*.\n\n" +
                "Ejemplo: Juan Pérez",
        };
      } else {
        // Número fuera de rango
        return {
          text: `❌ Por favor, selecciona un número válido entre 1 y ${storedSlots.length}.\n\n🕐 Horarios disponibles:\n${storedSlots.slice(0, 20).map((t, i) => `${i + 1}. ${t}`).join('\n')}${storedSlots.length > 20 ? `\n... y ${storedSlots.length - 20} más` : ''}\n\n👉 Responde con el número del horario.`,
        };
      }
    }
  }

  // Si estamos esperando el nombre y el mensaje parece un nombre
  if (conversation.step === 'name_requested' && conversation.serviceId && conversation.selectedDate && conversation.selectedTime) {
    // Validar que el mensaje parece un nombre (más de 2 caracteres, contiene letras)
    if (message.length >= 2 && /[a-záéíóúñA-ZÁÉÍÓÚÑ]/.test(message)) {
      const clientName = message.trim();
      
      // Obtener servicio
      const service = config.services.find(s => s.id === conversation.serviceId);
      
      // Crear la cita
      try {
        // Establecer contexto de RLS
        await setUserContext(userId);
        
        // Crear la cita
        const appointment = await prisma.appointment.create({
          data: {
            userId,
            serviceId: conversation.serviceId!,
            clientName,
            clientPhone: phoneNumber,
            date: conversation.selectedDate!,
            time: conversation.selectedTime!,
            duration: service?.duration || 30,
            status: 'confirmed',
            notes: `Cita creada vía WhatsApp`,
          },
        });

        // Sincronizar con Google Calendar si está configurado
        try {
          const calendarEventId = await createCalendarEvent(userId, {
            clientName,
            date: conversation.selectedDate!,
            time: conversation.selectedTime!,
            duration: service?.duration || 30,
            serviceName: service?.name,
            notes: `Cita creada vía WhatsApp - Tel: ${phoneNumber}`,
          });

          // Actualizar appointment con el ID del evento de Google Calendar
          await prisma.appointment.update({
            where: { id: appointment.id },
            data: { googleCalendarEventId: calendarEventId },
          });

          console.log('✅ Cita sincronizada con Google Calendar:', calendarEventId);
        } catch (calendarError) {
          // Si falla la sincronización con Google Calendar, no fallar la cita
          console.error('⚠️ Error sincronizando con Google Calendar (cita creada igual):', calendarError);
        }

        // Formatear fecha y hora para el mensaje
        const dateObj = new Date(conversation.selectedDate!);
        const formattedDate = dateObj.toLocaleDateString('es-ES', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

        // Preparar mensaje de confirmación
        let confirmationMessage = whatsappConfig?.confirmationMessage || 
          "✅ Tu cita ha sido confirmada para el [FECHA] a las [HORA].";
        
        confirmationMessage = confirmationMessage
          .replace(/\[FECHA\]/g, formattedDate)
          .replace(/\[HORA\]/g, conversation.selectedTime!)
          .replace(/\[SERVICIO\]/g, service?.name || 'Servicio')
          .replace(/\[PRECIO\]/g, service?.price ? `$${service.price.toLocaleString('es-CL')}` : '')
          .replace(/\[NOMBRE\]/g, clientName);

        // Reiniciar conversación
        await updateConversation(userId, phoneNumber, {
          step: 'completed',
          clientName,
        });

        return {
          text: confirmationMessage + "\n\n" +
                "Si necesitas cancelar o modificar tu cita, responde 'cancelar' o 'modificar'.\n\n" +
                "¡Gracias por elegirnos! 👋",
        };
      } catch (error) {
        console.error('Error creando cita:', error);
        return {
          text: "Lo siento, hubo un error al crear tu cita. Por favor, intenta nuevamente o contacta directamente con nosotros.",
        };
      }
    }
  }

  // Si llegamos aquí, el mensaje no coincide con ningún paso
  // Dar retroalimentación según el estado actual
  if (conversation.step === 'welcome') {
    return {
      text: `❌ Por favor, selecciona un número válido entre 1 y ${config.services.length}.\n\n📋 Servicios disponibles:\n${config.services.map((s, i) => `${i + 1}. ${s.name}`).join('\n')}\n\n👉 Responde con el número del servicio (ej: 1, 2, 3...).`,
    };
  } else if (conversation.step === 'date_selected') {
    const storedDates = conversation.availableDates as string[] | null;
    if (storedDates) {
      return {
        text: `❌ Por favor, selecciona un número válido entre 1 y ${storedDates.length}.\n\n📅 Fechas disponibles:\n${storedDates.map((d, i) => {
          const dateObj = new Date(d);
          const day = dateObj.getDate();
          const month = dateObj.getMonth() + 1;
          const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
          return `${i + 1}. ${dayName} ${day}/${month.toString().padStart(2, '0')}`;
        }).join('\n')}\n\n👉 Responde con el número de la fecha.`,
      };
    }
  } else if (conversation.step === 'time_selected') {
    const storedSlots = conversation.availableSlots as string[] | null;
    if (storedSlots) {
      return {
        text: `❌ Por favor, selecciona un número válido entre 1 y ${storedSlots.length}.\n\n🕐 Horarios disponibles:\n${storedSlots.slice(0, 15).map((t, i) => `${i + 1}. ${t}`).join('\n')}${storedSlots.length > 15 ? `\n... y ${storedSlots.length - 15} más` : ''}\n\n👉 Responde con el número del horario.`,
      };
    }
  } else if (conversation.step === 'name_requested') {
    return {
      text: "❌ Por favor, responde con tu *nombre completo* (solo letras).\n\nEjemplo: Juan Pérez",
    };
  }

  // Mensaje genérico si no hay contexto
  return {
    text: whatsappConfig?.welcomeMessage || 
          "No entendí tu mensaje. Por favor, escribe 'hola' para comenzar.",
  };
}

/**
 * Envía un mensaje de WhatsApp
 */
export async function sendWhatsAppMessage(
  userId: string,
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    if (!socket) {
      await connectWhatsApp(userId);
    }

    if (!socket) {
      throw new Error('No se pudo establecer conexión con WhatsApp');
    }

    const jid = `${phoneNumber}@s.whatsapp.net`;
    await socket.sendMessage(jid, { text: message });

    return true;
  } catch (error) {
    console.error('Error enviando mensaje de WhatsApp:', error);
    return false;
  }
}

/**
 * Limpia la sesión de WhatsApp (elimina archivos de sesión)
 */
export async function clearWhatsAppSession(userId: string): Promise<void> {
  const authDir = `.whatsapp-sessions/${userId}`;
  try {
    // Cerrar socket si existe
    if (socket) {
      try {
        socket.end();
        console.log('🔌 Socket cerrado antes de limpiar sesión');
      } catch {
        // Ignorar errores
      }
      socket = null;
    }
    
    isConnecting = false;
    currentQRCode = null;
    
    // Eliminar directorio de sesión
    if (fs.existsSync(authDir)) {
      fs.rmSync(authDir, { recursive: true, force: true });
      console.log('✅ Sesión de WhatsApp eliminada completamente para usuario:', userId);
      console.log('📁 Directorio eliminado:', authDir);
    } else {
      console.log('ℹ️ No hay sesión previa para eliminar');
    }
  } catch (error) {
    console.error('❌ Error eliminando sesión:', error);
    throw error;
  }
}

/**
 * Desconecta WhatsApp
 */
export async function disconnectWhatsApp(userId: string): Promise<void> {
  if (socket) {
    socket.end();
    socket = null;
  }
  isConnecting = false;
  reconnectAttempts = 0;
  currentQRCode = null;
  
  // Actualizar estado en la base de datos
  try {
    await setUserContext(userId);
    await prisma.whatsAppConfig.update({
      where: { userId },
      data: { isActive: false },
    });
  } catch (error) {
    console.error('Error actualizando estado al desconectar:', error);
  }
  
  // Opcional: limpiar sesión al desconectar
  // await clearWhatsAppSession(userId);
}

/**
 * Obtiene el estado de la conexión
 */
export function getConnectionState(): {
  isConnected: boolean;
  isConnecting: boolean;
  qrCode?: string;
} {
  const state = {
    isConnected: socket !== null && socket.user !== undefined,
    isConnecting,
    qrCode: currentQRCode || undefined,
  };
  
  // Log para depuración
  if (currentQRCode) {
    console.log('getConnectionState: QR disponible, length:', currentQRCode.length);
  }
  
  return state;
}

/**
 * Obtiene el QR code para la conexión
 */
export function getQRCode(): string | null {
  return currentQRCode;
}

