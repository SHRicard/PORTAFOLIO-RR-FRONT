import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';

export const fonts = {
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

/** Mapa para useFonts: nombre de familia → archivo. */
export const fontSources = {
  [fonts.mono]: JetBrainsMono_400Regular,
  [fonts.monoMedium]: JetBrainsMono_500Medium,
};
