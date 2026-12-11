import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  EditActions,
  FieldError,
  FieldLabel,
  FieldWarning,
  LabeledInput,
  Thumb,
} from '@/admin/components/blog/parts';
import { useItemEditor } from '@/admin/components/blog/use-item-editor';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { LIMITES_BLOG } from '@/features/blog/blogApi';
import { validarImagen, type ImagenForm } from '@/features/blog/validacion';

const TILE = 104;

type Props = {
  items: ImagenForm[];
  onChange: (items: ImagenForm[]) => void;
  /** Errores del back o de guardar por imagen: `url`, `alt`. */
  errorsFor: (index: number) => Partial<Record<keyof ImagenForm, string>>;
  /** Error de la lista entera (ej. demasiadas imágenes). */
  error?: string;
};

/** Galería en miniaturas; al tocar una se abre debajo para cargar su URL y su alt. */
export function GalleryField({ items, onChange, errorsFor, error }: Props) {
  const editor = useItemEditor<ImagenForm>({
    items,
    onChange,
    create: () => ({ url: '', alt: '' }),
    validate: validarImagen,
  });
  const editing = editor.editingIndex === null ? undefined : items[editor.editingIndex];
  const pending = items.filter((imagen) => !imagen.url.trim()).length;
  // El primer error de una imagen cerrada, para avisar cuál revisar.
  const closedError = items
    .map((_, index) => {
      const found = errorsFor(index);
      const message = found.url ?? found.alt;
      return index !== editor.editingIndex && message ? `imagen ${index + 1}: ${message}` : undefined;
    })
    .find(Boolean);

  return (
    <View style={styles.field}>
      <FieldLabel aside={`${items.length}/${LIMITES_BLOG.galeria}`}>galería</FieldLabel>

      <View style={styles.tiles}>
        {items.map((imagen, index) => {
          const selected = index === editor.editingIndex;
          const failing = Boolean(errorsFor(index).url ?? errorsFor(index).alt);
          return (
            <Pressable
              key={index}
              onPress={() => editor.open(index)}
              disabled={editor.editingIndex !== null}
              accessibilityRole="button"
              accessibilityLabel={`Imagen ${index + 1}: ${imagen.alt || 'sin texto alternativo'}`}
              accessibilityState={{ selected }}
              style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
              <View style={[styles.frame, selected && styles.frameSelected, failing && styles.frameError]}>
                <Thumb url={imagen.url.trim() || null} alt={imagen.alt} width={TILE - 2} height={TILE - 2} emptyLabel="○ sin url" />
              </View>
              <Text style={styles.caption} numberOfLines={2}>
                {imagen.alt || 'sin alt'}
              </Text>
            </Pressable>
          );
        })}
        {items.length < LIMITES_BLOG.galeria && editor.editingIndex === null ? (
          <Pressable
            onPress={editor.add}
            accessibilityRole="button"
            accessibilityLabel="Agregar imagen"
            style={({ pressed }) => [styles.addTile, pressed && styles.pressed]}>
            <Text style={styles.addLabel}>+ imagen</Text>
          </Pressable>
        ) : null}
      </View>

      {editing !== undefined && editor.editingIndex !== null ? (
        <View style={styles.editing}>
          <FieldLabel active>{`imagen ${editor.editingIndex + 1} · editando`}</FieldLabel>
          <LabeledInput
            label="url"
            value={editing.url}
            onChangeText={(url) => editor.update({ url })}
            maxLength={LIMITES_BLOG.url}
            accessibilityLabel={`URL de la imagen ${editor.editingIndex + 1}`}
            placeholder="https://…"
            variant="mono"
            keyboardType="url"
            autoFocus
            error={editor.localErrors.url ?? errorsFor(editor.editingIndex).url}
          />
          <LabeledInput
            label="alt (qué se ve en la imagen)"
            value={editing.alt}
            onChangeText={(alt) => editor.update({ alt })}
            maxLength={LIMITES_BLOG.altImagen}
            accessibilityLabel={`Texto alternativo de la imagen ${editor.editingIndex + 1}`}
            lines={2}
            submitOnEnter
            error={editor.localErrors.alt ?? errorsFor(editor.editingIndex).alt}
          />
          <EditActions onCancel={editor.cancel} onDone={editor.done} onRemove={editor.remove} />
        </View>
      ) : null}

      <FieldWarning
        message={
          pending > 0
            ? `${pending} ${pending === 1 ? 'imagen sin url: el público no la ve' : 'imágenes sin url: el público no las ve'}`
            : undefined
        }
      />
      <FieldError message={closedError ?? error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 10,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: TILE,
    gap: 6,
  },
  pressed: {
    opacity: 0.6,
  },
  frame: {
    width: TILE,
    height: TILE,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  frameSelected: {
    borderColor: colors.blogAccent,
  },
  frameError: {
    borderColor: colors.blogDanger,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.blogTextSoft,
  },
  addTile: {
    width: TILE,
    height: TILE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.blogAccentBorder,
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogAccent,
  },
  editing: {
    paddingTop: 4,
    gap: 12,
  },
});
