import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Thumb } from '@/admin/components/blog/parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { EntradaResumen } from '@/features/blog/blogApi';
import { formatFecha, formatHace } from '@/features/blog/formato';

const THUMB = 64;

/** `#react #lanzamiento · 2 img · 1 pdf · ! 1 sin url` */
function detailFor(entrada: EntradaResumen): string {
  const parts: string[] = [];
  if (entrada.etiquetas.length > 0) parts.push(entrada.etiquetas.map((tag) => `#${tag}`).join(' '));
  if (entrada.galeria.length > 0) parts.push(`${entrada.galeria.length} img`);
  if (entrada.documentos.length > 0) parts.push(`${entrada.documentos.length} pdf`);
  const pending =
    entrada.galeria.filter((imagen) => imagen.url === null).length +
    entrada.documentos.filter((documento) => documento.url === null).length;
  if (pending > 0) parts.push(`! ${pending} sin url`);
  return parts.join(' · ');
}

type Props = {
  entrada: EntradaResumen;
  onPress: () => void;
};

/** Estado y fecha · título · resumen · etiquetas, con la portada en miniatura a la derecha. */
export function EntryRow({ entrada, onPress }: Props) {
  const published = entrada.estado === 'publicado';
  const detail = detailFor(entrada);
  const cover = entrada.portada;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${entrada.titulo}, ${published ? 'publicada' : 'borrador'}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.body}>
        <Text style={styles.meta} numberOfLines={1}>
          {published ? (
            <>
              <Text style={styles.published}>● publicada</Text>
              {entrada.publicadoEn ? ` · ${formatFecha(entrada.publicadoEn)}` : ''}
            </>
          ) : (
            `○ borrador · editada ${formatHace(entrada.updatedAt)}`
          )}
        </Text>
        <Text style={[styles.title, !published && styles.titleDim]} numberOfLines={2}>
          {entrada.titulo}
        </Text>
        <Text style={styles.summary} numberOfLines={2}>
          {entrada.resumen}
        </Text>
        {detail ? (
          <Text style={styles.meta} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      <Thumb
        url={cover?.url ?? null}
        alt={cover?.alt ?? ''}
        width={THUMB}
        height={THUMB}
        emptyLabel={cover ? '○ sin\nurl' : 'sin\nportada'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.blogRule,
  },
  pressed: {
    opacity: 0.6,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.blogTextMuted,
  },
  published: {
    color: colors.blogAccent,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.blogText,
  },
  titleDim: {
    color: colors.blogTextSoft,
  },
  summary: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.blogTextSoft,
  },
});
