import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { colors } from '@/themes/mi-universo/colors';
import { Navegacion } from '@/themes/mi-universo/components/navegacion';
import { fontSources } from '@/themes/mi-universo/fonts';

export function Pagina({ children }: { children?: ReactNode }) {
  const [fontsLoaded] = useFonts(fontSources);

  return (
    <View style={styles.pagina}>
      <ScrollView contentContainerStyle={styles.contenido}>{children}</ScrollView>
      {fontsLoaded && <Navegacion />}
    </View>
  );
}

const styles = StyleSheet.create({
  pagina: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    flexGrow: 1,
  },
});
