import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AddAction, FieldError, FieldLabel, UnderlineInput } from '@/admin/components/perfil/field-parts';
import { InlineList, ItemEditPanel, useInlineList, type ItemErrors } from '@/admin/components/perfil/inline-list';
import { OptionPicker, type Option } from '@/admin/components/perfil/option-picker';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import {
  CATEGORIAS_HABILIDAD,
  LIMITES_PERFIL,
  NIVELES_IDIOMA,
  TIPOS_DATO_CURIOSO,
  TIPOS_RED,
  type CategoriaHabilidad,
  type DatoCurioso,
  type Habilidad,
  type Idioma,
  type NivelIdioma,
  type Red,
  type TipoDatoCurioso,
  type TipoRed,
} from '@/features/perfil/perfilApi';
import { validarDatoCurioso, validarHabilidad, validarIdioma, validarRed } from '@/features/perfil/validacion';

const CATEGORIA_LABEL: Record<CategoriaHabilidad, string> = {
  front: 'front',
  back: 'back',
  mobile: 'mobile',
  'base-de-datos': 'base-de-datos',
  diseno: 'diseño',
  herramientas: 'herramientas',
  otra: 'otra',
};

const NIVEL_LABEL: Record<NivelIdioma, string> = {
  basico: 'básico',
  intermedio: 'intermedio',
  avanzado: 'avanzado',
  nativo: 'nativo',
};

const RED_OPTIONS: readonly Option<TipoRed>[] = TIPOS_RED.map((key) => ({ key, label: key }));
const CATEGORIA_OPTIONS: readonly Option<CategoriaHabilidad>[] = CATEGORIAS_HABILIDAD.map((key) => ({
  key,
  label: CATEGORIA_LABEL[key],
}));
const NIVEL_OPTIONS: readonly Option<NivelIdioma>[] = NIVELES_IDIOMA.map((key) => ({ key, label: NIVEL_LABEL[key] }));
const DATO_OPTIONS: readonly Option<TipoDatoCurioso>[] = TIPOS_DATO_CURIOSO.map((key) => ({ key, label: key }));

type EditorProps<T> = {
  items: readonly T[];
  onChange: (items: T[]) => void;
  /** Errores del back del elemento `index`, por campo. */
  serverErrors: (index: number) => ItemErrors;
  error?: string;
};

/** `linkedin   linkedin.com/in/…` · al abrir: tipo + URL. */
export function RedesEditor(props: EditorProps<Red>) {
  return (
    <InlineList<Red>
      {...props}
      label="redes"
      max={LIMITES_PERFIL.redes}
      addLabel="agregar red"
      create={() => ({ tipo: 'github', url: '' })}
      validate={validarRed}
      renderRow={(red) => (
        <View style={styles.inline}>
          <Text style={styles.redTipo}>{red.tipo}</Text>
          <Text numberOfLines={1} style={[styles.soft, !red.url && styles.empty]}>
            {red.url.replace(/^https:\/\/(www\.)?/, '') || 'sin URL'}
          </Text>
        </View>
      )}
      renderEditor={(red, update, errors) => (
        <>
          <OptionPicker
            accessibilityLabel="Tipo de red"
            options={RED_OPTIONS}
            value={red.tipo}
            onChange={(tipo) => update({ ...red, tipo })}
            error={errors.tipo}
          />
          <UnderlineInput
            value={red.url}
            onChangeText={(url) => update({ ...red, url })}
            maxLength={LIMITES_PERFIL.url}
            accessibilityLabel="URL de la red"
            placeholder="https://…"
            keyboardType="url"
            mono
            autoFocus
            invalid={Boolean(errors.url)}
          />
          <FieldError message={errors.url} />
        </>
      )}
    />
  );
}

/** Cuatro rayitas: cuántas están llenas dice el nivel. */
function LevelMeter({ nivel }: { nivel: NivelIdioma }) {
  const filled = NIVELES_IDIOMA.indexOf(nivel) + 1;
  return (
    <View style={styles.meter} aria-hidden>
      {NIVELES_IDIOMA.map((key, index) => (
        <View key={key} style={[styles.meterBar, index < filled && styles.meterBarOn]} />
      ))}
    </View>
  );
}

/** `Español  ▮▮▮▮  nativo` · al abrir: idioma + nivel. */
export function IdiomasEditor(props: EditorProps<Idioma>) {
  return (
    <InlineList<Idioma>
      {...props}
      max={LIMITES_PERFIL.idiomas}
      addLabel="agregar idioma"
      create={() => ({ idioma: '', nivel: 'basico' })}
      validate={validarIdioma}
      renderRow={(idioma) => (
        <View style={styles.inline}>
          <Text style={[styles.value, styles.grow, !idioma.idioma && styles.empty]}>{idioma.idioma || 'sin nombre'}</Text>
          <LevelMeter nivel={idioma.nivel} />
          <Text style={styles.level}>{NIVEL_LABEL[idioma.nivel]}</Text>
        </View>
      )}
      renderEditor={(idioma, update, errors) => (
        <>
          <FieldLabel active>idioma · editando</FieldLabel>
          <UnderlineInput
            value={idioma.idioma}
            onChangeText={(value) => update({ ...idioma, idioma: value })}
            maxLength={LIMITES_PERFIL.nombreIdioma}
            accessibilityLabel="Idioma"
            placeholder="ej. Inglés"
            autoFocus
            invalid={Boolean(errors.idioma)}
          />
          <FieldError message={errors.idioma} />
          <OptionPicker
            label="nivel"
            accessibilityLabel="Nivel"
            options={NIVEL_OPTIONS}
            value={idioma.nivel}
            onChange={(nivel) => update({ ...idioma, nivel })}
            error={errors.nivel}
          />
        </>
      )}
    />
  );
}

/** `Aprendiendo / Desarrollo móvil   profesional` · al abrir: título, valor y tipo. */
export function DatosCuriososEditor(props: EditorProps<DatoCurioso>) {
  return (
    <InlineList<DatoCurioso>
      {...props}
      max={LIMITES_PERFIL.datosCuriosos}
      addLabel="agregar dato"
      create={() => ({ titulo: '', valor: '', tipo: 'personal' })}
      validate={validarDatoCurioso}
      renderRow={(dato) => (
        <View style={styles.inline}>
          <View style={[styles.grow, styles.stack]}>
            <Text style={styles.small}>{dato.titulo || 'sin título'}</Text>
            <Text style={[styles.value, !dato.valor && styles.empty]}>{dato.valor || 'sin valor'}</Text>
          </View>
          <Text style={[styles.tag, dato.tipo === 'profesional' && styles.tagAccent]}>{dato.tipo}</Text>
        </View>
      )}
      renderEditor={(dato, update, errors) => (
        <>
          <FieldLabel active>titulo · editando</FieldLabel>
          <UnderlineInput
            value={dato.titulo}
            onChangeText={(titulo) => update({ ...dato, titulo })}
            maxLength={LIMITES_PERFIL.tituloDato}
            accessibilityLabel="Título del dato"
            placeholder="ej. Mate por día"
            autoFocus
            invalid={Boolean(errors.titulo)}
          />
          <FieldError message={errors.titulo} />
          <FieldLabel>valor</FieldLabel>
          <UnderlineInput
            value={dato.valor}
            onChangeText={(valor) => update({ ...dato, valor })}
            maxLength={LIMITES_PERFIL.valorDato}
            accessibilityLabel="Valor del dato"
            placeholder="ej. 1 termo (~1 litro)"
            invalid={Boolean(errors.valor)}
          />
          <FieldError message={errors.valor} />
          <OptionPicker
            label="tipo"
            accessibilityLabel="Tipo de dato"
            options={DATO_OPTIONS}
            value={dato.tipo}
            onChange={(tipo) => update({ ...dato, tipo })}
            error={errors.tipo}
          />
        </>
      )}
    />
  );
}

/** Una fila por categoría con sus chips; tocar un chip lo abre para editarlo. */
export function HabilidadesEditor({ items, onChange, serverErrors, error }: EditorProps<Habilidad>) {
  const list = useInlineList<Habilidad>({
    items,
    onChange,
    create: () => ({ nombre: '', categoria: 'front' }),
    validate: validarHabilidad,
  });
  const editing = list.editingIndex === null ? undefined : items[list.editingIndex];

  const groups = CATEGORIAS_HABILIDAD.map((categoria) => ({
    categoria,
    entries: items.flatMap((habilidad, index) => (habilidad.categoria === categoria ? [{ habilidad, index }] : [])),
  })).filter((group) => group.entries.length > 0);

  const firstError = items
    .map((habilidad, index) => {
      const message = Object.values(serverErrors(index))[0];
      return message ? `${habilidad.nombre || `habilidad ${index + 1}`}: ${message}` : undefined;
    })
    .find((message) => message !== undefined);

  return (
    <View style={styles.list}>
      {groups.map(({ categoria, entries }) => (
        <View key={categoria} style={styles.group}>
          <Text style={styles.groupLabel}>{CATEGORIA_LABEL[categoria]}</Text>
          <View style={styles.chips}>
            {entries.map(({ habilidad, index }) => {
              const active = list.editingIndex === index;
              const failed = Object.keys(serverErrors(index)).length > 0;
              return (
                <Pressable
                  key={index}
                  onPress={() => list.open(index)}
                  accessibilityRole="button"
                  accessibilityHint="Toca para editar"
                  style={({ pressed }) => [
                    styles.chip,
                    active && styles.chipActive,
                    failed && styles.chipError,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{habilidad.nombre || 'nueva'}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {editing && list.editingIndex !== null ? (
        <ItemEditPanel onRemove={list.remove} onCancel={list.cancel} onDone={list.done}>
          <FieldLabel active>habilidad · editando</FieldLabel>
          <UnderlineInput
            value={editing.nombre}
            onChangeText={(nombre) => list.update({ ...editing, nombre })}
            maxLength={LIMITES_PERFIL.nombreHabilidad}
            accessibilityLabel="Nombre de la habilidad"
            placeholder="ej. Docker"
            autoFocus
            invalid={Boolean(list.localErrors.nombre ?? serverErrors(list.editingIndex).nombre)}
          />
          <FieldError message={list.localErrors.nombre ?? serverErrors(list.editingIndex).nombre} />
          <OptionPicker
            label="categoría"
            accessibilityLabel="Categoría"
            options={CATEGORIA_OPTIONS}
            value={editing.categoria}
            onChange={(categoria) => list.update({ ...editing, categoria })}
            error={serverErrors(list.editingIndex).categoria}
          />
        </ItemEditPanel>
      ) : (
        <FieldError message={firstError} />
      )}

      {items.length < LIMITES_PERFIL.habilidades ? <AddAction label="agregar habilidad" onPress={list.add} /> : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 4,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  grow: {
    flex: 1,
  },
  stack: {
    gap: 2,
  },
  redTipo: {
    width: 72,
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfText,
  },
  soft: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.perfTextSoft,
  },
  value: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.perfText,
  },
  small: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.perfTextMuted,
  },
  empty: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.perfTextMuted,
  },
  level: {
    width: 76,
    textAlign: 'right',
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfTextSoft,
  },
  meter: {
    flexDirection: 'row',
    gap: 3,
  },
  meterBar: {
    width: 14,
    height: 6,
    backgroundColor: colors.perfRule,
  },
  meterBarOn: {
    backgroundColor: colors.perfAccent,
  },
  tag: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.perfTextMuted,
  },
  tagAccent: {
    color: colors.perfAccent,
  },
  group: {
    minHeight: 44,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.perfRule,
  },
  groupLabel: {
    width: 104,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.perfTextMuted,
  },
  chips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    minHeight: 30,
    paddingHorizontal: 8,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.perfRule,
  },
  chipActive: {
    borderColor: colors.perfAccent,
  },
  chipError: {
    borderColor: colors.perfDanger,
  },
  pressed: {
    opacity: 0.6,
  },
  chipLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.perfText,
  },
  chipLabelActive: {
    color: colors.perfAccent,
  },
});
