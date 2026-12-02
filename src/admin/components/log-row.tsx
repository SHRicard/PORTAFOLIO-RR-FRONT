import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatNumber, pad2 } from '@/admin/format';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { LogAuditoria } from '@/features/logs/logsApi';

type Props = {
  log: LogAuditoria;
};

type Tone = 'ok' | 'warn' | 'danger';

/** 2xx/3xx azul · 4xx ámbar · 5xx rojo */
const toneOf = (estado: number): Tone => (estado >= 500 ? 'danger' : estado >= 400 ? 'warn' : 'ok');

function formatTime(iso: string): string {
  const date = new Date(iso);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** Datos extra que se ven al tocar el log. Solo los que vinieron. */
function detailLines(log: LogAuditoria): [string, string][] {
  const lines: [string, string][] = [];
  if (log.ip) lines.push(['ip', log.ip]);
  if (log.userAgent) lines.push(['navegador', log.userAgent]);
  if (log.camposEnviados?.length) lines.push(['campos', log.camposEnviados.join(', ')]);
  for (const [key, value] of Object.entries(log.detalles ?? {})) lines.push([key, value]);
  if (log.usuario) lines.push(['usuario', log.usuario]);
  return lines;
}

/** Un punto de la línea de tiempo: acción, hora, estado, ruta y duración. Al tocarlo muestra el detalle. */
export function LogRow({ log }: Props) {
  const [expanded, setExpanded] = useState(false);
  const tone = toneOf(log.estado);
  const route = `${log.metodo} ${log.ruta}`;
  // Si la ruta no tiene nombre, la acción ya es "MÉTODO /ruta": no se repite.
  const meta = `${log.accion === route ? 'ruta sin nombre' : route} · ${formatNumber(log.duracionMs)} ms`;
  const lines = expanded ? detailLines(log) : [];

  return (
    <Pressable
      onPress={() => setExpanded((value) => !value)}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rail}>
        <View style={[styles.dot, dotStyles[tone]]} />
        <View style={styles.line} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={expanded ? undefined : 1}>
            {log.accion}
          </Text>
          <Text style={styles.time}>{formatTime(log.createdAt)}</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={[styles.pill, pillStyles[tone]]}>
            <Text style={[styles.pillText, pillTextStyles[tone]]}>{log.estado}</Text>
          </View>
          <Text style={styles.meta} numberOfLines={expanded ? undefined : 1}>
            {meta}
          </Text>
        </View>

        {expanded ? (
          <View style={styles.card}>
            {lines.length === 0 ? <Text style={styles.detailLabel}>sin más datos</Text> : null}
            {lines.map(([label, value]) => (
              <View key={label} style={styles.detailLine}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const dotStyles = StyleSheet.create({
  ok: { backgroundColor: colors.logsOk },
  warn: { backgroundColor: colors.logsWarn },
  danger: { backgroundColor: colors.logsDanger },
});

const pillStyles = StyleSheet.create({
  ok: { borderColor: colors.logsOkBorder },
  warn: { borderColor: colors.logsWarnBorder },
  danger: { borderColor: colors.logsDangerBorder },
});

const pillTextStyles = StyleSheet.create({
  ok: { color: colors.logsOk },
  warn: { color: colors.logsWarn },
  danger: { color: colors.logsDanger },
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  rail: {
    width: 16,
    alignItems: 'center',
  },
  dot: {
    width: 9,
    height: 9,
    marginTop: 7,
    borderRadius: 4.5,
  },
  line: {
    flex: 1,
    width: 1,
    marginTop: 4,
    backgroundColor: colors.logsLine,
  },
  body: {
    flex: 1,
    paddingBottom: 16,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 22,
    color: colors.logsText,
  },
  time: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.logsTextMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 6,
    borderWidth: 1,
    borderRadius: 4,
  },
  pillText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
  },
  meta: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.logsTextMuted,
  },
  card: {
    marginTop: 8,
    padding: 12,
    gap: 6,
    backgroundColor: colors.logsSurface,
    borderWidth: 1,
    borderColor: colors.logsLine,
    borderRadius: 10,
  },
  detailLine: {
    flexDirection: 'row',
    gap: 8,
  },
  detailLabel: {
    width: 80,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.logsTextMuted,
  },
  detailValue: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.logsText,
  },
});
