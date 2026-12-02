import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  /** Etiqueta chica de arriba: `HASTA`, `PORTAFOLIO`. */
  caption: string;
  /** Texto grande: `EN CURSO`, `VISIBLE`. */
  title: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** Fila con interruptor cuadrado naranja. Toda la fila se puede tocar. */
export function SquareSwitch({ caption, title, value, onChange }: Props) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      role="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={title}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.texts}>
        <Text style={styles.caption}>{caption.toUpperCase()}</Text>
        <Text style={styles.title}>{title.toUpperCase()}</Text>
      </View>
      <View style={[styles.track, value ? styles.trackOn : styles.trackOff]}>
        <View style={[styles.thumb, value ? styles.thumbOn : styles.thumbOff]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.expCard,
    borderWidth: 1,
    borderColor: colors.expBorder,
    borderRadius: 6,
  },
  pressed: {
    opacity: 0.7,
  },
  texts: {
    gap: 2,
  },
  caption: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.expTextMuted,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    letterSpacing: 0.5,
    color: colors.expText,
  },
  track: {
    width: 52,
    height: 30,
    borderRadius: 4,
    padding: 3,
  },
  trackOn: {
    backgroundColor: colors.expAccent,
  },
  trackOff: {
    backgroundColor: colors.expBorderStrong,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 2,
  },
  thumbOn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.expBackground,
  },
  thumbOff: {
    alignSelf: 'flex-start',
    backgroundColor: colors.expTextMuted,
  },
});
