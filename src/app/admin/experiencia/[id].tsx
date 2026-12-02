import { useLocalSearchParams } from 'expo-router';

import { ExperienciaFormScreen } from '@/admin/screens/experiencia-form-screen';

export default function ExperienciaEditar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExperienciaFormScreen id={id} />;
}
