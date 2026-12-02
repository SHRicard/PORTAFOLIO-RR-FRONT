import { StyleSheet, TextInput, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  maxLength: number;
  error?: string;
  placeholder?: string;
  /** `large`: empresa y puesto (texto grande y en negrita). */
  size?: 'large' | 'normal';
};

/** Campo con solo una línea abajo, como en la opción 3. */
export function UnderlineInput({ label, value, onChangeText, maxLength, error, placeholder, size = 'normal' }: Props) {
  return (
    <View style={styles.field}>
      <FieldLabel>{label}</FieldLabel>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor={colors.expTextMuted}
        accessibilityLabel={label}
        selectionColor={colors.expAccent}
        cursorColor={colors.expAccent}
        style={[styles.input, size === 'large' ? styles.large : styles.normal, error ? styles.inputError : null]}
      />
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 4,
  },
  input: {
    height: 44,
    padding: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.expBorderStrong,
    color: colors.expText,
  },
  large: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
  },
  normal: {
    fontFamily: fonts.sans,
    fontSize: 17,
  },
  inputError: {
    borderBottomColor: colors.expDanger,
  },
});
