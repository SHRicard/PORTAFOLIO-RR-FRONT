import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type SwitchProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

/** Interruptor cuadrado: azul lleno cuando está prendido. */
export function SquareSwitch({ value, onChange, accessibilityLabel }: SwitchProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      role="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={9}
      style={[styles.track, value ? styles.trackOn : styles.trackOff]}>
      <View style={[styles.knob, value ? styles.knobOn : styles.knobOff]} />
    </Pressable>
  );
}

type RowProps = SwitchProps & {
  /** Qué dice al lado según el estado (ej. "disponible" / "no disponible") */
  onText: string;
  offText: string;
};

/** Interruptor + su estado en texto. */
export function SwitchRow({ value, onChange, accessibilityLabel, onText, offText }: RowProps) {
  return (
    <View style={styles.row}>
      <SquareSwitch value={value} onChange={onChange} accessibilityLabel={accessibilityLabel} />
      <Text style={[styles.text, !value && styles.textOff]}>{value ? onText : offText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 44,
    height: 26,
    padding: 3,
    borderWidth: 1,
  },
  trackOn: {
    alignItems: 'flex-end',
    backgroundColor: colors.perfAccent,
    borderColor: colors.perfAccent,
  },
  trackOff: {
    alignItems: 'flex-start',
    backgroundColor: colors.perfBackground,
    borderColor: colors.perfRule,
  },
  knob: {
    width: 18,
    height: 18,
  },
  knobOn: {
    backgroundColor: colors.perfBackground,
  },
  knobOff: {
    backgroundColor: colors.perfTextMuted,
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.perfText,
  },
  textOff: {
    color: colors.perfTextMuted,
  },
});
