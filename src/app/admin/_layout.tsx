import { useFonts } from 'expo-font';
import { Redirect, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/admin/theme/colors';
import { fontSources } from '@/admin/theme/fonts';
import { useAppLock } from '@/features/auth/use-app-lock';
import { useSessionBootstrap } from '@/features/auth/use-session-bootstrap';
import { useAppSelector } from '@/store/hooks';

// El panel admin es solo para el celular.
export default function AdminLayout() {
  if (Platform.OS === 'web') return <Redirect href="/" />;
  return <AdminStack />;
}

function AdminStack() {
  const status = useAppSelector((state) => state.auth.status);
  const [fontsLoaded] = useFonts(fontSources);
  useSessionBootstrap();
  useAppLock();

  if (!fontsLoaded || status === 'checking') return null;

  // GestureHandlerRootView: lo necesitan los gestos de gesture-handler (arrastrar en Proyectos).
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: styles.content }}>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'enrolling' || status === 'locked'}>
          <Stack.Screen name="unlock" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'unlocked'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="logs" />
          <Stack.Screen name="perfil" />
          <Stack.Screen name="preferencias" />
          <Stack.Screen name="experiencia/index" />
          <Stack.Screen name="experiencia/nueva" />
          <Stack.Screen name="experiencia/[id]" />
          <Stack.Screen name="proyectos/nuevo" />
          <Stack.Screen name="proyectos/[id]" />
          <Stack.Screen name="blog/nueva" />
          <Stack.Screen name="blog/[id]" />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    backgroundColor: colors.background,
  },
});
