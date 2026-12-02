import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const version = Constants.expoConfig?.version ?? '';

export function TerminalFooter() {
  return (
    <View style={styles.row}>
      <Text style={styles.text}>branch: main</Text>
      <Text style={styles.text}>{version ? `v${version}` : ''}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
});
