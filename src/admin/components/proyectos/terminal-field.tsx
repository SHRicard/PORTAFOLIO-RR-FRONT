import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type LabelProps = {
  /** `titulo` → se muestra `titulo:` con los dos puntos en azul. */
  children: string;
  /** Texto chico al lado (ej. "(no cambia solo)") */
  hint?: string;
  /** Contador a la derecha (ej. "141/160") */
  aside?: string;
};

export function TerminalLabel({ children, hint, aside }: LabelProps) {
  return (
    <View style={styles.labelRow}>
      <Text style={styles.label}>
        {children}
        <Text style={styles.colon}>:</Text>
        {hint ? <Text style={styles.hint}>{` ${hint}`}</Text> : null}
      </Text>
      {aside ? <Text style={styles.hint}>{aside}</Text> : null}
    </View>
  );
}

/** Mensaje de error debajo de un campo. No renderiza nada sin mensaje. */
export function TerminalError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.error}>{`✗ ${message}`}</Text>;
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  maxLength: number;
  error?: string;
  hint?: string;
  /** Muestra el contador `n/max`. */
  counter?: boolean;
  placeholder?: string;
  /** Texto en monoespaciada (slug, URLs). */
  mono?: boolean;
  /** Título del proyecto: más grande y en negrita. */
  emphasis?: boolean;
  /** Alto mínimo en líneas para textos largos. */
  lines?: number;
  autoCapitalize?: 'none' | 'sentences';
  keyboardType?: 'default' | 'url';
};

/** `titulo:` + caja de texto estilo terminal. */
export function TerminalField({
  label,
  value,
  onChangeText,
  maxLength,
  error,
  hint,
  counter = false,
  placeholder,
  mono = false,
  emphasis = false,
  lines,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
}: FieldProps) {
  const multiline = lines !== undefined && lines > 1;
  return (
    <View style={styles.field}>
      <TerminalLabel hint={hint} aside={counter ? `${value.length}/${maxLength}` : undefined}>
        {label}
      </TerminalLabel>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCapitalize={autoCapitalize}
        autoCorrect={!mono}
        keyboardType={keyboardType}
        accessibilityLabel={label}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        style={[
          styles.input,
          mono ? styles.inputMono : styles.inputSans,
          emphasis && styles.inputEmphasis,
          multiline && { minHeight: (lines ?? 1) * 21 + 20, textAlignVertical: 'top' },
          error ? styles.inputError : null,
        ]}
      />
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  colon: {
    color: colors.accent,
  },
  hint: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.danger,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    color: colors.text,
  },
  inputSans: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  inputMono: {
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  inputEmphasis: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
  },
  inputError: {
    borderColor: colors.dangerBorder,
  },
});
