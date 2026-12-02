import { Building, Repeat, Wifi, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { ETIQUETA_MODALIDAD, MODALIDADES, type Modalidad } from '@/features/experiencia/experienciaApi';

const ICONS: Record<Modalidad, LucideIcon> = {
  remoto: Wifi,
  hibrido: Repeat,
  presencial: Building,
};

type Props = {
  value: Modalidad | null;
  onChange: (value: Modalidad) => void;
  error?: string;
};

/** Tres recuadros grandes con ícono: REMOTO · HÍBRIDO · PRESENCIAL. */
export function ModalityTiles({ value, onChange, error }: Props) {
  return (
    <View style={styles.field}>
      <FieldLabel>Modalidad</FieldLabel>
      <View style={styles.row} role="radiogroup">
        {MODALIDADES.map((modalidad) => {
          const active = modalidad === value;
          const Icon = ICONS[modalidad];
          return (
            <Pressable
              key={modalidad}
              onPress={() => onChange(modalidad)}
              role="radio"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.tile, active && styles.tileActive, pressed && styles.pressed]}>
              <Icon size={22} strokeWidth={1.75} color={active ? colors.expAccent : colors.expTextMuted} />
              <Text style={[styles.label, active && styles.labelActive]}>
                {ETIQUETA_MODALIDAD[modalidad].toUpperCase()}
              </Text>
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
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.expCard,
    borderWidth: 1,
    borderColor: colors.expBorder,
    borderRadius: 6,
  },
  tileActive: {
    borderColor: colors.expAccent,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 0.5,
    color: colors.expTextMuted,
  },
  labelActive: {
    color: colors.expText,
  },
});
