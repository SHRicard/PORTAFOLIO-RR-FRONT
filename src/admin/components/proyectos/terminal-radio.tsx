import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TerminalError, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Option<T extends string> = {
  key: T;
  label: string;
  /** Texto chico debajo de la opción. */
  description?: string;
};

type Props<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  /** Una opción por línea (con descripción) en vez de en fila. */
  vertical?: boolean;
};

/** `(•) personal  ( ) freelance  ( ) empresa` */
export function TerminalRadio<T extends string>({ label, options, value, onChange, error, vertical = false }: Props<T>) {
  return (
    <View style={styles.field}>
      <TerminalLabel>{label}</TerminalLabel>
      <View style={[styles.options, vertical && styles.vertical]} role="radiogroup">
        {options.map((option) => {
          const active = option.key === value;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              role="radio"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
              <Text style={[styles.text, active && styles.textActive]}>
                <Text style={active ? styles.markActive : undefined}>{active ? '(•)' : '( )'}</Text>
                {` ${option.label}`}
              </Text>
              {option.description ? <Text style={styles.description}>{option.description}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
  },
  vertical: {
    flexDirection: 'column',
  },
  option: {
    minHeight: 36,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  textActive: {
    color: colors.text,
  },
  markActive: {
    color: colors.accent,
  },
  description: {
    marginLeft: 32,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
});
