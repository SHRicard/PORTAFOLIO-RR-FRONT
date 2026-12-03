import { useCallback, useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const SLIDE_MS = 220;
/** Margen a la izquierda al correr el índice para que se vea la sección activa. */
const EDGE = 24;

export type IndexItem<K extends string> = {
  key: K;
  label: string;
  /** Marca ` !` en rojo: la sección tiene errores. */
  hasError?: boolean;
};

type Props<K extends string> = {
  items: readonly IndexItem<K>[];
  active: K;
  onSelect: (key: K) => void;
};

type Layout = { x: number; width: number };

/** Índice fijo de secciones: el subrayado azul se desliza hasta la que se está viendo. */
export function SectionIndex<K extends string>({ items, active, onSelect }: Props<K>) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const layouts = useRef<Partial<Record<K, Layout>>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  const moveTo = useCallback(
    (key: K, animated: boolean) => {
      const layout = layouts.current[key];
      if (!layout) return;
      x.set(animated ? withTiming(layout.x, { duration: SLIDE_MS }) : layout.x);
      width.set(animated ? withTiming(layout.width, { duration: SLIDE_MS }) : layout.width);
      scrollRef.current?.scrollTo({ x: Math.max(layout.x - EDGE, 0), animated });
    },
    [x, width],
  );

  useEffect(() => {
    moveTo(active, true);
  }, [active, moveTo]);

  const underline = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <View style={styles.bar}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        role="tablist">
        {items.map((item) => {
          const selected = item.key === active;
          return (
            <Pressable
              key={item.key}
              onLayout={(event) => {
                const { x: itemX, width: itemWidth } = event.nativeEvent.layout;
                layouts.current[item.key] = { x: itemX, width: itemWidth };
                if (selected) moveTo(item.key, false);
              }}
              onPress={() => onSelect(item.key)}
              role="tab"
              accessibilityState={{ selected }}
              style={styles.item}>
              <Text style={[styles.label, selected && styles.labelActive]}>
                {item.label}
                {item.hasError ? <Text style={styles.error}> !</Text> : null}
              </Text>
            </Pressable>
          );
        })}
        <Animated.View style={[styles.underline, underline]} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderBottomWidth: 1,
    borderBottomColor: colors.perfRule,
  },
  content: {
    paddingHorizontal: 24,
    gap: 20,
  },
  item: {
    height: 44,
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfTextMuted,
  },
  labelActive: {
    color: colors.perfText,
  },
  error: {
    color: colors.perfDanger,
  },
  underline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 2,
    backgroundColor: colors.perfAccent,
  },
});
