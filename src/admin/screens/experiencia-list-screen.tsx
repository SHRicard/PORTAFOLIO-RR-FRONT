import { useRouter } from 'expo-router';
import { ChevronLeft, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CredentialCard } from '@/admin/components/experiencia/credential-card';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { useListExperienciaQuery, type Experiencia } from '@/features/experiencia/experienciaApi';
import { actualesPrimero } from '@/features/experiencia/fechas';

type Filter = 'todos' | 'visibles' | 'ocultos';

const FILTERS: readonly { key: Filter; label: string }[] = [
  { key: 'todos', label: 'TODOS' },
  { key: 'visibles', label: 'VISIBLES' },
  { key: 'ocultos', label: 'OCULTOS' },
];

const MATCHES: Record<Filter, (item: Experiencia) => boolean> = {
  todos: () => true,
  visibles: (item) => item.publicado,
  ocultos: (item) => !item.publicado,
};

export function ExperienciaListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('todos');
  const [refreshing, setRefreshing] = useState(false);
  const { data, error, isLoading, isError, refetch } = useListExperienciaQuery();

  const all = actualesPrimero(data ?? []);
  const items = all.filter(MATCHES[filter]);
  const counts: Record<Filter, number> = {
    todos: all.length,
    visibles: all.filter(MATCHES.visibles).length,
    ocultos: all.filter(MATCHES.ocultos).length,
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderEmpty = () => {
    if (isLoading) return <Text style={styles.status}>CARGANDO…</Text>;
    if (isError) {
      return (
        <View style={styles.statusBlock}>
          <Text style={[styles.status, styles.danger]}>{getApiErrorMessage(error)}</Text>
          <Text style={styles.status}>deslizá hacia abajo para reintentar</Text>
        </View>
      );
    }
    return <Text style={styles.status}>{filter === 'todos' ? 'TODAVÍA NO CARGASTE TRABAJOS' : 'NADA POR ACÁ'}</Text>;
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ChevronLeft size={22} strokeWidth={1.75} color={colors.expText} />
        </Pressable>

        <View style={styles.titleRow}>
          <Text style={styles.title} role="heading">
            EXPERIENCIA
          </Text>
          <Text style={styles.counter}>{String(counts.todos).padStart(2, '0')}</Text>
        </View>

        <View style={styles.tabs} role="tablist">
          {FILTERS.map(({ key, label }) => {
            const active = key === filter;
            return (
              <Pressable
                key={key}
                onPress={() => setFilter(key)}
                role="tab"
                accessibilityState={{ selected: active }}
                style={[styles.tab, active && styles.tabActive]}>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{`${label} · ${counts[key]}`}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CredentialCard
            data={item}
            variant="list"
            onPress={() => router.push({ pathname: '/admin/experiencia/[id]', params: { id: item.id } })}
          />
        )}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.expAccent]}
            tintColor={colors.expAccent}
            progressBackgroundColor={colors.expCard}
          />
        }
      />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => router.push('/admin/experiencia/nueva')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Plus size={18} strokeWidth={2.5} color={colors.expBackground} />
          <Text style={styles.addLabel}>AGREGAR TRABAJO</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.expBackground,
  },
  header: {
    paddingHorizontal: 20,
    gap: 14,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: 0.5,
    color: colors.expText,
  },
  counter: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 34,
    lineHeight: 38,
    color: colors.expBorderStrong,
  },
  tabs: {
    flexDirection: 'row',
    gap: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.expBorder,
  },
  tab: {
    paddingBottom: 10,
    marginBottom: -1,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.expAccent,
  },
  tabLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 0.7,
    color: colors.expTextMuted,
  },
  tabLabelActive: {
    color: colors.expText,
  },
  list: {
    padding: 20,
  },
  separator: {
    height: 14,
  },
  statusBlock: {
    gap: 4,
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 0.7,
    color: colors.expTextMuted,
  },
  danger: {
    color: colors.expDanger,
  },
  bottom: {
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  add: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.expAccent,
    borderRadius: 6,
  },
  addLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    letterSpacing: 0.6,
    color: colors.expBackground,
  },
});
