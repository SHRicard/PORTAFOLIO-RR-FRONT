import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const MAX_ITEMS = 60;
const MAX_LENGTH = 60;

type Props = {
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
};

/** Tecnologías como etiquetas `REACT ×`. Se agregan escribiendo y apretando Enter. */
export function TagInput({ value, onChange, error }: Props) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const tag = draft.trim();
    setDraft('');
    if (!tag || value.length >= MAX_ITEMS) return;
    // Sin repetidos, aunque cambien mayúsculas.
    if (value.some((item) => item.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };

  return (
    <View style={styles.field}>
      <FieldLabel>{`Tecnologías · ${value.length}/${MAX_ITEMS}`}</FieldLabel>

      {value.length > 0 ? (
        <View style={styles.tags}>
          {value.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onChange(value.filter((item) => item !== tag))}
              accessibilityRole="button"
              accessibilityLabel={`Quitar ${tag}`}
              style={({ pressed }) => [styles.tag, pressed && styles.pressed]}>
              <Text style={styles.tagLabel}>{`${tag.toUpperCase()} ×`}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {value.length < MAX_ITEMS ? (
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={MAX_LENGTH}
          placeholder="Agregar tecnología…"
          placeholderTextColor={colors.expTextMuted}
          accessibilityLabel="Agregar tecnología"
          selectionColor={colors.expAccent}
          cursorColor={colors.expAccent}
          style={styles.input}
        />
      ) : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 10,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.expBorderStrong,
    borderRadius: 3,
  },
  pressed: {
    opacity: 0.6,
  },
  tagLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.expText,
  },
  input: {
    height: 44,
    padding: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.expBorderStrong,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.expText,
  },
});
