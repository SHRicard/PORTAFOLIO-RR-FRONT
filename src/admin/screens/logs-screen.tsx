import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClearLogsPanel } from '@/admin/components/clear-logs-panel';
import { FilterChips } from '@/admin/components/filter-chips';
import { LogRow } from '@/admin/components/log-row';
import { formatNumber, pad2 } from '@/admin/format';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { useListLogsInfiniteQuery, type ListaLogs, type LogAuditoria } from '@/features/logs/logsApi';

type Filter = 'todos' | 'ok' | 'errores';

const EXITO: Record<Filter, boolean | undefined> = { todos: undefined, ok: true, errores: false };

type DaySection = {
  title: string;
  data: LogAuditoria[];
};

const dayKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

function dayLabel(date: Date, now: Date): string {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(date) === dayKey(now)) return 'Hoy';
  if (dayKey(date) === dayKey(yesterday)) return 'Ayer';
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Junta las páginas y agrupa por día.
 * Si entran logs nuevos mientras se baja, la página siguiente repite los últimos de la anterior:
 * se descartan por id.
 */
function toSections(pages: ListaLogs[] | undefined): DaySection[] {
  const now = new Date();
  const seen = new Set<string>();
  const sections: DaySection[] = [];

  for (const log of pages?.flatMap((page) => page.logs) ?? []) {
    if (seen.has(log.id)) continue;
    seen.add(log.id);

    const title = dayLabel(new Date(log.createdAt), now);
    const last = sections.at(-1);
    if (last?.title === title) last.data.push(log);
    else sections.push({ title, data: [log] });
  }
  return sections;
}

export function LogsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('todos');
  const [refreshing, setRefreshing] = useState(false);
  const [clearing, setClearing] = useState(false);

  const { data, error, isLoading, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useListLogsInfiniteQuery({ exito: EXITO[filter] });

  const sections = toSections(data?.pages);
  const firstPage = data?.pages[0];
  const resumen = firstPage?.resumen;

  const filters = [
    { key: 'todos', label: 'Todos', count: resumen && formatNumber(resumen.total) },
    { key: 'ok', label: 'OK', count: resumen && formatNumber(resumen.ok) },
    { key: 'errores', label: 'Errores', count: resumen && formatNumber(resumen.errores) },
  ] as const satisfies readonly { key: Filter; label: string; count: string | undefined }[];

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleEndReached = () => {
    if (hasNextPage && !isFetching) void fetchNextPage();
  };

  const renderEmpty = () => {
    if (isLoading) return <Text style={styles.status}>cargando logs…</Text>;
    if (isError) {
      return (
        <View style={styles.statusBlock}>
          <Text style={styles.status}>
            <Text style={styles.danger}>✗</Text> {getApiErrorMessage(error)}
          </Text>
          <Text style={styles.status}>deslizá hacia abajo para reintentar</Text>
        </View>
      );
    }
    return <Text style={styles.status}>sin logs</Text>;
  };

  const renderFooter = () => {
    if (isFetchingNextPage) return <Text style={styles.status}>cargando más…</Text>;
    if (isError && sections.length > 0) {
      return (
        <Text style={styles.status}>
          <Text style={styles.danger}>✗</Text> {getApiErrorMessage(error)}
        </Text>
      );
    }
    return null;
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.content, clearing && styles.dimmed]}>
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
              <ChevronLeft size={22} strokeWidth={1.75} color={colors.logsText} />
            </Pressable>
            <Text style={styles.title} role="heading">
              Logs
            </Text>
          </View>
          <Text style={styles.subtitle}>
            {resumen && firstPage
              ? `${formatNumber(resumen.total)} registros · retención ${firstPage.retencionDias} días`
              : ' '}
          </Text>
          <FilterChips options={filters} value={filter} onChange={setFilter} />
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(log) => log.id}
          renderItem={({ item }) => <LogRow log={item} />}
          renderSectionHeader={({ section }) => <Text style={styles.day}>{section.title}</Text>}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.logsOk]}
              tintColor={colors.logsOk}
              progressBackgroundColor={colors.logsSurface}
            />
          }
        />
      </View>

      <ClearLogsPanel
        total={resumen?.total ?? 0}
        bottomInset={insets.bottom}
        onOpenChange={setClearing}
        onCleared={() => void refetch()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  dimmed: {
    opacity: 0.3,
    pointerEvents: 'none',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 28,
    color: colors.logsText,
  },
  subtitle: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.logsTextMuted,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  day: {
    marginTop: 6,
    marginBottom: 12,
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.logsTextMuted,
  },
  statusBlock: {
    gap: 4,
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.logsTextMuted,
  },
  danger: {
    color: colors.logsDanger,
  },
});
