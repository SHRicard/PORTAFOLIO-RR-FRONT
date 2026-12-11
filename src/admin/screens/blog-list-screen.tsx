import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { EntryRow } from '@/admin/components/blog/entry-row';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { useListEntradasQuery, type EstadoEntrada } from '@/features/blog/blogApi';

type Filter = 'todas' | EstadoEntrada;

const FILTERS: readonly { key: Filter; label: string }[] = [
  { key: 'todas', label: 'todas' },
  { key: 'publicado', label: 'publicadas' },
  { key: 'borrador', label: 'borradores' },
];

export function BlogListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('todas');
  const [refreshing, setRefreshing] = useState(false);

  const { data, error, isLoading, isError, refetch } = useListEntradasQuery();

  const all = data ?? [];
  const items = filter === 'todas' ? all : all.filter((entrada) => entrada.estado === filter);
  const count = (key: Filter) => (key === 'todas' ? all.length : all.filter((entrada) => entrada.estado === key).length);

  const open = (id: string) => router.push({ pathname: '/admin/blog/[id]', params: { id } });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderEmpty = () => {
    if (isLoading) return <Text style={styles.status}>{'> cargando entradas…'}</Text>;
    if (isError) {
      return (
        <View style={styles.statusBlock}>
          <Text style={[styles.status, styles.danger]}>{`✗ ${getApiErrorMessage(error)}`}</Text>
          <Text style={styles.status}>deslizá hacia abajo para reintentar</Text>
        </View>
      );
    }
    return <Text style={styles.status}>{filter === 'todas' ? '> todavía no hay entradas' : '> nada con este estado'}</Text>;
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
      <View style={styles.header}>
        <View style={styles.promptRow}>
          <Text style={styles.prompt}>
            <Text style={styles.path}>~/rr-dev/blog</Text>
            <Text style={styles.symbol}> $ </Text>
            ls
          </Text>
          <BlinkingCursor />
        </View>
        <View style={styles.filters} role="radiogroup" accessibilityLabel="Filtrar por estado">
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
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.blogAccent]}
            tintColor={colors.blogAccent}
            progressBackgroundColor={colors.blogBar}
          />
        }>
        {items.length === 0
          ? renderEmpty()
          : items.map((entrada) => <EntryRow key={entrada.id} entrada={entrada} onPress={() => open(entrada.id)} />)}
      </ScrollView>

      <View style={styles.bottom}>
        <Pressable
          onPress={() => router.push('/admin/blog/nueva')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}>
          <Text style={styles.newLabel}>+ nueva entrada</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.blogBackground,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 14,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.blogRule,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prompt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.blogText,
  },
  path: {
    color: colors.blogAccent,
  },
  symbol: {
    color: colors.blogTextMuted,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  filter: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogTextMuted,
  },
  filterActive: {
    color: colors.blogAccent,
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
    color: colors.blogTextMuted,
  },
  danger: {
    color: colors.blogDanger,
  },
  bottom: {
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: colors.blogRule,
  },
  newButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blogAccentBorder,
  },
  pressed: {
    opacity: 0.6,
  },
  newLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogAccent,
  },
});
