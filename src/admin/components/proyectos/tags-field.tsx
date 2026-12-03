import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { TerminalError, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  maxItems: number;
  maxLength: number;
  error?: string;
};

/** `#react-native ×` · se agregan escribiendo y apretando Enter; tocar una etiqueta la quita. */
export function TagsField({ label, value, onChange, maxItems, maxLength, error }: Props) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const tag = draft.trim();
    setDraft('');
    if (!tag || value.length >= maxItems) return;
    if (value.some((item) => item.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };

  return (
    <View style={styles.field}>
      <TerminalLabel aside={`${value.length}/${maxItems}`}>{label}</TerminalLabel>
      {value.length > 0 ? (
        <View style={styles.tags}>
          {value.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onChange(value.filter((item) => item !== tag))}
              accessibilityRole="button"
              accessibilityLabel={`Quitar ${tag}`}
              style={({ pressed }) => [styles.tag, pressed && styles.pressed]}>
              <Text style={styles.tagLabel}>{`#${tag.toLowerCase().replace(/\s+/g, '-')} ×`}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {value.length < maxItems ? (
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={maxLength}
          placeholder="agregar y Enter…"
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
          accessibilityLabel={`Agregar a ${label}`}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          style={styles.input}
        />
      ) : null}
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.projAccentBorder,
    borderRadius: 3,
  },
  pressed: {
    opacity: 0.6,
  },
  tagLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.accent,
  },
  input: {
    height: 40,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.text,
  },
});
