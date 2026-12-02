import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { FechaMes } from '@/features/experiencia/experienciaApi';
import { MESES, mesActual, parseMes, toFechaMes } from '@/features/experiencia/fechas';

const MIN_YEAR = 1980;

type Props = {
  label: string;
  value: FechaMes | null;
  onChange: (value: FechaMes) => void;
  error?: string;
};

/** Año con flechas ‹ › y grilla de 4×3 meses. Cambiar el año mueve la fecha elegida a ese año. */
export function MonthYearPicker({ label, value, onChange, error }: Props) {
  const maxYear = mesActual().anio;
  const selected = value ? parseMes(value) : null;
  const [year, setYear] = useState(selected?.anio ?? maxYear);

  const changeYear = (next: number) => {
    const clamped = Math.min(maxYear, Math.max(MIN_YEAR, next));
    setYear(clamped);
    if (selected) onChange(toFechaMes(clamped, selected.mes));
  };

  return (
    <View style={styles.field}>
      <View style={styles.header}>
        <FieldLabel>{label}</FieldLabel>
        <View style={styles.stepper}>
          <Pressable
            onPress={() => changeYear(year - 1)}
            disabled={year <= MIN_YEAR}
            accessibilityRole="button"
            accessibilityLabel="Año anterior"
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
            <Text style={styles.arrowLabel}>‹</Text>
          </Pressable>
          <Text style={styles.year}>{year}</Text>
          <Pressable
            onPress={() => changeYear(year + 1)}
            disabled={year >= maxYear}
            accessibilityRole="button"
            accessibilityLabel="Año siguiente"
            style={({ pressed }) => [styles.arrow, year >= maxYear && styles.disabled, pressed && styles.pressed]}>
            <Text style={styles.arrowLabel}>›</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.grid}>
        {MESES.map((name, index) => {
          const month = index + 1;
          const active = selected?.anio === year && selected.mes === month;
          return (
            <Pressable
              key={name}
              onPress={() => onChange(toFechaMes(year, month))}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${name} ${year}`}
              style={({ pressed }) => [styles.month, active && styles.monthActive, pressed && styles.pressed]}>
              <Text style={[styles.monthLabel, active && styles.monthLabelActive]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLabel: {
    fontFamily: fonts.sans,
    fontSize: 22,
    color: colors.expText,
  },
  disabled: {
    opacity: 0.3,
  },
  pressed: {
    opacity: 0.6,
  },
  year: {
    minWidth: 56,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: colors.expText,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  month: {
    // 4 por fila: (100% - 3 espacios de 6px) / 4
    width: '23.5%',
    flexGrow: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.expCard,
    borderWidth: 1,
    borderColor: colors.expBorder,
    borderRadius: 4,
  },
  monthActive: {
    backgroundColor: colors.expAccent,
    borderColor: colors.expAccent,
  },
  monthLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 0.7,
    color: colors.expTextMuted,
  },
  monthLabelActive: {
    fontFamily: fonts.monoMedium,
    color: colors.expBackground,
  },
});
