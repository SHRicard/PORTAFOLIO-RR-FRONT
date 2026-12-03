import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  /** En mayúsculas, como las secciones de una página de manual (IDENTIDAD, BIO…). */
  title: string;
  /** Contador a la derecha (ej. "6/100"). */
  aside?: string;
  /** Dónde quedó la sección dentro del scroll: el índice la usa para saltar y marcar. */
  onLayoutY: (y: number) => void;
  children: ReactNode;
};

/** Título azul monoespaciado y el contenido con sangría. */
export function ManSection({ title, aside, onLayoutY, children }: Props) {
  return (
    <View onLayout={(event) => onLayoutY(event.nativeEvent.layout.y)} style={styles.section}>
      <View style={styles.heading}>
        <Text role="heading" style={styles.title}>
          {title}
        </Text>
        {aside ? <Text style={styles.aside}>{aside}</Text> : null}
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    color: colors.perfAccent,
  },
  aside: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfTextMuted,
  },
  body: {
    paddingLeft: 16,
    gap: 4,
  },
});
