import { IBMPlexSans_400Regular } from '@expo-google-fonts/ibm-plex-sans/400Regular';
import { IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans/500Medium';
import { IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans/600SemiBold';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';

export const fonts = {
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  // Logs (timeline): títulos y acciones
  sans: 'IBMPlexSans_400Regular',
  sansMedium: 'IBMPlexSans_500Medium',
  sansSemiBold: 'IBMPlexSans_600SemiBold',
} as const;

/** Mapa para useFonts: nombre de familia → archivo. */
export const fontSources = {
  [fonts.mono]: JetBrainsMono_400Regular,
  [fonts.monoMedium]: JetBrainsMono_500Medium,
  [fonts.sans]: IBMPlexSans_400Regular,
  [fonts.sansMedium]: IBMPlexSans_500Medium,
  [fonts.sansSemiBold]: IBMPlexSans_600SemiBold,
};
