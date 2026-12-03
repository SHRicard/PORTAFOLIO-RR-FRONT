import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TerminalButton } from '@/admin/components/proyectos/terminal-button';
import { TerminalError, TerminalField, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

/** Un link en el formulario: un texto (nombre o título) y una URL. */
export type PairItem = {
  text: string;
  url: string;
};

type Props = {
  /** Nombre de la lista: `repositorios`, `documentos`. */
  label: string;
  /** Nombre del campo de texto: `nombre`, `titulo`. */
  textLabel: string;
  textMaxLength: number;
  urlMaxLength: number;
  maxItems: number;
  /** `true`: la URL es obligatoria (repositorios). `false`: vacía = pendiente (documentos). */
  urlRequired: boolean;
  addLabel: string;
  value: PairItem[];
  onChange: (value: PairItem[]) => void;
  errorFor: (index: number, field: keyof PairItem) => string | undefined;
  error?: string;
};

/** Lista de pares texto + URL (repositorios y documentos PDF). */
export function PairListEditor({
  label,
  textLabel,
  textMaxLength,
  urlMaxLength,
  maxItems,
  urlRequired,
  addLabel,
  value,
  onChange,
  errorFor,
  error,
}: Props) {
  const update = (index: number, patch: Partial<PairItem>) =>
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <View style={styles.section}>
      <TerminalLabel aside={`${value.length}/${maxItems}`}>{label}</TerminalLabel>

      {value.map((item, index) => (
        <View key={index} style={[styles.item, !urlRequired && !item.url && styles.itemPending]}>
          <Text style={styles.status}>
            {`${String(index + 1).padStart(2, '0')} ${item.url ? '● con link' : urlRequired ? '○ falta la url' : '○ pendiente: el público no lo ve'}`}
          </Text>
          <TerminalField
            label={textLabel}
            value={item.text}
            onChangeText={(text) => update(index, { text })}
            maxLength={textMaxLength}
            error={errorFor(index, 'text')}
          />
          <TerminalField
            label="url"
            value={item.url}
            onChangeText={(url) => update(index, { url: url.trim() })}
            maxLength={urlMaxLength}
            placeholder={urlRequired ? 'https://…' : 'https://… (vacío = pendiente)'}
            mono
            autoCapitalize="none"
            keyboardType="url"
            error={errorFor(index, 'url')}
          />
          <Pressable
            onPress={() => onChange(value.filter((_, i) => i !== index))}
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${textLabel} ${index + 1}`}
            hitSlop={6}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
            <Text style={styles.removeLabel}>quitar</Text>
          </Pressable>
        </View>
      ))}

      {value.length < maxItems ? (
        <TerminalButton variant="outline" label={addLabel} onPress={() => onChange([...value, { text: '', url: '' }])} />
      ) : null}
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  item: {
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  itemPending: {
    borderStyle: 'dashed',
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  remove: {
    alignSelf: 'flex-end',
    minHeight: 32,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  removeLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
});
