import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EditActions, FieldError, FieldLabel, LabeledInput, Thumb } from '@/admin/components/blog/parts';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { LIMITES_BLOG } from '@/features/blog/blogApi';
import { validarImagen, type ImagenForm } from '@/features/blog/validacion';

/** 16:9 sobre el ancho de la pantalla menos los márgenes. */
const COVER_HEIGHT = 192;

type Props = {
  value: ImagenForm;
  onChange: (value: ImagenForm) => void;
  /** Errores del back o de guardar: `url`, `alt`. */
  errors: Partial<Record<keyof ImagenForm, string>>;
};

/** La portada arriba de todo, como se va a ver. Al tocarla se cargan su URL y su texto alternativo. */
export function CoverField({ value, onChange, errors }: Props) {
  const [snapshot, setSnapshot] = useState<ImagenForm | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const loaded = Boolean(value.url || value.alt);
  const shown = { ...errors, ...localErrors };

  const close = () => {
    setSnapshot(null);
    setLocalErrors({});
  };
  const cancel = () => {
    if (snapshot) onChange(snapshot);
    close();
  };
  const done = () => {
    // Sin URL ni alt, no hay portada: no hay nada que validar.
    const found = loaded ? validarImagen(value) : {};
    if (Object.keys(found).length > 0) {
      setLocalErrors(found);
      return;
    }
    close();
  };
  const update = (patch: Partial<ImagenForm>) => {
    onChange({ ...value, ...patch });
    setLocalErrors({});
  };

  if (snapshot !== null) {
    return (
      <View style={styles.editing}>
        <FieldLabel active>portada · editando</FieldLabel>
        <LabeledInput
          label="url"
          value={value.url}
          onChangeText={(url) => update({ url })}
          maxLength={LIMITES_BLOG.url}
          accessibilityLabel="URL de la portada"
          placeholder="https://…"
          variant="mono"
          keyboardType="url"
          autoFocus
          error={shown.url}
        />
        <LabeledInput
          label="alt (qué se ve en la imagen)"
          value={value.alt}
          onChangeText={(alt) => update({ alt })}
          maxLength={LIMITES_BLOG.altImagen}
          accessibilityLabel="Texto alternativo de la portada"
          lines={2}
          submitOnEnter
          error={shown.alt}
        />
        <EditActions
          onCancel={cancel}
          onDone={done}
          onRemove={
            loaded
              ? () => {
                  onChange({ url: '', alt: '' });
                  close();
                }
              : undefined
          }
        />
      </View>
    );
  }

  const error = shown.url ?? shown.alt;

  return (
    <Pressable
      onPress={() => setSnapshot(value)}
      accessibilityRole="button"
      accessibilityLabel={loaded ? `Portada: ${value.alt || 'sin texto alternativo'}` : 'Cargar portada'}
      accessibilityHint="Toca para editar"
      style={({ pressed }) => [styles.block, pressed && styles.pressed]}>
      {value.url ? (
        <Thumb url={value.url} alt={value.alt} width="100%" height={COVER_HEIGHT} emptyLabel="" />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyLabel}>{loaded ? 'portada · ○ sin url' : 'portada · sin cargar'}</Text>
          <Text style={styles.emptyAction}>{loaded ? 'cargar url' : '+ cargar portada (url)'}</Text>
        </View>
      )}
      {value.alt ? <Text style={styles.caption} numberOfLines={2}>{`alt · ${value.alt}`}</Text> : null}
      <FieldError message={error} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 8,
  },
  pressed: {
    opacity: 0.6,
  },
  empty: {
    height: COVER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.blogRuleStrong,
  },
  emptyLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  emptyAction: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogAccent,
  },
  caption: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.blogTextMuted,
  },
  editing: {
    gap: 12,
  },
});
