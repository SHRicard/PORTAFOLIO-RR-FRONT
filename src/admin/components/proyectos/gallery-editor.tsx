import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TerminalButton } from '@/admin/components/proyectos/terminal-button';
import { TerminalError, TerminalField, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { LIMITES_PROYECTO } from '@/features/proyectos/proyectosApi';

/** Una imagen en el formulario. `url: ""` = pendiente (todavía sin subir). */
export type GalleryItem = {
  alt: string;
  url: string;
};

type Props = {
  value: GalleryItem[];
  onChange: (value: GalleryItem[]) => void;
  /** URLs ya guardadas en el proyecto: esas se borran también de Cloudinary (con huella). */
  savedUrls: ReadonlySet<string>;
  onDeleteSaved: (url: string) => void;
  /** URL que se está borrando ahora (deshabilita su botón). */
  deletingUrl: string | null;
  errorFor: (index: number, field: keyof GalleryItem) => string | undefined;
  error?: string;
};

/** Galería: la primera imagen es la portada. Cada una con su texto alternativo y su URL. */
export function GalleryEditor({ value, onChange, savedUrls, onDeleteSaved, deletingUrl, errorFor, error }: Props) {
  const update = (index: number, patch: Partial<GalleryItem>) =>
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));
  const makeCover = (index: number) => {
    const item = value[index];
    if (!item) return;
    onChange([item, ...value.filter((_, i) => i !== index)]);
  };

  return (
    <View style={styles.section}>
      <TerminalLabel hint="(la primera es la portada)" aside={`${value.length}/${LIMITES_PROYECTO.galeria}`}>
        galeria
      </TerminalLabel>

      {value.map((item, index) => {
        const cover = index === 0;
        const saved = item.url !== '' && savedUrls.has(item.url);
        const status = `${cover ? '● portada' : '○ imagen'} · ${item.url ? 'subida' : 'pendiente: el público no la ve'}`;
        return (
          <View key={index} style={[styles.item, cover && styles.itemCover, !item.url && styles.itemPending]}>
            <Text style={[styles.status, cover && styles.statusCover]}>{`${String(index + 1).padStart(2, '0')} ${status}`}</Text>
            <TerminalField
              label="alt"
              hint="(qué se ve en la imagen)"
              value={item.alt}
              onChangeText={(alt) => update(index, { alt })}
              maxLength={LIMITES_PROYECTO.altImagen}
              lines={2}
              error={errorFor(index, 'alt')}
            />
            <TerminalField
              label="url"
              value={item.url}
              onChangeText={(url) => update(index, { url: url.trim() })}
              maxLength={LIMITES_PROYECTO.url}
              placeholder="https://… (vacío = pendiente)"
              mono
              autoCapitalize="none"
              keyboardType="url"
              error={errorFor(index, 'url')}
            />
            <View style={styles.actions}>
              {cover ? null : (
                <Pressable
                  onPress={() => makeCover(index)}
                  accessibilityRole="button"
                  hitSlop={6}
                  style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                  <Text style={styles.actionAccent}>↑ hacer portada</Text>
                </Pressable>
              )}
              {saved ? (
                <Pressable
                  onPress={() => onDeleteSaved(item.url)}
                  disabled={deletingUrl !== null}
                  accessibilityRole="button"
                  accessibilityLabel="Borrar imagen también de Cloudinary (pide la huella)"
                  hitSlop={6}
                  style={({ pressed }) => [styles.action, deletingUrl !== null && styles.disabled, pressed && styles.pressed]}>
                  <Text style={styles.actionDanger}>{deletingUrl === item.url ? 'borrando…' : 'rm · borrar de cloudinary'}</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => remove(index)}
                  accessibilityRole="button"
                  hitSlop={6}
                  style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                  <Text style={styles.actionMuted}>quitar</Text>
                </Pressable>
              )}
            </View>
          </View>
        );
      })}

      {value.length < LIMITES_PROYECTO.galeria ? (
        <TerminalButton variant="outline" label="agregar imagen" onPress={() => onChange([...value, { alt: '', url: '' }])} />
      ) : null}
      <TerminalError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  item: {
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  itemCover: {
    borderColor: colors.projAccentBorder,
  },
  itemPending: {
    borderStyle: 'dashed',
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  statusCover: {
    color: colors.accent,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  action: {
    minHeight: 32,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
  actionAccent: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.accent,
  },
  actionMuted: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  actionDanger: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.danger,
  },
});
