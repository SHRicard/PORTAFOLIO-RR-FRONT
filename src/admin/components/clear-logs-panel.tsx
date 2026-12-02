import { FingerprintPattern } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { FingerprintScanner } from '@/admin/components/fingerprint-scanner';
import { formatNumber } from '@/admin/format';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { canUseFingerprint, readSession } from '@/features/auth/secure-session';
import { useClearLogsMutation } from '@/features/logs/logsApi';

type Phase = 'idle' | 'waiting' | 'failed' | 'deleting' | 'error' | 'done';

/** Pausa para leer "registro vacío" antes de cerrar el panel. */
const DONE_DELAY_MS = 1500;

type Props = {
  /** Cuántos logs hay guardados. Con 0, el botón queda deshabilitado. */
  total: number;
  bottomInset: number;
  /** Avisa cuando se abre o cierra la confirmación (para atenuar la lista). */
  onOpenChange: (open: boolean) => void;
  /**
   * Se llama al cerrar el panel después de vaciar. Para entonces el back ya guardó
   * `logs.vaciar` (lo guarda después de responder), así que recargar lo trae.
   */
  onCleared: () => void;
};

/** `$ rm -rf logs/*` fijo abajo. Al tocarlo pide la huella y vacía todos los logs. */
export function ClearLogsPanel({ total, bottomInset, onOpenChange, onCleared }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [clearLogs] = useClearLogsMutation();
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const open = phase !== 'idle';

  useEffect(() => {
    onOpenChange(open);
  }, [open, onOpenChange]);

  useEffect(
    () => () => {
      if (doneTimer.current) clearTimeout(doneTimer.current);
    },
    [],
  );

  const confirm = async () => {
    if (!canUseFingerprint()) {
      setMessage('este celular no tiene huella configurada');
      setPhase('error');
      return;
    }
    setPhase('waiting');

    // La huella libera el token guardado: si no se puede leer, no se borra nada.
    let token: string | null;
    try {
      token = await readSession('Confirmá con tu huella para borrar los logs');
    } catch {
      token = null;
    }
    if (!token) {
      setPhase('failed');
      return;
    }

    setPhase('deleting');
    try {
      await clearLogs().unwrap();
      setPhase('done');
      doneTimer.current = setTimeout(() => {
        setPhase('idle');
        onCleared();
      }, DONE_DELAY_MS);
    } catch (error) {
      setMessage(getApiErrorMessage(error));
      setPhase('error');
    }
  };

  if (!open) {
    const disabled = total === 0;
    return (
      <View style={[styles.bar, { paddingBottom: bottomInset + 16 }]}>
        <Pressable
          onPress={confirm}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Borrar todos los logs"
          style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.command}>
            <Text style={styles.muted}>$</Text> rm -rf logs/*
          </Text>
          <FingerprintPattern size={18} strokeWidth={1.75} color={colors.logsDanger} />
        </Pressable>
      </View>
    );
  }

  const busy = phase === 'waiting' || phase === 'deleting' || phase === 'done';

  return (
    <View style={[styles.panel, { paddingBottom: bottomInset + 20 }]}>
      <Text style={styles.line}>
        <Text style={styles.muted}>$</Text> <Text style={styles.danger}>rm -rf logs/*</Text>
      </Text>
      <Text style={styles.line}>
        <Text style={styles.danger}>!</Text> se van a borrar{' '}
        <Text style={[styles.danger, styles.strong]}>{`${formatNumber(total)} logs`}</Text>
      </Text>
      <Text style={styles.line}>
        <Text style={styles.danger}>!</Text>{' '}
        <Text style={styles.muted}>no se puede deshacer · los nuevos se siguen guardando</Text>
      </Text>

      {phase === 'waiting' ? (
        <View style={styles.statusRow}>
          <Text style={styles.line}>
            <Text style={styles.ok}>?</Text> apoyá el dedo en el sensor
          </Text>
          <BlinkingCursor />
        </View>
      ) : null}
      {phase === 'failed' ? (
        <Text style={styles.line}>
          <Text style={styles.danger}>✗</Text> no se pudo verificar · tocá la huella para reintentar
        </Text>
      ) : null}
      {phase === 'deleting' ? (
        <View style={styles.statusRow}>
          <Text style={styles.line}>
            <Text style={styles.muted}>{'>'}</Text> borrando…
          </Text>
          <BlinkingCursor />
        </View>
      ) : null}
      {phase === 'error' ? (
        <Text style={styles.line}>
          <Text style={styles.danger}>✗</Text> {message}
        </Text>
      ) : null}
      {phase === 'done' ? (
        <Text style={styles.line}>
          {/* Sin número: el back también borra las consultas propias que la lista no muestra. */}
          <Text style={styles.ok}>✓</Text> registro vacío
        </Text>
      ) : null}

      <View style={styles.scanner}>
        <FingerprintScanner
          size={112}
          color={colors.logsDanger}
          scanning={phase === 'waiting'}
          onPress={confirm}
          disabled={busy}
        />
      </View>

      <Pressable
        onPress={() => setPhase('idle')}
        disabled={phase === 'deleting' || phase === 'done'}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
        <Text style={styles.cancelLabel}>Cancelar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.logsLine,
    backgroundColor: colors.background,
  },
  button: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.logsDangerBorder,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.6,
  },
  command: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.logsDanger,
  },
  panel: {
    paddingTop: 18,
    paddingHorizontal: 20,
    gap: 6,
    backgroundColor: colors.logsSurface,
    borderTopWidth: 1,
    borderTopColor: colors.logsDangerBorder,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  line: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.logsText,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  muted: {
    color: colors.logsTextMuted,
  },
  danger: {
    color: colors.logsDanger,
  },
  ok: {
    color: colors.logsOk,
  },
  strong: {
    fontFamily: fonts.monoMedium,
  },
  scanner: {
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 18,
  },
  cancel: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.logsLine,
    borderRadius: 12,
  },
  cancelLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.logsText,
  },
});
