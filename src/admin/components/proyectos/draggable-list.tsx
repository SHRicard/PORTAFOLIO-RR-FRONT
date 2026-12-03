import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { colors } from '@/admin/theme/colors';

const SETTLE_MS = 160;

type Positions = Record<string, number>;

function indexMap(ids: readonly string[]): Positions {
  return Object.fromEntries(ids.map((id, index) => [id, index]));
}

/** Mueve `id` de `from` a `to` y corre a los del medio un lugar. */
function moveItem(positions: Positions, id: string, from: number, to: number): Positions {
  'worklet';
  const next: Positions = {};
  for (const key in positions) {
    const position = positions[key];
    if (key === id) next[key] = to;
    else if (from < to && position > from && position <= to) next[key] = position - 1;
    else if (from > to && position >= to && position < from) next[key] = position + 1;
    else next[key] = position;
  }
  return next;
}

type ListProps<T extends { id: string }> = {
  items: readonly T[];
  /** Todas las filas miden lo mismo: así se calcula dónde cae la que se arrastra. */
  rowHeight: number;
  /** `handle` es la manija `⠿` ya conectada al gesto: ponela donde vaya en la fila. */
  renderRow: (item: T, index: number, handle: ReactNode) => ReactNode;
  /** Se llama al soltar, solo si el orden cambió, con todos los ids en el orden nuevo. */
  onReorder: (ids: string[]) => void;
  /** Avisa cuando empieza y termina un arrastre (para frenar el scroll mientras tanto). */
  onDragActiveChange: (active: boolean) => void;
  renderHandle: () => ReactNode;
};

/** Lista que se ordena arrastrando la manija de cada fila. Sin librerías extra: gesture-handler + reanimated. */
export function DraggableList<T extends { id: string }>({
  items,
  rowHeight,
  renderRow,
  onReorder,
  onDragActiveChange,
  renderHandle,
}: ListProps<T>) {
  const order = items.map((item) => item.id).join(',');
  const positions = useSharedValue<Positions>(indexMap(order.split(',')));

  // Lista nueva (recarga o el orden ya guardado): cada fila vuelve a su lugar.
  useEffect(() => {
    positions.set(indexMap(order.split(',')));
  }, [order, positions]);

  const handleDragStart = () => onDragActiveChange(true);

  const handleDrop = () => {
    onDragActiveChange(false);
    const current = positions.get();
    const next = order.split(',').sort((a, b) => (current[a] ?? 0) - (current[b] ?? 0));
    if (next.join(',') !== order) onReorder(next);
  };

  return (
    <View style={{ height: items.length * rowHeight }}>
      {items.map((item, index) => (
        <DraggableRow
          key={item.id}
          id={item.id}
          index={index}
          count={items.length}
          rowHeight={rowHeight}
          positions={positions}
          onDragStart={handleDragStart}
          onDrop={handleDrop}
          handle={renderHandle()}>
          {(handle) => renderRow(item, index, handle)}
        </DraggableRow>
      ))}
    </View>
  );
}

type RowProps = {
  id: string;
  /** Lugar inicial de la fila (coincide con `positions` al montarse). */
  index: number;
  count: number;
  rowHeight: number;
  positions: SharedValue<Positions>;
  onDragStart: () => void;
  onDrop: () => void;
  handle: ReactNode;
  children: (handle: ReactNode) => ReactNode;
};

function DraggableRow({ id, index, count, rowHeight, positions, onDragStart, onDrop, handle, children }: RowProps) {
  const top = useSharedValue(index * rowHeight);
  const startTop = useSharedValue(0);
  const dragging = useSharedValue(false);

  // Cuando otra fila pasa por encima, esta se corre a su lugar nuevo.
  useAnimatedReaction(
    () => positions.get()[id] ?? 0,
    (current, previous) => {
      if (current !== previous && !dragging.get()) top.set(withTiming(current * rowHeight, { duration: SETTLE_MS }));
    },
  );

  const pan = usePanGesture({
    onActivate: () => {
      'worklet';
      dragging.set(true);
      startTop.set(top.get());
      scheduleOnRN(onDragStart);
    },
    onUpdate: (event) => {
      'worklet';
      const y = Math.min(Math.max(startTop.get() + event.translationY, 0), (count - 1) * rowHeight);
      top.set(y);
      const from = positions.get()[id];
      const to = Math.round(y / rowHeight);
      if (from !== undefined && to !== from) positions.set(moveItem(positions.get(), id, from, to));
    },
    onFinalize: () => {
      'worklet';
      if (!dragging.get()) return;
      dragging.set(false);
      top.set(withTiming((positions.get()[id] ?? 0) * rowHeight, { duration: SETTLE_MS }));
      scheduleOnRN(onDrop);
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: top.get() }],
    zIndex: dragging.get() ? 1 : 0,
    backgroundColor: dragging.get() ? colors.surface : colors.background,
  }));

  return (
    <Animated.View style={[styles.row, { height: rowHeight }, animatedStyle]}>
      {children(<GestureDetector gesture={pan}>{handle}</GestureDetector>)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
