import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  android: {
    regular: 'Roboto',
    medium: 'Roboto',
    semibold: 'Roboto',
    bold: 'Roboto',
  },
  default: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
});

export const Typography = {
  // Headings
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 30, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  h4: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },

  // Body
  bodyLarge: { fontSize: 17, fontWeight: '400' as const, lineHeight: 26 },
  bodyMedium: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, lineHeight: 20 },

  // Labels
  labelLarge: { fontSize: 15, fontWeight: '600' as const, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { fontSize: 13, fontWeight: '600' as const, lineHeight: 18, letterSpacing: 0.1 },
  labelSmall: { fontSize: 11, fontWeight: '600' as const, lineHeight: 16, letterSpacing: 0.5 },

  // Caption
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },

  // Japanese
  japanese: { fontSize: 20, fontWeight: '400' as const, lineHeight: 30 },
  japaneseSmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
};
