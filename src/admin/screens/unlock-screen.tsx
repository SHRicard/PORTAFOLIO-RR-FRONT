import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FingerprintScanner } from '@/admin/components/fingerprint-scanner';
import { LogoHorizontal } from '@/admin/components/logo-horizontal';
import { PromptLine } from '@/admin/components/prompt-line';
import { TerminalFooter } from '@/admin/components/terminal-footer';
import { TerminalLine } from '@/admin/components/terminal-line';
import { TerminalWindow } from '@/admin/components/terminal-window';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { signedOut, unlocked } from '@/features/auth/authSlice';
import {
  canUseFingerprint,
  clearSession,
  isTokenExpired,
  readSession,
  storeSession,
} from '@/features/auth/secure-session';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type Phase = 'waiting' | 'failed' | 'unavailable' | 'granted';

/** Pausa para leer "acceso concedido" antes del corte al panel. */
const GRANT_DELAY_MS = 600;

const SENSOR_LABEL: Record<Phase, string> = {
  waiting: 'esperando sensor…',
  failed: 'tocá la huella para reintentar',
  unavailable: 'configurá una huella en Android',
  granted: 'ok',
};

export function UnlockScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);
  const pendingToken = useAppSelector((state) => state.auth.token);
  const mode = status === 'enrolling' ? 'enroll' : 'unlock';

  const [phase, setPhase] = useState<Phase>('waiting');
  const started = useRef(false);
  const grantTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const attempt = useCallback(async () => {
    if (!canUseFingerprint()) {
      setPhase('unavailable');
      return;
    }
    setPhase('waiting');

    try {
      let token: string | null;
      if (mode === 'enroll') {
        if (!pendingToken) {
          dispatch(signedOut());
          return;
        }
        // Guardar con huella ES el segundo factor: el sensor se abre acá.
        await storeSession(pendingToken);
        token = pendingToken;
      } else {
        token = await readSession();
        if (!token || isTokenExpired(token)) {
          await clearSession();
          dispatch(signedOut());
          return;
        }
      }

      setPhase('granted');
      const grantedToken = token;
      grantTimer.current = setTimeout(() => dispatch(unlocked({ token: grantedToken })), GRANT_DELAY_MS);
    } catch {
      setPhase('failed');
    }
  }, [mode, pendingToken, dispatch]);

  // El sensor se abre solo al entrar (una vez).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void attempt();
  }, [attempt]);

  useEffect(
    () => () => {
      if (grantTimer.current) clearTimeout(grantTimer.current);
    },
    [],
  );

  const handleExit = async () => {
    await clearSession().catch(() => undefined);
    dispatch(signedOut());
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}>
      <LogoHorizontal width={236} />

      <View style={styles.terminal}>
        <TerminalWindow withTitleBar={false}>
          <PromptLine command="git checkout admin" />
          <TerminalLine prefix="✓">
            {mode === 'enroll' ? 'factor 1/2 · google verificado' : 'factor 1/2 · sesión guardada'}
          </TerminalLine>
          <TerminalLine prefix=">" prefixTone="muted" tone="muted">
            factor 2/2 · huella digital
          </TerminalLine>
          {phase === 'waiting' ? (
            <TerminalLine prefix="?" cursor>
              apoyá el dedo en el sensor
            </TerminalLine>
          ) : null}
          {phase === 'failed' ? (
            <TerminalLine prefix="✗" prefixTone="text" cursor>
              no se pudo verificar
            </TerminalLine>
          ) : null}
          {phase === 'unavailable' ? (
            <TerminalLine prefix="✗" prefixTone="text" cursor>
              este celular no tiene huella configurada
            </TerminalLine>
          ) : null}
          {phase === 'granted' ? (
            <TerminalLine prefix="✓" cursor>
              acceso concedido
            </TerminalLine>
          ) : null}
        </TerminalWindow>
      </View>

      <View style={styles.sensor}>
        <FingerprintScanner
          scanning={phase === 'waiting'}
          onPress={attempt}
          disabled={phase === 'waiting' || phase === 'granted'}
        />
        <Text style={styles.sensorLabel}>{SENSOR_LABEL[phase]}</Text>
      </View>

      <View style={styles.bottom}>
        <Pressable
          onPress={handleExit}
          accessibilityRole="button"
          style={({ pressed }) => [styles.exitButton, pressed && styles.pressed]}>
          <Text style={styles.exitLabel}>cancelar y salir</Text>
        </Pressable>
        <TerminalFooter />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 28,
    backgroundColor: colors.background,
  },
  terminal: {
    marginTop: 40,
  },
  sensor: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  sensorLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  bottom: {
    gap: 22,
  },
  exitButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  exitLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.text,
  },
});
