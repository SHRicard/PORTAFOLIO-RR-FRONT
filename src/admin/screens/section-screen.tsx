import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/admin/components/screen-header';
import { colors } from '@/admin/theme/colors';

type Props = {
  section: string;
};

/** Pantalla de tab vacía: solo el prompt de la sección, hasta que la diseñemos. */
export function SectionScreen({ section }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
      <ScreenHeader section={section} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 28,
    backgroundColor: colors.background,
  },
});
