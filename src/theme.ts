export const COLORS = {
  bg: '#090B09',
  bgSoft: '#0E110D',
  surface: '#131712',
  surfaceElevated: '#1A1F18',
  surfaceGlass: 'rgba(18, 22, 17, 0.88)',
  border: '#242B22',
  borderStrong: '#343E31',
  accent: '#B6FF2E',
  accentPressed: '#9CE81F',
  accentDim: 'rgba(182, 255, 46, 0.12)',
  accentBorder: 'rgba(182, 255, 46, 0.34)',
  accentText: '#0A0D08',
  rest: '#38BDF8',
  restDim: 'rgba(56, 189, 248, 0.14)',
  restBorder: 'rgba(56, 189, 248, 0.38)',
  warning: '#F5B041',
  warningDim: '#1D170C',
  warningBorder: '#4A3818',
  danger: '#F06565',
  text: '#F5F7F3',
  textSecondary: '#A8B1A4',
  textMuted: '#727C6F',
  white: '#FFFFFF',
  black: '#000000',
  overlaySoft: 'rgba(9, 11, 9, 0.45)',
  overlayStrong: 'rgba(9, 11, 9, 0.78)',
} as const;

export const LEVEL_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  Principiante: {
    bg: 'rgba(182, 255, 46, 0.14)',
    border: 'rgba(182, 255, 46, 0.35)',
    text: '#C6FF5C',
  },
  Intermedio: {
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.35)',
    text: '#7DD3FC',
  },
  Avanzado: {
    bg: 'rgba(245, 176, 65, 0.15)',
    border: 'rgba(245, 176, 65, 0.38)',
    text: '#F8C471',
  },
};

export const RADIUS = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;
