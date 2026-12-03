import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { EstadoProyecto, Proyecto } from '@/features/proyectos/proyectosApi';

/** Alto fijo: la lista que se arrastra lo necesita para calcular las posiciones. */
export const PROJECT_ROW_HEIGHT = 92;

const ESTADO: Record<EstadoProyecto, string> = {
  publicado: '● publicado',
  borrador: '○ borrador',
  privado: '◌ privado',
};

/** "2026-07" → "07/2026" */
function formatFecha(fecha: string): string {
  const [anio, mes] = fecha.split('-');
  return `${mes}/${anio}`;
}

/** Avisos cortos: lo que le falta al proyecto para verse completo. */
function warningsFor(proyecto: Proyecto): string[] {
  const warnings: string[] = [];
  const cover = proyecto.galeria[0];
  if (!cover || cover.url === null) warnings.push('sin portada');
  const pending =
    proyecto.galeria.filter((imagen) => imagen.url === null).length +
    proyecto.documentos.filter((documento) => documento.url === null).length;
  if (pending > 0) warnings.push(`${pending} sin subir`);
  return warnings;
}

type Props = {
  proyecto: Proyecto;
  /** Posición en el portafolio (0 = primero). */
  index: number;
  onPress: () => void;
  /** La manija `⠿` para arrastrar, o null si no se puede ordenar acá. */
  handle: ReactNode;
};

/** `01  Panadería Digital ★` · `● publicado · personal · 07/2026` · `! sin portada` */
export function ProjectRow({ proyecto, index, onPress, handle }: Props) {
  const published = proyecto.estado === 'publicado';
  const warnings = warningsFor(proyecto);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${proyecto.titulo}, ${proyecto.estado}`}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <Text style={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
        <View style={styles.body}>
          <Text style={[styles.title, !published && styles.titleDim]} numberOfLines={1}>
            {proyecto.titulo}
            {proyecto.destacado ? <Text style={styles.star}> ★</Text> : null}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            <Text style={published ? styles.statusPublished : undefined}>{ESTADO[proyecto.estado]}</Text>
            {` · ${proyecto.tipo} · ${formatFecha(proyecto.fecha)}`}
          </Text>
          {warnings.length > 0 ? (
            <Text style={styles.warning} numberOfLines={1}>{`! ${warnings.join(' · ')}`}</Text>
          ) : null}
        </View>
      </Pressable>
      {handle}
    </View>
  );
}

/** La manija `⠿`. Va adentro del detector del gesto. */
export function DragHandle() {
  return (
    <View style={styles.handle} accessibilityLabel="Arrastrar para ordenar" accessible>
      <Text style={styles.handleLabel}>⠿</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: PROJECT_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.projDivider,
  },
  main: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  index: {
    width: 48,
    fontFamily: fonts.monoMedium,
    fontSize: 28,
    color: colors.projIndex,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: colors.text,
  },
  titleDim: {
    color: colors.projTextDim,
  },
  star: {
    color: colors.accent,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  statusPublished: {
    color: colors.accent,
  },
  warning: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  handle: {
    width: 40,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleLabel: {
    fontSize: 20,
    color: colors.projHandle,
  },
});
