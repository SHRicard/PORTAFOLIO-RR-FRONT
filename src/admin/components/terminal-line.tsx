import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

export type TerminalTone = 'text' | 'muted' | 'accent';

type Props = {
  /** Símbolo al inicio de la línea: `>`, `?`, `✓`, `✗`… */
  prefix?: string;
  prefixTone?: TerminalTone;
  tone?: TerminalTone;
  cursor?: boolean;
  children: ReactNode;
};

const toneStyles = StyleSheet.create({
  text: { color: colors.text },
  muted: { color: colors.textMuted },
  accent: { color: colors.accent },
});

export function TerminalLine({ prefix, prefixTone = 'accent', tone = 'text', cursor = false, children }: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.text, toneStyles[tone]]}>
        {prefix ? <Text style={toneStyles[prefixTone]}>{`${prefix} `}</Text> : null}
        {children}
      </Text>
      {cursor ? <BlinkingCursor /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
});
