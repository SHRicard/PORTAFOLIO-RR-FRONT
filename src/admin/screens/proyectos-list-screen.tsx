import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RefreshControl, ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { DraggableList } from '@/admin/components/proyectos/draggable-list';
import { DragHandle, PROJECT_ROW_HEIGHT, ProjectRow } from '@/admin/components/proyectos/project-row';
import { TerminalButton } from '@/admin/components/proyectos/terminal-button';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import {
  useListProyectosQuery,
  useReorderProyectosMutation,
  type EstadoProyecto,
} from '@/features/proyectos/proyectosApi';

type Filter = 'todos' | EstadoProyecto;

const FILTERS: readonly { key: Filter; label: string }[] = [
  { key: 'todos', label: 'todos' },
  { key: 'publicado', label: 'publicados' },
  { key: 'borrador', label: 'borradores' },
  { key: 'privado', label: 'privados' },
];

export function ProyectosListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('todos');
  const [refreshing, setRefreshing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [reorderError, setReorderError] = useState('');

  const { data, error, isLoading, isError, refetch } = useListProyectosQuery();
  const [reorderProyectos] = useReorderProyectosMutation();

  const all = data ?? [];
  const items = filter === 'todos' ? all : all.filter((proyecto) => proyecto.estado === filter);
  const count = (key: Filter) => (key === 'todos' ? all.length : all.filter((proyecto) => proyecto.estado === key).length);
  // El número de cada fila es su lugar en el portafolio, aunque haya un filtro puesto.
  const globalIndex = new Map(all.map((proyecto, index) => [proyecto.id, index]));

  const open = (id: string) => router.push({ pathname: '/admin/proyectos/[id]', params: { id } });

  const handleReorder = async (ids: string[]) => {
    setReorderError('');
    try {
      await reorderProyectos(ids).unwrap();
    } catch (reorderFailure) {
      setReorderError(`no se pudo guardar el orden: ${getApiErrorMessage(reorderFailure)}`);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderEmpty = () => {
    if (isLoading) return <Text style={styles.status}>{'> cargando proyectos…'}</Text>;
    if (isError) {
      return (
        <View style={styles.statusBlock}>
          <Text style={[styles.status, styles.danger]}>{`✗ ${getApiErrorMessage(error)}`}</Text>
          <Text style={styles.status}>deslizá hacia abajo para reintentar</Text>
        </View>
      );
    }
    return <Text style={styles.status}>{filter === 'todos' ? '> todavía no hay proyectos' : '> nada con este estado'}</Text>;
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
      <View style={styles.header}>
        <View style={styles.promptRow}>
          <Text style={styles.prompt}>
            <Text style={styles.path}>~/rr-dev/proyectos</Text>
            <Text style={styles.symbol}> $ </Text>
            ls --orden
          </Text>
          <BlinkingCursor />
        </View>
        <View style={styles.filters} role="radiogroup">
          {FILTERS.map(({ key, label }) => {
            const active = key === filter;
            return (
              <Pressable
                key={key}
                onPress={() => setFilter(key)}
                role="radio"
                accessibilityState={{ selected: active }}
                hitSlop={6}>
                <Text style={[styles.filter, active && styles.filterActive]}>
                  {active ? `[${label} ${count(key)}]` : ` ${label} `}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        scrollEnabled={!dragging}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
            progressBackgroundColor={colors.surface}
          />
        }>
        {reorderError ? <Text style={[styles.status, styles.danger, styles.reorderError]}>{`✗ ${reorderError}`}</Text> : null}

        {items.length === 0 ? (
          renderEmpty()
        ) : filter === 'todos' ? (
          <DraggableList
            items={items}
            rowHeight={PROJECT_ROW_HEIGHT}
            onReorder={handleReorder}
            onDragActiveChange={setDragging}
            renderHandle={() => <DragHandle />}
            renderRow={(proyecto, index, handle) => (
              <ProjectRow proyecto={proyecto} index={index} handle={handle} onPress={() => open(proyecto.id)} />
            )}
          />
        ) : (
          items.map((proyecto) => (
            <ProjectRow
              key={proyecto.id}
              proyecto={proyecto}
              index={globalIndex.get(proyecto.id) ?? 0}
              handle={null}
              onPress={() => open(proyecto.id)}
            />
          ))
        )}

        {filter === 'todos' && items.length > 1 ? (
          <Text style={[styles.status, styles.hint]}>mantené ⠿ y arrastrá para ordenar el portafolio</Text>
        ) : null}
      </ScrollView>

      <View style={styles.bottom}>
        <TerminalButton variant="outline" label="nuevo proyecto" onPress={() => router.push('/admin/proyectos/nuevo')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 14,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prompt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.text,
  },
  path: {
    color: colors.accent,
  },
  symbol: {
    color: colors.textMuted,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  filter: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  filterActive: {
    color: colors.accent,
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  statusBlock: {
    gap: 4,
    paddingTop: 16,
  },
  status: {
    paddingTop: 16,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  reorderError: {
    paddingBottom: 4,
  },
  hint: {
    fontSize: 11,
  },
  danger: {
    color: colors.danger,
  },
  bottom: {
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
