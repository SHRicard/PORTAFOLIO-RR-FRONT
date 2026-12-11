import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FieldError, FieldLabel, UnderlineInput } from '@/admin/components/blog/parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { LIMITES_BLOG } from '@/features/blog/blogApi';

type Props = {
  value: readonly string[];
  onChange: (value: string[]) => void;
  error?: string;
};

/** Etiquetas: se quitan tocándolas; el `+` abre una caja para sumar otra (Enter la agrega). */
export function TagsField({ value, onChange, error }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const add = () => {
    const tag = draft.trim();
    setDraft('');
    setAdding(false);
    if (!tag || value.length >= LIMITES_BLOG.etiquetas) return;
    if (value.some((item) => item.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };

  return (
    <View style={styles.field}>
      <FieldLabel aside={`${value.length}/${LIMITES_BLOG.etiquetas}`}>etiquetas</FieldLabel>
      <View style={styles.chips}>
        {value.map((tag) => (
          <Pressable
            key={tag}
            onPress={() => onChange(value.filter((item) => item !== tag))}
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${tag}`}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
            <Text style={styles.chipLabel}>{`${tag} ×`}</Text>
          </Pressable>
        ))}
        {value.length < LIMITES_BLOG.etiquetas && !adding ? (
          <Pressable
            onPress={() => setAdding(true)}
            accessibilityRole="button"
            accessibilityLabel="Agregar etiqueta"
            style={({ pressed }) => [styles.chip, styles.addChip, pressed && styles.pressed]}>
            <Text style={styles.addLabel}>+</Text>
          </Pressable>
        ) : null}
      </View>
      {adding ? (
        <UnderlineInput
          value={draft}
          onChangeText={setDraft}
          maxLength={LIMITES_BLOG.largoEtiqueta}
          accessibilityLabel="Nueva etiqueta"
          placeholder="escribí y Enter…"
          variant="mono"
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
    gap: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 32,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blogRule,
    backgroundColor: colors.blogBar,
  },
  addChip: {
    paddingHorizontal: 14,
    borderStyle: 'dashed',
    borderColor: colors.blogRuleStrong,
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.6,
  },
  chipLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.blogTextSoft,
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.blogAccent,
  },
});
