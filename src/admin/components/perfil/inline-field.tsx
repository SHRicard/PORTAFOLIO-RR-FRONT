import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type KeyboardTypeOptions, type TextInputProps } from 'react-native';

import { FieldError, FieldLabel, TextAction, UnderlineInput } from '@/admin/components/perfil/field-parts';
import { SwitchRow } from '@/admin/components/perfil/switch-row';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

export type InlineTextInput = {
  kind?: 'text';
  /** Etiqueta propia cuando la fila edita más de un dato (ej. ciudad y país). */
  label?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  mono?: boolean;
  lines?: number;
  error?: string;
};

export type InlineToggle = {
  kind: 'toggle';
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

type InputSpec = InlineTextInput | InlineToggle;

type Props = {
  label: string;
  inputs: readonly InputSpec[];
  /** Lo que se ve sin editar. Por defecto, el valor del primer campo de texto. */
  display?: string;
  /** Al lado del valor sin editar (ej. la marca de WhatsApp). */
  accessory?: ReactNode;
  /** Contador n/max del primer campo de texto. */
  counter?: boolean;
  /** Texto extra en la etiqueta (ej. "2 párrafos"). */
  note?: string;
  /** El nombre: más grande y en negrita. */
  emphasis?: boolean;
  /** Sin editar, recorta el valor a estas líneas. */
  previewLines?: number;
  /** Leyenda azul debajo del valor sin editar (ej. "abrir editor ›"). */
  openHint?: string;
};

function isText(spec: InputSpec): spec is InlineTextInput {
  return spec.kind !== 'toggle';
}

/**
 * Fila de la página de manual: muestra el dato y, al tocarla, se abre para editarlo ahí mismo.
 * Lo que se escribe va directo al formulario; `cancelar` vuelve a lo que había al abrir.
 */
export function InlineField({
  label,
  inputs,
  display,
  accessory,
  counter = false,
  note,
  emphasis = false,
  previewLines,
  openHint,
}: Props) {
  const [snapshot, setSnapshot] = useState<readonly (string | boolean)[] | null>(null);
  const texts = inputs.filter(isText);
  const first = texts[0];
  const errors = texts.flatMap((spec) => (spec.error ? [spec.error] : []));
  const counterText = counter && first ? `${first.value.length}/${first.maxLength}` : undefined;
  const labelText = note ? `${label} · ${note}` : label;

  const open = () => setSnapshot(inputs.map((spec) => spec.value));
  const close = () => setSnapshot(null);

  const cancel = () => {
    inputs.forEach((spec, index) => {
      const previous = snapshot?.[index];
      if (spec.kind === 'toggle') {
        if (typeof previous === 'boolean') spec.onChange(previous);
      } else if (typeof previous === 'string') {
        spec.onChange(previous);
      }
    });
    close();
  };

  if (snapshot === null) {
    const shown = display ?? first?.value ?? '';
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityHint="Toca para editar"
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <FieldLabel aside={counterText}>{labelText}</FieldLabel>
        <View style={styles.valueRow}>
          <Text
            numberOfLines={previewLines}
            style={[styles.value, emphasis && styles.valueEmphasis, !shown && styles.valueEmpty]}>
            {shown || 'sin cargar'}
          </Text>
          {accessory}
        </View>
        {openHint ? <Text style={styles.openHint}>{openHint}</Text> : null}
        {errors[0] ? <FieldError message={errors[0]} /> : null}
      </Pressable>
    );
  }

  const lastTextIndex = inputs.reduce((last, spec, index) => (isText(spec) ? index : last), -1);

  return (
    <View style={styles.editing}>
      <FieldLabel active aside={counterText}>{`${labelText} · editando`}</FieldLabel>
      {inputs.map((spec, index) =>
        spec.kind === 'toggle' ? (
          <SwitchRow
            key={spec.label}
            value={spec.value}
            onChange={spec.onChange}
            accessibilityLabel={spec.label}
            onText={spec.label}
            offText={spec.label}
          />
        ) : (
          <View key={spec.label ?? label} style={styles.input}>
            {spec.label ? <FieldLabel>{spec.label}</FieldLabel> : null}
            <UnderlineInput
              value={spec.value}
              onChangeText={spec.onChange}
              maxLength={spec.maxLength}
              accessibilityLabel={spec.label ?? label}
              placeholder={spec.placeholder}
              keyboardType={spec.keyboardType}
              autoCapitalize={spec.autoCapitalize}
              mono={spec.mono}
              lines={spec.lines}
              autoFocus={spec === first}
              invalid={Boolean(spec.error)}
              onSubmitEditing={index === lastTextIndex && !spec.lines ? close : undefined}
            />
            <FieldError message={spec.error} />
          </View>
        ),
      )}
      <View style={styles.actions}>
        <TextAction label="cancelar" onPress={cancel} />
        <TextAction label="listo" tone="accent" outlined onPress={close} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    paddingVertical: 8,
    gap: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  value: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.perfText,
  },
  valueEmphasis: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    lineHeight: 28,
  },
  valueEmpty: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.perfTextMuted,
  },
  openHint: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfAccent,
  },
  editing: {
    paddingTop: 8,
    paddingBottom: 4,
    gap: 8,
  },
  input: {
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
});
