const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] as const;

const MINUTO = 60_000;
const HORA = 60 * MINUTO;

/** "2026-10-30T12:00:00.000Z" → "30 oct 2026" (hora local) */
export function formatFecha(iso: string): string {
  const fecha = new Date(iso);
  return `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

function mismoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "recién", "hace 5 min", "hace 2 h", "ayer"; más viejo, la fecha. */
export function formatHace(iso: string, ahora: Date = new Date()): string {
  const fecha = new Date(iso);
  const pasado = ahora.getTime() - fecha.getTime();
  if (pasado < MINUTO) return 'recién';
  if (pasado < HORA) return `hace ${Math.floor(pasado / MINUTO)} min`;
  if (mismoDia(fecha, ahora)) return `hace ${Math.floor(pasado / HORA)} h`;
  const ayer = new Date(ahora);
  ayer.setDate(ahora.getDate() - 1);
  if (mismoDia(fecha, ayer)) return 'ayer';
  return formatFecha(iso);
}

/** El contenido en párrafos: los separa una línea en blanco. */
export function parrafos(texto: string): string[] {
  return texto
    .split(/\n\s*\n/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean);
}

/** "1 párrafo" · "3 párrafos" · undefined si no hay texto. */
export function notaParrafos(texto: string): string | undefined {
  const cantidad = parrafos(texto).length;
  if (cantidad === 0) return undefined;
  return cantidad === 1 ? '1 párrafo' : `${cantidad} párrafos`;
}
