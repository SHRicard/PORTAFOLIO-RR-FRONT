import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Option<T extends string> = {
  key: T;
  label: string;
  /** Número chico al lado de la etiqueta (ej. cuántos logs hay). */
  count?: string;
};

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (key: T) => void;
};

/** Selector de una opción: `Todos 1.284 | OK 1.247 | Errores 37` */
export function FilterChips<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group} role="radiogroup">
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            role="radio"
            accessibilityState={{ selected: active }}
            style={[styles.option, active && styles.optionActive]}>
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {option.label}
              {option.count ? <Text style={styles.count}>{` ${option.count}`}</Text> : null}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    backgroundColor: colors.logsSurface,
    borderWidth: 1,
    borderColor: colors.logsLine,
    borderRadius: 12,
  },
  option: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  optionActive: {
    backgroundColor: colors.logsSurfaceActive,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.logsTextMuted,
  },
  labelActive: {
    color: colors.logsText,
  },
  count: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.logsTextMuted,
  },
});
