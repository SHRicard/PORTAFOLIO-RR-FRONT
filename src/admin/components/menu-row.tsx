import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  label: string;
  /** Ícono a la derecha. Por defecto, una flecha. */
  icon?: LucideIcon;
  onPress?: () => void;
};

export function MenuRow({ label, icon: Icon = ChevronRight, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.left}>
        <Text style={styles.prefix}>{'>'}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Icon size={16} strokeWidth={1.75} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  prefix: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.accent,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.text,
  },
});
