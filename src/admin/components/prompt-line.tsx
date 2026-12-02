import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const CHAR_MS = 55;

type Props = {
  command: string;
  /** Escribe el comando letra por letra. */
  typed?: boolean;
  startDelayMs?: number;
  onTyped?: () => void;
};

/** `~/rr-dev $ <comando>` */
export function PromptLine({ command, typed = false, startDelayMs = 0, onTyped }: Props) {
  const [visible, setVisible] = useState(typed ? 0 : command.length);

  useEffect(() => {
    if (!typed) return;

    let count = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        count += 1;
        setVisible(count);
        if (count >= command.length) {
          clearInterval(interval);
          onTyped?.();
        }
      }, CHAR_MS);
    }, startDelayMs);

    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [typed, command, startDelayMs, onTyped]);

  return (
    <Text style={styles.text}>
      <Text style={styles.path}>~/rr-dev</Text>
      <Text style={styles.symbol}> $ </Text>
      {command.slice(0, visible)}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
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
});
