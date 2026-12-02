import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const MAX_ITEMS = 20;
const MAX_LENGTH = 400;

type Props = {
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
};

/** Logros numerados `01 02 03`, editables en el lugar. */
export function AchievementsEditor({ value, onChange, error }: Props) {
  // El logro recién agregado se enfoca solo.
  const [focusIndex, setFocusIndex] = useState<number | null>(null);

  const update = (index: number, text: string) => onChange(value.map((item, i) => (i === index ? text : item)));
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));
  const add = () => {
    setFocusIndex(value.length);
    onChange([...value, '']);
  };

  return (
    <View style={styles.field}>
      <FieldLabel>{`Logros · ${value.length}/${MAX_ITEMS}`}</FieldLabel>

      {value.map((item, index) => (
        <View key={index} style={styles.item}>
          <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
          <TextInput
            value={item}
            onChangeText={(text) => update(index, text)}
            maxLength={MAX_LENGTH}
            multiline
            autoFocus={index === focusIndex}
            placeholder="Escribí el logro…"
            placeholderTextColor={colors.expTextMuted}
            accessibilityLabel={`Logro ${index + 1}`}
            selectionColor={colors.expAccent}
            cursorColor={colors.expAccent}
            style={styles.input}
          />
          <Pressable
            onPress={() => remove(index)}
            accessibilityRole="button"
            accessibilityLabel={`Quitar logro ${index + 1}`}
            hitSlop={6}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
            <X size={16} strokeWidth={2} color={colors.expTextMuted} />
          </Pressable>
        </View>
      ))}

      {value.length < MAX_ITEMS ? (
        <Pressable
          onPress={add}
          accessibilityRole="button"
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Text style={styles.addLabel}>+ AGREGAR LOGRO</Text>
        </Pressable>
      ) : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  number: {
    width: 36,
    fontFamily: fonts.sansSemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: colors.expAccent,
  },
  input: {
    flex: 1,
    minHeight: 28,
    padding: 0,
    paddingTop: 3,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 21,
    color: colors.expText,
    textAlignVertical: 'top',
  },
  remove: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  add: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.expBorderStrong,
    borderRadius: 6,
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.expText,
  },
});
