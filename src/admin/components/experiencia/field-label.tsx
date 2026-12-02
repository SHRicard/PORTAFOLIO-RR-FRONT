import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type LabelProps = {
  children: string;
  /** Texto chico a la derecha (ej. un contador "312/2000"). */
  aside?: string;
};

/** `EMPRESA`, `DESDE`… en mono, mayúsculas y espaciado. */
export function FieldLabel({ children, aside }: LabelProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{children.toUpperCase()}</Text>
      {aside ? <Text style={styles.aside}>{aside}</Text> : null}
    </View>
  );
}

/** Mensaje de error debajo de un campo. No renderiza nada sin mensaje. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.error}>{message}</Text>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.expTextMuted,
  },
  aside: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.expTextMuted,
  },
  error: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.expDanger,
  },
});
