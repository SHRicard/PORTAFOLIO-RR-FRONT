import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

// Celular = panel admin. Web = vista pública (vacía hasta que estén los templates).
export default function Index() {
  if (Platform.OS === 'web') return null;
  return <Redirect href="/admin" />;
}
