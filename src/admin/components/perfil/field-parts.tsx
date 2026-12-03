import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type LabelProps = {
  children: string;
  /** A la derecha (ej. "35/100") */
  aside?: string;
  /** En azul: el campo se está editando. */
  active?: boolean;
};

/** `frase` en gris mono chico, con el contador a la derecha. */
export function FieldLabel({ children, aside, active = false }: LabelProps) {
  return (
    <View style={styles.labelRow}>
      <Text style={[styles.label, active && styles.labelActive]}>{children}</Text>
      {aside ? <Text style={styles.label}>{aside}</Text> : null}
    </View>
  );
}

/** Mensaje de error debajo de un campo. No renderiza nada sin mensaje. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.error}>{`✗ ${message}`}</Text>;
}

export type UnderlineInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  maxLength: number;
  accessibilityLabel: string;
  placeholder?: string;
  /** Monoespaciada (URLs, teléfono). */
  mono?: boolean;
  /** Alto mínimo en líneas para textos largos. */
  lines?: number;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoFocus?: boolean;
  invalid?: boolean;
  onSubmitEditing?: () => void;
};

/** Caja de texto sin borde, solo la línea de abajo: gris en reposo, azul al escribir. */
export function UnderlineInput({
  value,
  onChangeText,
  maxLength,
  accessibilityLabel,
  placeholder,
  mono = false,
  lines,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoFocus = false,
  invalid = false,
  onSubmitEditing,
}: UnderlineInputProps) {
  const [focused, setFocused] = useState(false);
  const multiline = lines !== undefined && lines > 1;
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      maxLength={maxLength}
      multiline={multiline}
      placeholder={placeholder}
      placeholderTextColor={colors.perfTextMuted}
      keyboardType={keyboardType}
      autoCapitalize={mono ? 'none' : autoCapitalize}
      autoCorrect={!mono && keyboardType === 'default'}
      autoFocus={autoFocus}
      accessibilityLabel={accessibilityLabel}
      selectionColor={colors.perfAccent}
      cursorColor={colors.perfAccent}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onSubmitEditing={onSubmitEditing}
      returnKeyType={multiline ? 'default' : 'done'}
      style={[
        styles.input,
        mono ? styles.inputMono : styles.inputSans,
        multiline && { minHeight: (lines ?? 1) * 22 + 16, textAlignVertical: 'top' },
        focused && styles.inputFocused,
        invalid && styles.inputInvalid,
      ]}
    />
  );
}

type LabeledInputProps = UnderlineInputProps & {
  label: string;
  error?: string;
};

/** Etiqueta + caja siempre abierta (los campos de medios). */
export function LabeledInput({ label, error, ...input }: LabeledInputProps) {
  return (
    <View style={styles.labeled}>
      <FieldLabel>{label}</FieldLabel>
      <UnderlineInput {...input} invalid={Boolean(error)} />
      <FieldError message={error} />
    </View>
  );
}

type Tone = 'muted' | 'accent' | 'danger';

type ActionProps = {
  label: string;
  onPress: () => void;
  tone?: Tone;
  /** Con borde (el `listo` de la edición). */
  outlined?: boolean;
  accessibilityLabel?: string;
};

/** Botón de texto chico: `cancelar`, `listo`, `quitar`. */
export function TextAction({ label, onPress, tone = 'muted', outlined = false, accessibilityLabel }: ActionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={4}
      style={({ pressed }) => [styles.action, outlined && styles.actionOutlined, pressed && styles.pressed]}>
      <Text style={[styles.actionLabel, toneStyles[tone]]}>{label}</Text>
    </Pressable>
  );
}

/** `+ agregar red` */
export function AddAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
      <Text style={[styles.actionLabel, toneStyles.accent]}>{`+ ${label}`}</Text>
    </Pressable>
  );
}

const toneStyles = StyleSheet.create({
  muted: {
    color: colors.perfTextMuted,
  },
  accent: {
    color: colors.perfAccent,
  },
  danger: {
    color: colors.perfDanger,
  },
});

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.perfTextMuted,
  },
  labelActive: {
    color: colors.perfAccent,
  },
  error: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.perfDanger,
  },
  input: {
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.perfRule,
    color: colors.perfText,
  },
  inputSans: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
  },
  inputMono: {
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  inputFocused: {
    borderBottomWidth: 2,
    borderBottomColor: colors.perfAccent,
  },
  inputInvalid: {
    borderBottomColor: colors.perfDanger,
  },
  labeled: {
    gap: 6,
  },
  action: {
    minHeight: 36,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  actionOutlined: {
    borderColor: colors.perfAccentBorder,
  },
  actionLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  add: {
    height: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
