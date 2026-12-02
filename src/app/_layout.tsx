import { Stack } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Provider } from 'react-redux';

import { IntroSplash } from '@/admin/components/intro-splash';
import { colors } from '@/admin/theme/colors';
import { store } from '@/store/store';

const isNative = Platform.OS !== 'web';

export default function RootLayout() {
  const [showIntro, setShowIntro] = useState(isNative);

  return (
    <Provider store={store}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: isNative ? styles.adminContent : undefined,
        }}
      />
      {showIntro && <IntroSplash onFinish={() => setShowIntro(false)} />}
    </Provider>
  );
}

const styles = StyleSheet.create({
  adminContent: {
    backgroundColor: colors.background,
  },
});
