import { useLocalSearchParams } from 'expo-router';

import { ProyectoFormScreen } from '@/admin/screens/proyecto-form-screen';

export default function ProyectoEditar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProyectoFormScreen id={id} />;
}
