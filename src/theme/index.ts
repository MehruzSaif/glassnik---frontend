// Glassnik Design System - Dark cinematic theme inspired by immersive POV travel

export const Colors = {
  // Primary backgrounds
  background: '#0A0A0A',
  surface: '#111111',
  surfaceElevated: '#1A1A1A',
  card: '#1C1C1C',
  cardHover: '#242424',

  // Brand colors - teal/cyan accent
  primary: '#00D4CC',
  primaryDark: '#009E97',
  primaryLight: '#4EEAE4',
  primaryMuted: 'rgba(0, 212, 204, 0.15)',

  // Secondary accent - warm amber for "nearby" / warm moments
  accent: '#F5A623',
  accentDark: '#C4831A',
  accentMuted: 'rgba(245, 166, 35, 0.15)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textTertiary: '#606060',
  textMuted: '#404040',

  // Overlay & transparency
  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayStrong: 'rgba(0, 0, 0, 0.85)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  glassMorphism: 'rgba(255, 255, 255, 0.05)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',

  // Status
  success: '#4ADE80',
  error: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',

  // Borders
  border: '#222222',
  borderLight: '#2A2A2A',
  borderFocus: '#00D4CC',

  // Tab bar
  tabBarBg: 'rgba(10, 10, 10, 0.95)',
  tabActive: '#00D4CC',
  tabInactive: '#404040',

  // Category chips
  chipBg: '#1E1E1E',
  chipBorder: '#2E2E2E',
  chipActive: 'rgba(0, 212, 204, 0.2)',
  chipActiveBorder: '#00D4CC',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Typography = {
  // Font families - using system fonts as safe cross-platform choice
  fontDisplay: 'System', // would be custom in production
  fontBody: 'System',

  // Font sizes
  tiny: 10,
  caption: 12,
  small: 13,
  body: 14,
  bodyLg: 15,
  subtitle: 16,
  title: 18,
  titleLg: 20,
  heading: 24,
  display: 28,
  displayLg: 32,
  hero: 40,

  // Font weights
  light: '300' as const,
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
  black: '900' as const,

  // Line heights
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  glow: {
    shadowColor: '#00D4CC',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const Layout = {
  screenPaddingHorizontal: 16,
  screenPaddingVertical: 20,
  headerHeight: 56,
  tabBarHeight: 72,
  cardGap: 12,
  gridGap: 2,
};
