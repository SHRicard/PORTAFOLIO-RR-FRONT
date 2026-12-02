import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleButton } from '@/admin/components/google-button';
import { LogoHorizontal } from '@/admin/components/logo-horizontal';
import { PromptLine } from '@/admin/components/prompt-line';
import { TerminalFooter } from '@/admin/components/terminal-footer';
import { TerminalLine, type TerminalTone } from '@/admin/components/terminal-line';
import { TerminalWindow } from '@/admin/components/terminal-window';
import { colors } from '@/admin/theme/colors';
import { env } from '@/config/env';
import { getApiErrorMessage, useLoginWithGoogleMutation } from '@/features/auth/authApi';
import { googleVerified } from '@/features/auth/authSlice';
import { signInWithGoogle } from '@/features/auth/google-sign-in';
import { useAppDispatch } from '@/store/hooks';

type Line = {
  prefix: string;
  prefixTone: TerminalTone;
  tone: TerminalTone;
  text: string;
};

const INTRO: readonly Line[] = [
  { prefix: '>', prefixTone: 'muted', tone: 'muted', text: 'acceso restringido' },
  { prefix: '>', prefixTone: 'muted', tone: 'muted', text: 'factor 1/2 · cuenta de google' },
  { prefix: '?', prefixTone: 'accent', tone: 'text', text: 'elegí tu cuenta para continuar' },
];

const LINE_INTERVAL_MS = 400;

const info = (text: string): Line => ({ prefix: '>', prefixTone: 'muted', tone: 'muted', text });
const ok = (text: string): Line => ({ prefix: '✓', prefixTone: 'accent', tone: 'text', text });
const fail = (text: string): Line => ({ prefix: '✗', prefixTone: 'text', tone: 'text', text });

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const [loginWithGoogle] = useLoginWithGoogleMutation();

  const [typed, setTyped] = useState(false);
  const [introCount, setIntroCount] = useState(0);
  const [log, setLog] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);

  const handleTyped = useCallback(() => setTyped(true), []);

  // Después de escribir el comando, las líneas aparecen de a una.
  useEffect(() => {
    if (!typed || introCount >= INTRO.length) return;
    const timer = setTimeout(() => setIntroCount((count) => count + 1), LINE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [typed, introCount]);

  const handleGoogle = async () => {
    if (busy) return;
    if (!env.apiUrl) {
      setLog([fail('falta EXPO_PUBLIC_API_URL')]);
      return;
    }

    setBusy(true);
    setLog([info('abriendo cuentas de google…')]);

    const result = await signInWithGoogle();
    if (result.kind !== 'success') {
      setLog([fail(result.kind === 'cancelled' ? 'selección cancelada' : result.message)]);
      setBusy(false);
      return;
    }

    setLog([ok('cuenta elegida'), info('verificando con el servidor…')]);
    try {
      const token = await loginWithGoogle({ idToken: result.idToken }).unwrap();
      dispatch(googleVerified({ token }));
    } catch (error) {
      setLog([fail(getApiErrorMessage(error))]);
      setBusy(false);
    }
  };

  const lines = [...INTRO.slice(0, introCount), ...log];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}>
      <LogoHorizontal width={236} />

      <View style={styles.center}>
        <TerminalWindow>
          <PromptLine command="git checkout admin" typed startDelayMs={400} onTyped={handleTyped} />
          {lines.map((line, index) => (
            <TerminalLine
              key={`${index}-${line.text}`}
              prefix={line.prefix}
              prefixTone={line.prefixTone}
              tone={line.tone}
              cursor={index === lines.length - 1}>
              {line.text}
            </TerminalLine>
          ))}
        </TerminalWindow>
      </View>

      <View style={styles.bottom}>
        <GoogleButton onPress={handleGoogle} disabled={busy} />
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
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  bottom: {
    gap: 22,
  },
});
