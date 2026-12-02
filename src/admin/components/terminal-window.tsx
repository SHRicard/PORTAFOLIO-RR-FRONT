import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

type Props = {
  /** Muestra la barra de título `rr-dev — admin · zsh`. */
  withTitleBar?: boolean;
  children: ReactNode;
};

export function TerminalWindow({ withTitleBar = true, children }: Props) {
  return (
    <View style={styles.window}>
      {withTitleBar ? (
        <View style={styles.titleBar}>
          <Text style={styles.title}>rr-dev — admin</Text>
          <Text style={styles.title}>zsh</Text>
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  titleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  body: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 10,
  },
});
