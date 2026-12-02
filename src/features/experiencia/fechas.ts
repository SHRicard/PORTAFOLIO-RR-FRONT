import type { Experiencia, FechaMes } from '@/features/experiencia/experienciaApi';

export const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEPT', 'OCT', 'NOV', 'DIC'] as const;

type Mes = { anio: number; mes: number };

/** "2022-11" → { anio: 2022, mes: 11 }. No usar new Date("2022-11"): en UTC-3 da el mes anterior. */
export function parseMes(fecha: FechaMes): Mes {
  const [anio, mes] = fecha.split('-');
  return { anio: Number(anio), mes: Number(mes) };
}

export function toFechaMes(anio: number, mes: number): FechaMes {
  return `${anio}-${String(mes).padStart(2, '0')}`;
}

export function mesActual(): Mes {
  const hoy = new Date();
  return { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 };
}

/** "2022-11" → "11/2022" */
function corta(fecha: FechaMes): string {
  const { anio, mes } = parseMes(fecha);
  return `${String(mes).padStart(2, '0')}/${anio}`;
}

/** ("2022-11", null) → "11/2022 → HOY" */
export function formatRango(desde: FechaMes, hasta: FechaMes | null): string {
  return `${corta(desde)} → ${hasta ? corta(hasta) : 'HOY'}`;
}

/** Duración contando el mes de inicio y el de fin: feb. 2021 – oct. 2022 → "1A 9M" */
export function formatDuracion(desde: FechaMes, hasta: FechaMes | null): string {
  const inicio = parseMes(desde);
  const fin = hasta ? parseMes(hasta) : mesActual();
  const meses = Math.max(1, (fin.anio - inicio.anio) * 12 + (fin.mes - inicio.mes) + 1);
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  return [anios > 0 ? `${anios}A` : '', resto > 0 ? `${resto}M` : ''].filter(Boolean).join(' ');
}

/** Los formatos AAAA-MM se comparan bien como texto. */
export function esAnterior(a: FechaMes, b: FechaMes): boolean {
  return a < b;
}

/**
 * Trabajos actuales primero. Dentro de cada grupo se mantiene el orden del back
 * (del más reciente al más viejo según `desde`).
 */
export function actualesPrimero(trabajos: readonly Experiencia[]): Experiencia[] {
  return [...trabajos].sort((a, b) => Number(a.hasta !== null) - Number(b.hasta !== null));
}

/** "Docmovi" → "DO" · "Empresa Ejemplo SA" → "EE" */
export function iniciales(empresa: string): string {
  const palabras = empresa.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return '—';
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
}
