import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

import { TEMPLATE_POR_DEFECTO } from '@/themes/catalogo';

// Celular = panel admin. Web = vista pública con el template por defecto (todavía no hay endpoint público de perfil.vista).
export default function Index() {
  if (Platform.OS !== 'web') return <Redirect href="/admin" />;
  const { Pagina } = TEMPLATE_POR_DEFECTO;
  return <Pagina />;
}
