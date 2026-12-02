import { StyleSheet, Text, View } from 'react-native';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  /** Carpeta de la sección: `~/rr-dev/<section> $` */
  section: string;
};

export function ScreenHeader({ section }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.text}>
        <Text style={styles.path}>{`~/rr-dev/${section}`}</Text>
        <Text style={styles.symbol}> $ </Text>
      </Text>
      <BlinkingCursor />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
  path: {
    color: colors.accent,
  },
  symbol: {
    color: colors.textMuted,
  },
});
