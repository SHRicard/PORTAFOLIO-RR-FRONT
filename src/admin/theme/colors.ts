/** El único color de acento del panel admin: el azul del logo. */
const ADMIN_ACCENT = '#6E9BFF';
/** El único rojo del panel: acciones que borran. */
const ADMIN_DANGER = '#FF5C5C';
const ADMIN_DANGER_BORDER = '#4F1F1F';

export const colors = {
  // Terminal (diseño del login, opción 1)
  background: '#000000',
  surface: '#0A0A0A',
  border: '#1F1F1F',
  text: '#EDEDED',
  textMuted: '#7A7A7A',
  accent: ADMIN_ACCENT,
  danger: ADMIN_DANGER,
  dangerBorder: ADMIN_DANGER_BORDER,

  // Proyectos (índice, opción 3: sobre la paleta terminal de arriba)
  projDivider: '#141414',
  projIndex: '#3A3A3A',
  projHandle: '#5A5A5A',
  projTextDim: '#B5B5B5',
  projAccentBorder: '#23406F',

  // Logs (timeline, opción 2 + botón rm -rf de la opción 1)
  logsSurface: '#0D0F14',
  logsSurfaceActive: '#1A1F2A',
  logsLine: '#262A33',
  logsText: '#E6E8EC',
  logsTextMuted: '#858A94',
  logsOk: ADMIN_ACCENT,
  logsOkBorder: '#22314F',
  logsWarn: '#F0B44C',
  logsWarnBorder: '#4A3814',
  logsDanger: ADMIN_DANGER,
  logsDangerBorder: ADMIN_DANGER_BORDER,

  // Experiencia (credenciales, opción 3, con el acento azul del panel)
  expBackground: '#0B0C0E',
  expCard: '#15171B',
  expCardHidden: '#111215',
  expBorder: '#24272D',
  expBorderHidden: '#1E2025',
  expBorderStrong: '#3A3C42',
  expStripeHidden: '#2A2C31',
  expText: '#F2F2F0',
  expTextSoft: '#C9CACD',
  expTextMuted: '#8E9096',
  expTextHidden: '#9C9EA4',
  expAccent: ADMIN_ACCENT,
  expDanger: ADMIN_DANGER,
  expDangerBorder: ADMIN_DANGER_BORDER,

  // Perfil (man perfil, opción 1, con el acento azul del panel)
  perfBackground: '#08090B',
  perfBar: '#0E1014',
  perfRule: '#1B1E24',
  perfText: '#E4E6EA',
  perfTextSoft: '#B7BCC5',
  perfTextMuted: '#7A808A',
  perfAccent: ADMIN_ACCENT,
  perfAccentBorder: '#23406F',
  perfDanger: ADMIN_DANGER,
  perfDangerBorder: ADMIN_DANGER_BORDER,

  // Blog (lector, opción 1, con el acento azul del panel)
  blogBackground: '#0A0B0D',
  blogBar: '#121419',
  blogRule: '#1E2128',
  blogRuleStrong: '#2E323B',
  blogText: '#ECEDEF',
  blogTextSoft: '#BEC2CA',
  blogTextMuted: '#80858F',
  blogAccent: ADMIN_ACCENT,
  blogAccentBorder: '#23406F',
  blogDanger: ADMIN_DANGER,
  blogDangerBorder: ADMIN_DANGER_BORDER,

  // Preferencias (tarjetas con vista previa, opción 2)
  prefBackground: '#0E0F11',
  prefCard: '#16181C',
  prefBorder: '#262930',
  prefStripe: '#1D2025',
  prefText: '#F0F1F3',
  prefTextSoft: '#C9CCD2',
  prefTextMuted: '#8A8F99',
  prefAccent: ADMIN_ACCENT,
  prefAccentBorder: '#23406F',
  prefOverlay: 'rgba(0, 0, 0, 0.66)',
  prefDanger: ADMIN_DANGER,

  // Logo
  brandWhite: '#FFFFFF',
  brandBlack: '#000000',
  brandBlue: '#6E9BFF',
  brandBlueDeep: '#2F6BFF',
  brandGray: '#A8A8A8',

  // Botón "Continuar con Google" (variante oscura de las reglas de marca de Google)
  googleButtonBackground: '#131314',
  googleButtonBorder: '#8E918F',
  googleButtonText: '#E3E3E3',
  googleRed: '#EA4335',
  googleBlue: '#4285F4',
  googleYellow: '#FBBC05',
  googleGreen: '#34A853',
} as const;
