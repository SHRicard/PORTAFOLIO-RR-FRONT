import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_500Medium } from '@expo-google-fonts/bricolage-grotesque/500Medium';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';

/** Fuentes exclusivas del template mi-universo. */
export const fonts = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semiBold: 'BricolageGrotesque_600SemiBold',
} as const;

/** Mapa para useFonts: nombre de familia → archivo. */
export const fontSources = {
  [fonts.regular]: BricolageGrotesque_400Regular,
  [fonts.medium]: BricolageGrotesque_500Medium,
  [fonts.semiBold]: BricolageGrotesque_600SemiBold,
};
