// Utilidades generales

/**
 * Formatea una fecha a formato legible en español
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Formatea una hora a formato legible
 */
export function formatTime(timeString: string): string {
  return timeString;
}

/**
 * Valida formato de horario (HH:MM-HH:MM)
 */
export function validateTimeRange(timeRange: string): boolean {
  return /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(timeRange);
}

/**
 * Valida formato de hora (HH:MM)
 */
export function validateTime(time: string): boolean {
  return /^\d{2}:\d{2}$/.test(time);
}

