/** 1284 → "1.284" */
export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export const pad2 = (value: number) => String(value).padStart(2, '0');
