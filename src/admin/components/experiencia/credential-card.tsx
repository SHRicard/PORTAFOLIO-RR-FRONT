import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { ETIQUETA_MODALIDAD, type FechaMes, type Modalidad } from '@/features/experiencia/experienciaApi';
import { formatDuracion, formatRango, iniciales } from '@/features/experiencia/fechas';

/** Lo que muestra la credencial. En el formulario algunos campos pueden estar vacíos todavía. */
export type CredentialData = {
  empresa: string;
  puesto: string;
  desde: FechaMes | null;
  hasta: FechaMes | null;
  modalidad: Modalidad | null;
  tecnologias: string[];
  publicado: boolean;
};

type Props = {
  data: CredentialData;
  /** `list`: tarjeta completa de la lista · `preview`: versión compacta arriba del formulario. */
  variant: 'list' | 'preview';
  onPress?: () => void;
};

const VISIBLE_TECHS = 4;

/** Una credencial: iniciales de la empresa, puesto, fechas, duración y tecnologías. */
export function CredentialCard({ data, variant, onPress }: Props) {
  const hidden = !data.publicado;
  const current = data.hasta === null;
  const range = data.desde ? `${formatRango(data.desde, data.hasta)} · ${formatDuracion(data.desde, data.hasta)}` : null;
  const extraTechs = data.tecnologias.length - VISIBLE_TECHS;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.card, hidden && styles.cardHidden, pressed && styles.pressed]}>
      <View style={[styles.stripe, hidden ? styles.stripeHidden : styles.stripeVisible]} />

      <View style={styles.head}>
        <View style={[styles.monogram, hidden ? styles.monogramHidden : styles.monogramVisible]}>
          <Text style={[styles.monogramText, hidden && styles.monogramTextHidden]}>{iniciales(data.empresa)}</Text>
        </View>

        <View style={styles.titles}>
          <View style={styles.titleRow}>
            <Text style={[styles.company, hidden && styles.textHidden, !data.empresa && styles.placeholder]} numberOfLines={2}>
              {(data.empresa || 'Empresa').toUpperCase()}
            </Text>
            {variant === 'list' && current ? (
              <View style={styles.current}>
                <View style={[styles.dot, hidden && styles.dotHidden]} />
                <Text style={[styles.currentLabel, hidden && styles.currentLabelHidden]}>EN CURSO</Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.role, hidden && styles.roleHidden, !data.puesto && styles.placeholder]} numberOfLines={2}>
            {data.puesto || 'Puesto'}
          </Text>
          {variant === 'preview' && range ? <Text style={styles.meta}>{range}</Text> : null}
        </View>
      </View>

      {variant === 'list' ? (
        <View style={styles.foot}>
          <View style={styles.footRow}>
            <View style={styles.metaRow}>
              {data.desde ? <Text style={styles.meta}>{formatRango(data.desde, data.hasta)}</Text> : null}
              {data.desde ? (
                <View style={styles.duration}>
                  <Text style={[styles.meta, !hidden && styles.durationText]}>
                    {formatDuracion(data.desde, data.hasta)}
                  </Text>
                </View>
              ) : null}
              {data.modalidad ? (
                <Text style={styles.meta}>{ETIQUETA_MODALIDAD[data.modalidad].toUpperCase()}</Text>
              ) : null}
            </View>
            {hidden ? (
              <View style={styles.hiddenTag}>
                <Text style={styles.hiddenTagText}>OCULTO</Text>
              </View>
            ) : null}
          </View>
          {data.tecnologias.length > 0 ? (
            <Text style={styles.techs} numberOfLines={1}>
              {data.tecnologias
                .slice(0, VISIBLE_TECHS)
                .map((tech) => tech.toUpperCase())
                .join(' / ')}
              {extraTechs > 0 ? <Text style={hidden ? undefined : styles.extra}>{` +${extraTechs}`}</Text> : null}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: colors.expCard,
    borderWidth: 1,
    borderColor: colors.expBorder,
    borderRadius: 6,
  },
  cardHidden: {
    backgroundColor: colors.expCardHidden,
    borderColor: colors.expBorderHidden,
  },
  pressed: {
    opacity: 0.7,
  },
  stripe: {
    height: 4,
  },
  stripeVisible: {
    backgroundColor: colors.expAccent,
  },
  stripeHidden: {
    backgroundColor: colors.expStripeHidden,
  },
  head: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  monogram: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  monogramVisible: {
    backgroundColor: colors.expAccent,
  },
  monogramHidden: {
    borderWidth: 1,
    borderColor: colors.expBorderStrong,
  },
  monogramText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 26,
    color: colors.expBackground,
  },
  monogramTextHidden: {
    color: colors.expTextMuted,
  },
  titles: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  company: {
    flexShrink: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.3,
    color: colors.expText,
  },
  textHidden: {
    color: colors.expTextHidden,
  },
  placeholder: {
    color: colors.expTextMuted,
  },
  current: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.expAccent,
  },
  dotHidden: {
    backgroundColor: colors.expTextMuted,
  },
  currentLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.expAccent,
  },
  currentLabelHidden: {
    color: colors.expTextMuted,
  },
  role: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: colors.expTextSoft,
  },
  roleHidden: {
    color: colors.expTextMuted,
  },
  foot: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  footRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  metaRow: {
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.expTextMuted,
  },
  duration: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: colors.expBorderStrong,
    borderRadius: 3,
  },
  durationText: {
    color: colors.expText,
  },
  hiddenTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.expBorderStrong,
    borderRadius: 3,
  },
  hiddenTagText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.expTextMuted,
  },
  techs: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.expTextMuted,
  },
  extra: {
    color: colors.expAccent,
  },
});
