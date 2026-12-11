import { useLocalSearchParams } from 'expo-router';

import { BlogFormScreen } from '@/admin/screens/blog-form-screen';

export default function BlogEditar() {
  const { id, nueva } = useLocalSearchParams<{ id: string; nueva?: string }>();
  return <BlogFormScreen id={id} justCreated={nueva === '1'} />;
}
