import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type KeyboardTypeOptions } from 'react-native';

import { EditActions, FieldError, FieldLabel, UnderlineInput, type TextVariant } from '@/admin/components/blog/parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  /** Cómo se ve el texto, sin editar y editando. */
  variant?: TextVariant;
  placeholder?: string;
  error?: string;
  /** Contador n/max a la derecha de la etiqueta. */
  counter?: boolean;
  /** Texto extra en la etiqueta (ej. "3 párrafos"). */
  note?: string;
  /** Alto mínimo en líneas al editar: con más de 1, la caja es multilínea. */
  lines?: number;
  /** Multilínea de un solo párrafo: Enter confirma (título, resumen). */
  singleParagraph?: boolean;
  keyboardType?: KeyboardTypeOptions;
  /** Lo que se ve sin editar en lugar del valor (ej. los párrafos del contenido). */
  display?: ReactNode;
  /** Sin valor, en lugar de "sin cargar". */
  emptyText?: string;
  /** Leyenda azul debajo del valor sin editar (ej. "abrir editor ›"). */
  openHint?: string;
  /** Más apagado (el título de un borrador). */
  dim?: boolean;
};

/**
 * Un dato de la entrada tal como se va a leer: al tocarlo se abre para editarlo ahí mismo.
 * Lo que se escribe va directo al formulario; `cancelar` vuelve a lo que había al abrir.
 */
export function InlineField({
  label,
  value,
  onChange,
  maxLength,
  variant = 'sans',
  placeholder,
  error,
  counter = false,
  note,
  lines,
  singleParagraph = false,
  keyboardType,
  display,
  emptyText = 'sin cargar',
  openHint,
  dim = false,
}: Props) {
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const counterText = counter ? `${value.length}/${maxLength}` : undefined;
  const labelText = note ? `${label} · ${note}` : label;
  const newlineOnEnter = lines !== undefined && lines > 1 && !singleParagraph;

  const close = () => setSnapshot(null);
  const cancel = () => {
    if (snapshot !== null) onChange(snapshot);
    close();
  };

  if (snapshot === null) {
    return (
      <Pressable
        onPress={() => setSnapshot(value)}
        accessibilityRole="button"
        accessibilityHint="Toca para editar"
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <FieldLabel aside={counterText}>{labelText}</FieldLabel>
        {value ? (
          (display ?? <Text style={[styles.value, displayStyles[variant], dim && styles.dim]}>{value}</Text>)
        ) : (
          <Text style={styles.empty}>{emptyText}</Text>
        )}
        {openHint ? <Text style={styles.openHint}>{openHint}</Text> : null}
        <FieldError message={error} />
      </Pressable>
    );
  }

  return (
    <View style={styles.editing}>
      <FieldLabel active aside={counterText}>{`${labelText} · editando`}</FieldLabel>
      <UnderlineInput
        value={value}
        onChangeText={onChange}
        maxLength={maxLength}
        accessibilityLabel={label}
        placeholder={placeholder}
        variant={variant}
        lines={lines}
        submitOnEnter={singleParagraph}
        keyboardType={keyboardType}
        autoFocus
        invalid={Boolean(error)}
        onSubmitEditing={newlineOnEnter ? undefined : close}
      />
      <FieldError message={error} />
      <EditActions onCancel={cancel} onDone={close} />
    </View>
  );
}

const displayStyles = StyleSheet.create({
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 28,
    lineHeight: 34,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 17,
    lineHeight: 26,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 26,
  },
  sans: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
  },
  mono: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.blogTextSoft,
  },
});

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    paddingVertical: 4,
    gap: 6,
  },
  pressed: {
    opacity: 0.6,
  },
  value: {
    color: colors.blogText,
  },
  dim: {
    color: colors.blogTextSoft,
  },
  empty: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.blogTextMuted,
  },
  openHint: {
    minHeight: 32,
    paddingTop: 6,
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogAccent,
  },
  editing: {
    paddingVertical: 4,
    gap: 8,
  },
});
