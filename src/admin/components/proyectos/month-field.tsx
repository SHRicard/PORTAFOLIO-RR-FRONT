import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TerminalError, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { MESES, mesActual, parseMes, toFechaMes } from '@/features/experiencia/fechas';

const MIN_YEAR = 1980;

type Props = {
  label: string;
  /** "AAAA-MM" o null si todavía no se eligió */
  value: string | null;
  onChange: (value: string) => void;
  error?: string;
};

/** Botón `07/2026 ▾` que despliega el año ‹ › y la grilla de meses. */
export function MonthField({ label, value, onChange, error }: Props) {
  const maxYear = mesActual().anio + 1;
  const selected = value ? parseMes(value) : null;
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(selected?.anio ?? mesActual().anio);

  const display = selected ? `${String(selected.mes).padStart(2, '0')}/${selected.anio}` : 'elegir';

  const pick = (month: number) => {
    onChange(toFechaMes(year, month));
    setOpen(false);
  };

  return (
    <View style={styles.field}>
      <TerminalLabel>{label}</TerminalLabel>
      <Pressable
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${label}: ${display}`}
        style={({ pressed }) => [styles.toggle, error ? styles.toggleError : null, pressed && styles.pressed]}>
        <Text style={[styles.value, !selected && styles.placeholder]}>{display}</Text>
        <Text style={styles.caret}>{open ? '▴' : '▾'}</Text>
      </Pressable>

      {open ? (
        <View style={styles.picker}>
          <View style={styles.yearRow}>
            <Pressable
              onPress={() => setYear((current) => Math.max(MIN_YEAR, current - 1))}
              accessibilityRole="button"
              accessibilityLabel="Año anterior"
              style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
              <Text style={styles.arrowLabel}>‹</Text>
            </Pressable>
            <Text style={styles.year}>{year}</Text>
            <Pressable
              onPress={() => setYear((current) => Math.min(maxYear, current + 1))}
              accessibilityRole="button"
              accessibilityLabel="Año siguiente"
              style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
              <Text style={styles.arrowLabel}>›</Text>
            </Pressable>
          </View>
          <View style={styles.grid}>
            {MESES.map((name, index) => {
              const month = index + 1;
              const active = selected?.anio === year && selected.mes === month;
              return (
                <Pressable
                  key={name}
                  onPress={() => pick(month)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${name} ${year}`}
                  style={({ pressed }) => [styles.month, active && styles.monthActive, pressed && styles.pressed]}>
                  <Text style={[styles.monthLabel, active && styles.monthLabelActive]}>{name.toLowerCase()}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  toggle: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  toggleError: {
    borderColor: colors.dangerBorder,
  },
  pressed: {
    opacity: 0.6,
  },
  value: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  caret: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  picker: {
    gap: 8,
    padding: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    width: 44,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLabel: {
    fontFamily: fonts.mono,
    fontSize: 18,
    color: colors.text,
  },
  year: {
    minWidth: 64,
    textAlign: 'center',
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    color: colors.text,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  month: {
    // 4 por fila: (100% - 3 espacios de 6px) / 4
    width: '23%',
    flexGrow: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  monthActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  monthLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  monthLabelActive: {
    fontFamily: fonts.monoMedium,
    color: colors.background,
  },
});
