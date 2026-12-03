import { FingerprintPattern } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Variant = 'primary' | 'outline' | 'plain' | 'danger';

type Props = {
  /** Texto del comando, sin el `$` (ej. "nuevo proyecto"). */
  label: string;
  onPress: () => void;
  /**
   * `primary`: azul lleno (`$ guardar`) · `outline`: borde azul con `$` gris y `+` (`$ nuevo proyecto +`)
   * · `plain`: borde gris (`‹ atrás`) · `danger`: `rm` con huella.
   */
  variant?: Variant;
  disabled?: boolean;
  /** Ocupa todo el ancho disponible. */
  grow?: boolean;
  accessibilityLabel?: string;
};

/** Botón estilo terminal de la opción 3: monoespaciado, esquinas rectas. */
export function TerminalButton({ label, onPress, variant = 'primary', disabled = false, grow = false, accessibilityLabel }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        grow && styles.grow,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      {variant === 'outline' ? (
        <View style={styles.outlineRow}>
          <Text style={[styles.label, labelStyles.outline]}>
            <Text style={styles.prompt}>$</Text> {label}
          </Text>
          <Text style={[styles.label, labelStyles.outline]}>+</Text>
        </View>
      ) : (
        <Text style={[styles.label, labelStyles[variant]]}>{variant === 'primary' ? `$ ${label}` : label}</Text>
      )}
      {variant === 'danger' ? <FingerprintPattern size={16} strokeWidth={1.75} color={colors.danger} /> : null}
    </Pressable>
  );
}

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  outline: {
    backgroundColor: colors.background,
    borderColor: colors.projAccentBorder,
    justifyContent: 'space-between',
  },
  plain: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  danger: {
    backgroundColor: colors.background,
    borderColor: colors.dangerBorder,
    paddingHorizontal: 14,
  },
});

const labelStyles = StyleSheet.create({
  primary: {
    fontFamily: fonts.monoMedium,
    color: colors.background,
  },
  outline: {
    color: colors.accent,
  },
  plain: {
    color: colors.text,
  },
  danger: {
    color: colors.danger,
  },
});

const styles = StyleSheet.create({
  base: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 4,
  },
  grow: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
  outlineRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  prompt: {
    color: colors.textMuted,
  },
});
