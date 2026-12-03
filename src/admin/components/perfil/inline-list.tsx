import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AddAction, FieldError, FieldLabel, TextAction } from '@/admin/components/perfil/field-parts';
import { colors } from '@/admin/theme/colors';

/** Errores de un elemento, por campo (ej. { url: "URL inválida…" }). */
export type ItemErrors = Record<string, string>;

type Editing<T> = {
  index: number;
  /** null = el elemento es nuevo: `cancelar` lo saca. */
  snapshot: T | null;
  errors: ItemErrors;
};

type ListOptions<T> = {
  items: readonly T[];
  onChange: (items: T[]) => void;
  create: () => T;
  validate: (item: T) => ItemErrors;
};

/**
 * Edición de un elemento a la vez, escribiendo directo en la lista.
 * `cancelar` vuelve a como estaba al abrir; `listo` valida y cierra.
 */
export function useInlineList<T>({ items, onChange, create, validate }: ListOptions<T>) {
  const [editing, setEditing] = useState<Editing<T> | null>(null);

  const open = (index: number) => {
    const item = items[index];
    if (item !== undefined) setEditing({ index, snapshot: item, errors: {} });
  };

  const add = () => {
    onChange([...items, create()]);
    setEditing({ index: items.length, snapshot: null, errors: {} });
  };

  const update = (item: T) => {
    if (!editing) return;
    onChange(items.map((current, index) => (index === editing.index ? item : current)));
    setEditing({ ...editing, errors: {} });
  };

  const cancel = () => {
    if (!editing) return;
    const { index, snapshot } = editing;
    onChange(
      snapshot === null
        ? items.filter((_, i) => i !== index)
        : items.map((current, i) => (i === index ? snapshot : current)),
    );
    setEditing(null);
  };

  const remove = () => {
    if (!editing) return;
    onChange(items.filter((_, i) => i !== editing.index));
    setEditing(null);
  };

  const done = () => {
    if (!editing) return;
    const item = items[editing.index];
    const errors = item === undefined ? {} : validate(item);
    if (Object.keys(errors).length > 0) setEditing({ ...editing, errors });
    else setEditing(null);
  };

  return {
    editingIndex: editing?.index ?? null,
    localErrors: editing?.errors ?? {},
    open,
    add,
    update,
    cancel,
    remove,
    done,
  };
}

type PanelProps = {
  children: ReactNode;
  onRemove: () => void;
  onCancel: () => void;
  onDone: () => void;
};

/** El elemento abierto: sus campos + `quitar` · `cancelar` · `listo`. */
export function ItemEditPanel({ children, onRemove, onCancel, onDone }: PanelProps) {
  return (
    <View style={styles.panel}>
      {children}
      <View style={styles.actions}>
        <TextAction label="quitar" tone="danger" onPress={onRemove} />
        <View style={styles.spacer} />
        <TextAction label="cancelar" onPress={onCancel} />
        <TextAction label="listo" tone="accent" outlined onPress={onDone} />
      </View>
    </View>
  );
}

type Props<T> = ListOptions<T> & {
  /** Etiqueta con el contador (redes). Sin etiqueta, el contador va en el título de la sección. */
  label?: string;
  max: number;
  addLabel: string;
  /** Errores del back del elemento `index`, por campo. */
  serverErrors: (index: number) => ItemErrors;
  /** Error de la lista entera (ej. "Máximo 20 redes"). */
  error?: string;
  /** Cómo se ve la fila cerrada. */
  renderRow: (item: T) => ReactNode;
  /** Los campos del elemento abierto. */
  renderEditor: (item: T, update: (item: T) => void, errors: ItemErrors) => ReactNode;
};

/** Lista de filas: tocar una la abre para editarla ahí mismo. */
export function InlineList<T>({
  label,
  max,
  addLabel,
  serverErrors,
  error,
  renderRow,
  renderEditor,
  ...options
}: Props<T>) {
  const list = useInlineList(options);
  const { items } = options;

  return (
    <View style={styles.list}>
      {label ? <FieldLabel aside={`${items.length}/${max}`}>{label}</FieldLabel> : null}
      {items.map((item, index) => {
        const errors = serverErrors(index);
        if (list.editingIndex === index) {
          return (
            <ItemEditPanel key={index} onRemove={list.remove} onCancel={list.cancel} onDone={list.done}>
              {renderEditor(item, list.update, { ...errors, ...list.localErrors })}
            </ItemEditPanel>
          );
        }
        const firstError = Object.values(errors)[0];
        return (
          <Pressable
            key={index}
            onPress={() => list.open(index)}
            accessibilityRole="button"
            accessibilityHint="Toca para editar"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            {renderRow(item)}
            <FieldError message={firstError} />
          </Pressable>
        );
      })}
      {items.length < max ? <AddAction label={addLabel} onPress={list.add} /> : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 4,
  },
  row: {
    minHeight: 48,
    paddingVertical: 8,
    justifyContent: 'center',
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.perfRule,
  },
  pressed: {
    opacity: 0.6,
  },
  panel: {
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.perfRule,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  spacer: {
    flex: 1,
  },
});
