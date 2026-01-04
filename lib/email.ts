import nodemailer from 'nodemailer';

/**
 * Configura el transporter de email
 * En producción, usar variables de entorno para credenciales
 */
function getEmailTransporter() {
  // Configuración usando variables de entorno o valores por defecto para desarrollo
  const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true para 465, false para otros puertos
    auth: {
      user: process.env.SMTP_USER || process.env.EMAIL_USER,
      pass: process.env.SMTP_PASS || process.env.EMAIL_PASSWORD,
    },
  };

  // Si no hay credenciales configuradas, retornar null (no enviar emails)
  if (!emailConfig.auth.user || !emailConfig.auth.pass) {
    console.warn('⚠️ Email no configurado. Las notificaciones por email no se enviarán.');
    return null;
  }

  return nodemailer.createTransport(emailConfig);
}

/**
 * Envía un email de notificación
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<boolean> {
  try {
    const transporter = getEmailTransporter();
    if (!transporter) {
      console.warn('Email transporter no disponible');
      return false;
    }

    const mailOptions = {
      from: `"AgendaAqui" <${process.env.SMTP_USER || process.env.EMAIL_USER}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''), // Convertir HTML a texto plano
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email enviado:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error enviando email:', error);
    return false;
  }
}

/**
 * Envía notificación al dueño cuando se crea una nueva cita
 */
export async function sendNewAppointmentNotification(
  ownerEmail: string,
  appointment: {
    clientName: string;
    clientPhone: string;
    clientEmail?: string | null;
    date: string;
    time: string;
    serviceName?: string;
    duration: number;
  }
): Promise<boolean> {
  const formattedDate = new Date(appointment.date).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #667eea; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 Nueva Cita Agendada</h1>
        </div>
        <div class="content">
          <p>¡Hola!</p>
          <p>Se ha agendado una nueva cita en tu sistema:</p>
          
          <div class="info-row">
            <span class="label">Cliente:</span> ${appointment.clientName}
          </div>
          <div class="info-row">
            <span class="label">Teléfono:</span> ${appointment.clientPhone}
          </div>
          ${appointment.clientEmail ? `
          <div class="info-row">
            <span class="label">Email:</span> ${appointment.clientEmail}
          </div>
          ` : ''}
          <div class="info-row">
            <span class="label">Fecha:</span> ${formattedDate}
          </div>
          <div class="info-row">
            <span class="label">Hora:</span> ${appointment.time}
          </div>
          <div class="info-row">
            <span class="label">Duración:</span> ${appointment.duration} minutos
          </div>
          ${appointment.serviceName ? `
          <div class="info-row">
            <span class="label">Servicio:</span> ${appointment.serviceName}
          </div>
          ` : ''}
          
          <p style="margin-top: 20px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" 
               style="background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Ver en Dashboard
            </a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(
    ownerEmail,
    `📅 Nueva cita: ${appointment.clientName} - ${formattedDate}`,
    html
  );
}

/**
 * Envía recordatorio de cita al cliente
 */
export async function sendAppointmentReminder(
  clientEmail: string,
  appointment: {
    clientName: string;
    date: string;
    time: string;
    serviceName?: string;
    businessName?: string;
  }
): Promise<boolean> {
  const formattedDate = new Date(appointment.date).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #667eea; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Recordatorio de Cita</h1>
        </div>
        <div class="content">
          <p>Hola ${appointment.clientName},</p>
          <p>Te recordamos que tienes una cita agendada:</p>
          
          <div class="info-row">
            <span class="label">Fecha:</span> ${formattedDate}
          </div>
          <div class="info-row">
            <span class="label">Hora:</span> ${appointment.time}
          </div>
          ${appointment.serviceName ? `
          <div class="info-row">
            <span class="label">Servicio:</span> ${appointment.serviceName}
          </div>
          ` : ''}
          
          <p style="margin-top: 20px;">
            ${appointment.businessName ? `Esperamos verte en ${appointment.businessName}.` : '¡Te esperamos!'}
          </p>
          
          <p style="margin-top: 20px; font-size: 12px; color: #666;">
            Si necesitas cancelar o modificar tu cita, por favor contáctanos.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(
    clientEmail,
    `⏰ Recordatorio: Tu cita es el ${formattedDate}`,
    html
  );
}

/**
 * Envía notificación cuando se cancela una cita
 */
export async function sendCancellationNotification(
  ownerEmail: string,
  appointment: {
    clientName: string;
    date: string;
    time: string;
    serviceName?: string;
  }
): Promise<boolean> {
  const formattedDate = new Date(appointment.date).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>❌ Cita Cancelada</h1>
        </div>
        <div class="content">
          <p>Se ha cancelado la siguiente cita:</p>
          <p><strong>Cliente:</strong> ${appointment.clientName}</p>
          <p><strong>Fecha:</strong> ${formattedDate}</p>
          <p><strong>Hora:</strong> ${appointment.time}</p>
          ${appointment.serviceName ? `<p><strong>Servicio:</strong> ${appointment.serviceName}</p>` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(
    ownerEmail,
    `❌ Cita cancelada: ${appointment.clientName}`,
    html
  );
}

