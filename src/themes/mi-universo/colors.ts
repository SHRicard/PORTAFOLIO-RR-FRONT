/** Paleta exclusiva del template mi-universo. */
export const colors = {
  // Fondos
  background: '#000000',
  surface: '#050C20',
  card: '#060D22',
  border: '#10162D',

  // Texto
  text: '#E8EAEE',
  textSoft: '#BDC2CF',
  textMuted: '#8B8F9B',
  textDim: '#6A707C',

  // Acentos
  cyan: '#06CFFA',
  blue: '#5A7BF7',
  violet: '#8C48F7',

  // Brillos (halo del retrato, anillo y globo)
  glowBlue: '#2E6AE2',
  glowViolet: '#3D29A7',
  glowDeep: '#0574B5',

  // Navegación dock
  white: '#FFFFFF',
  dockFill: '#0D0E12',
  dockBorder: '#1F2128',
  dockActiveMovil: '#201734',
  dockShadow: 'rgba(0, 0, 0, 0.6)',
  violetGlow: 'rgba(140, 72, 247, 0.75)',
  violetLight: '#A97FFB',

  // Botón CV: vidrio con luz violeta
  glassFill: 'rgba(255, 255, 255, 0.04)',
  glassBorder: 'rgba(169, 127, 251, 0.45)',
  glassBrillo: 'rgba(255, 255, 255, 0.14)',
  violetLuz: 'rgba(140, 72, 247, 0.35)',
} as const;

/** Degradado del título ("FUTURES"): violeta → azul → cian. */
export const gradientTitle = [colors.violet, colors.blue, colors.cyan] as const;
