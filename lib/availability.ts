// Lógica para calcular horarios disponibles

interface TimeSlot {
  time: string; // HH:MM
  available: boolean;
}

interface BusinessHours {
  [key: string]: string | null; // "09:00-18:00" o null
}

interface Appointment {
  date: string;
  time: string;
  duration: number;
}

/**
 * Calcula los horarios disponibles para una fecha específica
 */
export function calculateAvailableSlots(
  date: string,
  businessHours: BusinessHours | null,
  lunchBreak: { startTime: string; endTime: string; isActive: boolean } | null,
  existingAppointments: Appointment[],
  serviceDuration: number = 30,
  slotInterval: number = 15, // Intervalo entre slots (15, 30 minutos)
  bufferTime: number = 0 // Tiempo de buffer entre citas en minutos
): string[] {
  // Obtener el día de la semana (0 = domingo, 1 = lunes, etc.)
  const dayOfWeek = new Date(date).getDay();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = dayNames[dayOfWeek];

  // Si no hay horario de trabajo para ese día, no hay slots disponibles
  if (!businessHours || !businessHours[dayName]) {
    return [];
  }

  // Parsear horario de trabajo (ej: "09:00-18:00")
  const [startTime, endTime] = businessHours[dayName]!.split('-');
  const slots: string[] = [];

  // Convertir tiempos a minutos desde medianoche
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  const lunchStart = lunchBreak?.isActive ? timeToMinutes(lunchBreak.startTime) : null;
  const lunchEnd = lunchBreak?.isActive ? timeToMinutes(lunchBreak.endTime) : null;

  // Crear slots cada X minutos
  for (let minutes = startMinutes; minutes + serviceDuration <= endMinutes; minutes += slotInterval) {
    // Verificar si el slot está en el horario de colación
    if (lunchStart !== null && lunchEnd !== null) {
      const slotEnd = minutes + serviceDuration;
      // Si el slot se solapa con la colación, saltarlo
      if ((minutes >= lunchStart && minutes < lunchEnd) ||
          (slotEnd > lunchStart && slotEnd <= lunchEnd) ||
          (minutes < lunchStart && slotEnd > lunchEnd)) {
        continue;
      }
    }

    // Verificar si el slot se solapa con citas existentes (incluyendo buffer time)
    const slotTime = minutesToTime(minutes);
    const slotEndMinutes = minutes + serviceDuration;
    const hasConflict = existingAppointments.some(apt => {
      const aptStart = timeToMinutes(apt.time);
      const aptEnd = aptStart + apt.duration + bufferTime; // Agregar buffer time después de la cita

      // Verificar solapamiento (incluyendo buffer antes y después)
      const slotStartWithBuffer = minutes - bufferTime; // Buffer antes del slot
      return (slotStartWithBuffer < aptEnd && slotEndMinutes > aptStart);
    });

    if (!hasConflict) {
      slots.push(slotTime);
    }
  }

  return slots;
}

/**
 * Convierte tiempo HH:MM a minutos desde medianoche
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convierte minutos desde medianoche a formato HH:MM
 */
function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Obtiene las fechas disponibles desde hoy en adelante
 */
export function getAvailableDates(
  businessHours: BusinessHours | null,
  daysAhead: number = 30
): string[] {
  const dates: string[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysAhead; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dayOfWeek = date.getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];

    // Solo incluir fechas que tienen horario de trabajo
    if (businessHours && businessHours[dayName]) {
      dates.push(date.toISOString().split('T')[0]);
    }
  }

  return dates;
}

