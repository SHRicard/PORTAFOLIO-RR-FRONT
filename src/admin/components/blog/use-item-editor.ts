import { useState } from 'react';

type Options<T> = {
  items: readonly T[];
  onChange: (items: T[]) => void;
  create: () => T;
  /** Errores del ítem por campo; vacío = está bien. */
  validate: (item: T) => Record<string, string>;
};

/**
 * Abre un ítem de una lista para editarlo ahí mismo (imágenes, documentos).
 * Lo que se escribe va directo a la lista; `cancelar` vuelve a como estaba
 * y, si el ítem era nuevo, lo saca.
 */
export function useItemEditor<T>({ items, onChange, create, validate }: Options<T>) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  // null = el ítem abierto es nuevo (cancelar lo saca).
  const [snapshot, setSnapshot] = useState<T | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const close = () => {
    setEditingIndex(null);
    setSnapshot(null);
    setLocalErrors({});
  };

  const open = (index: number) => {
    const item = items[index];
    if (item === undefined) return;
    setEditingIndex(index);
    setSnapshot(item);
    setLocalErrors({});
  };

  const add = () => {
    onChange([...items, create()]);
    setEditingIndex(items.length);
    setSnapshot(null);
    setLocalErrors({});
  };

  const update = (patch: Partial<T>) => {
    if (editingIndex === null) return;
    onChange(items.map((item, index) => (index === editingIndex ? { ...item, ...patch } : item)));
    setLocalErrors({});
  };

  const remove = () => {
    if (editingIndex === null) return;
    onChange(items.filter((_, index) => index !== editingIndex));
    close();
  };

  const cancel = () => {
    if (editingIndex === null) return;
    if (snapshot === null) {
      onChange(items.filter((_, index) => index !== editingIndex));
    } else {
      onChange(items.map((item, index) => (index === editingIndex ? snapshot : item)));
    }
    close();
  };

  /** Cierra solo si el ítem está bien; si no, muestra sus errores. */
  const done = () => {
    if (editingIndex === null) return;
    const item = items[editingIndex];
    const found = item === undefined ? {} : validate(item);
    if (Object.keys(found).length > 0) {
      setLocalErrors(found);
      return;
    }
    close();
  };

  return { editingIndex, localErrors, open, add, update, remove, cancel, done };
}
