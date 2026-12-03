import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type DimensionValue,
  type KeyboardTypeOptions,
} from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type LabelProps = {
  children: string;
  /** A la derecha (ej. "18/120") */
  aside?: string;
  /** En azul: el campo se está editando. */
  active?: boolean;
};

/** `título` en gris mono chico, con el contador a la derecha. */
export function FieldLabel({ children, aside, active = false }: LabelProps) {
  return (
    <View style={styles.labelRow}>
      <Text style={[styles.label, active && styles.labelActive]}>{children}</Text>
      {aside ? <Text style={styles.label}>{aside}</Text> : null}
    </View>
  );
}

/** Mensaje de error debajo de un campo. No renderiza nada sin mensaje. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.error}>{`✗ ${message}`}</Text>;
}

/** Aviso en gris: `! 1 imagen sin url`. */
export function FieldWarning({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.warning}>{`! ${message}`}</Text>;
}

/** Cómo se ve el texto: el título grande, el resumen como bajada, el contenido como lectura. */
export type TextVariant = 'title' | 'lead' | 'body' | 'sans' | 'mono';

export type UnderlineInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  maxLength: number;
  accessibilityLabel: string;
  placeholder?: string;
  variant?: TextVariant;
  /** Alto mínimo en líneas para textos largos. */
  lines?: number;
  /** Multilínea pero de un solo párrafo (título, resumen, alt): Enter confirma en vez de cortar la línea. */
  submitOnEnter?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoFocus?: boolean;
  invalid?: boolean;
  onSubmitEditing?: () => void;
};

/** Caja de texto sin borde, solo la línea de abajo: gris en reposo, azul al escribir. */
export function UnderlineInput({
  value,
  onChangeText,
  maxLength,
  accessibilityLabel,
  placeholder,
  variant = 'sans',
  lines,
  submitOnEnter = false,
  keyboardType = 'default',
  autoFocus = false,
  invalid = false,
  onSubmitEditing,
}: UnderlineInputProps) {
  const [focused, setFocused] = useState(false);
  const multiline = lines !== undefined && lines > 1;
  const newlineOnEnter = multiline && !submitOnEnter;
  const mono = variant === 'mono';
  const lineHeight = variantStyles[variant].lineHeight ?? 22;
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      maxLength={maxLength}
      multiline={multiline}
      scrollEnabled={false}
      placeholder={placeholder}
      placeholderTextColor={colors.blogTextMuted}
      keyboardType={keyboardType}
      autoCapitalize={mono ? 'none' : 'sentences'}
      autoCorrect={!mono && keyboardType === 'default'}
      autoFocus={autoFocus}
      accessibilityLabel={accessibilityLabel}
      selectionColor={colors.blogAccent}
      cursorColor={colors.blogAccent}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onSubmitEditing={onSubmitEditing}
      submitBehavior={newlineOnEnter ? 'newline' : 'blurAndSubmit'}
      returnKeyType={newlineOnEnter ? 'default' : 'done'}
      style={[
        styles.input,
        variantStyles[variant],
        multiline && { minHeight: (lines ?? 1) * lineHeight + 16, textAlignVertical: 'top' },
        focused && styles.inputFocused,
        invalid && styles.inputInvalid,
      ]}
    />
  );
}

type LabeledInputProps = UnderlineInputProps & {
  label: string;
  error?: string;
};

/** Etiqueta + caja siempre abierta (url y alt de las imágenes). */
export function LabeledInput({ label, error, ...input }: LabeledInputProps) {
  return (
    <View style={styles.labeled}>
      <FieldLabel>{label}</FieldLabel>
      <UnderlineInput {...input} invalid={Boolean(error)} />
      <FieldError message={error} />
    </View>
  );
}

type Tone = 'muted' | 'accent' | 'danger';

type ActionProps = {
  label: string;
  onPress: () => void;
  tone?: Tone;
  /** Con borde (el `listo` de la edición). */
  outlined?: boolean;
  accessibilityLabel?: string;
};

/** Botón de texto chico: `cancelar`, `listo`, `quitar`. */
export function TextAction({ label, onPress, tone = 'muted', outlined = false, accessibilityLabel }: ActionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={4}
      style={({ pressed }) => [
        styles.action,
        outlined && (tone === 'danger' ? styles.actionDanger : styles.actionOutlined),
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.actionLabel, toneStyles[tone]]}>{label}</Text>
    </Pressable>
  );
}

/** `+ agregar pdf` */
export function AddAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
      <Text style={styles.addLabel}>{`+ ${label}`}</Text>
    </Pressable>
  );
}

type EditActionsProps = {
  onCancel: () => void;
  onDone: () => void;
  /** `quitar` a la izquierda (imágenes, documentos, portada). */
  onRemove?: () => void;
};

/** `quitar` · `cancelar` `listo` al pie de un campo abierto. */
export function EditActions({ onCancel, onDone, onRemove }: EditActionsProps) {
  return (
    <View style={styles.editActions}>
      {onRemove ? <TextAction label="quitar" tone="danger" onPress={onRemove} /> : <View />}
      <View style={styles.editActionsRight}>
        <TextAction label="cancelar" onPress={onCancel} />
        <TextAction label="listo" tone="accent" outlined onPress={onDone} />
      </View>
    </View>
  );
}

type SwitchProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

/** Interruptor cuadrado: azul lleno cuando está prendido. */
export function SquareSwitch({ value, onChange, accessibilityLabel }: SwitchProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      role="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={9}
      style={[styles.track, value ? styles.trackOn : styles.trackOff]}>
      <View style={[styles.knob, value ? styles.knobOn : styles.knobOff]} />
    </Pressable>
  );
}

type ThumbProps = {
  url: string | null;
  alt: string;
  width: DimensionValue;
  height: number;
  /** Lo que dice el recuadro punteado cuando no hay imagen (ej. "sin\nportada"). */
  emptyLabel: string;
};

/** La imagen, o un recuadro punteado si todavía no tiene URL (o no carga). */
export function Thumb({ url, alt, width, height, emptyLabel }: ThumbProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (url && failedUrl !== url) {
    return (
      <Image
        source={{ uri: url }}
        accessibilityLabel={alt}
        onError={() => setFailedUrl(url)}
        resizeMode="cover"
        style={[styles.thumb, { width, height }]}
      />
    );
  }
  return (
    <View style={[styles.thumbEmpty, { width, height }]}>
      <Text style={styles.thumbLabel}>{url ? '✗ no carga' : emptyLabel}</Text>
    </View>
  );
}

const toneStyles = StyleSheet.create({
  muted: {
    color: colors.blogTextMuted,
  },
  accent: {
    color: colors.blogAccent,
  },
  danger: {
    color: colors.blogDanger,
  },
});

const variantStyles = StyleSheet.create({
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
  },
});

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  labelActive: {
    color: colors.blogAccent,
  },
  error: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.blogDanger,
  },
  warning: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.blogTextMuted,
  },
  input: {
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.blogRule,
    color: colors.blogText,
  },
  inputFocused: {
    borderBottomWidth: 2,
    borderBottomColor: colors.blogAccent,
  },
  inputInvalid: {
    borderBottomColor: colors.blogDanger,
  },
  labeled: {
    gap: 6,
  },
  action: {
    minHeight: 36,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  actionOutlined: {
    borderColor: colors.blogAccentBorder,
  },
  actionDanger: {
    borderColor: colors.blogDangerBorder,
  },
  actionLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  add: {
    height: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogAccent,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  editActionsRight: {
    flexDirection: 'row',
    gap: 8,
  },
  pressed: {
    opacity: 0.6,
  },
  track: {
    width: 44,
    height: 26,
    padding: 3,
    borderWidth: 1,
  },
  trackOn: {
    alignItems: 'flex-end',
    backgroundColor: colors.blogAccent,
    borderColor: colors.blogAccent,
  },
  trackOff: {
    alignItems: 'flex-start',
    backgroundColor: colors.blogBackground,
    borderColor: colors.blogRuleStrong,
  },
  knob: {
    width: 18,
    height: 18,
  },
  knobOn: {
    backgroundColor: colors.blogBackground,
  },
  knobOff: {
    backgroundColor: colors.blogTextMuted,
  },
  thumb: {
    backgroundColor: colors.blogBar,
  },
  thumbEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.blogRuleStrong,
  },
  thumbLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    textAlign: 'center',
    color: colors.blogTextMuted,
  },
});
