import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FieldError, FieldLabel, UnderlineInput } from '@/admin/components/perfil/field-parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  label: string;
  value: readonly string[];
  onChange: (value: string[]) => void;
  maxItems: number;
  maxLength: number;
  error?: string;
};

/** Chips que se quitan tocándolos; el `+` abre una caja para sumar otro (Enter lo agrega). */
export function ChipsField({ label, value, onChange, maxItems, maxLength, error }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const add = () => {
    const chip = draft.trim();
    setDraft('');
    setAdding(false);
    if (!chip || value.length >= maxItems) return;
    if (value.some((item) => item.toLowerCase() === chip.toLowerCase())) return;
    onChange([...value, chip]);
  };

  return (
    <View style={styles.field}>
      <FieldLabel aside={`${value.length}/${maxItems}`}>{label}</FieldLabel>
      <View style={styles.chips}>
        {value.map((chip) => (
          <Pressable
            key={chip}
            onPress={() => onChange(value.filter((item) => item !== chip))}
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${chip}`}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
            <Text style={styles.chipLabel}>
              {chip}
              <Text style={styles.chipRemove}> ×</Text>
            </Text>
          </Pressable>
        ))}
        {value.length < maxItems && !adding ? (
          <Pressable
            onPress={() => setAdding(true)}
            accessibilityRole="button"
            accessibilityLabel={`Agregar a ${label}`}
            style={({ pressed }) => [styles.chip, styles.addChip, pressed && styles.pressed]}>
            <Text style={styles.addLabel}>+</Text>
          </Pressable>
        ) : null}
      </View>
      {adding ? (
        <UnderlineInput
          value={draft}
          onChangeText={setDraft}
          maxLength={maxLength}
          accessibilityLabel={`Agregar a ${label}`}
          placeholder="escribí y Enter…"
          autoFocus
          onSubmitEditing={add}
        />
      ) : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    paddingVertical: 8,
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 34,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.perfRule,
  },
  addChip: {
    paddingHorizontal: 14,
    borderStyle: 'dashed',
    borderColor: colors.perfAccentBorder,
  },
  pressed: {
    opacity: 0.6,
  },
  chipLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.perfText,
  },
  chipRemove: {
    color: colors.perfTextMuted,
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.perfAccent,
  },
});
