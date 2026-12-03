import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/perfil/field-parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

export type Option<K extends string> = {
  key: K;
  label: string;
};

type Props<K extends string> = {
  /** Sin etiqueta: el nombre del grupo solo lo lee el lector de pantalla. */
  label?: string;
  accessibilityLabel: string;
  options: readonly Option<K>[];
  value: K | null;
  onChange: (value: K) => void;
  error?: string;
};

/** Recuadros mono: el elegido con borde y texto azul. */
export function OptionPicker<K extends string>({ label, accessibilityLabel, options, value, onChange, error }: Props<K>) {
  return (
    <View style={styles.field}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <View role="radiogroup" accessibilityLabel={accessibilityLabel} style={styles.options}>
        {options.map((option) => {
          const selected = option.key === value;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              role="radio"
              accessibilityState={{ checked: selected }}
              style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}>
              <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    paddingVertical: 8,
    gap: 8,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    height: 40,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.perfRule,
  },
  optionSelected: {
    borderColor: colors.perfAccent,
  },
  pressed: {
    opacity: 0.6,
  },
  optionLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfTextMuted,
  },
  optionLabelSelected: {
    color: colors.perfAccent,
  },
});
