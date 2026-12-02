import { useRouter } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuRow } from '@/admin/components/menu-row';
import { ScreenHeader } from '@/admin/components/screen-header';
import { colors } from '@/admin/theme/colors';
import { signedOut } from '@/features/auth/authSlice';
import { clearSession } from '@/features/auth/secure-session';
import { useAppDispatch } from '@/store/hooks';

/** Secciones del back que no entran en la barra. Todavía sin pantalla. */
const SECTIONS = ['experiencia', 'perfil', 'estudios', 'archivos', 'logs'] as const;

export function MoreScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleSignOut = async () => {
    await clearSession().catch(() => undefined);
    dispatch(signedOut());
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
      <ScreenHeader section="mas" />

      <View style={styles.list}>
        {SECTIONS.map((section) => (
          <MenuRow
            key={section}
            label={section}
            onPress={section === 'logs' ? () => router.push('/admin/logs') : undefined}
          />
        ))}
      </View>

      <View style={styles.list}>
        <MenuRow label="cerrar sesión" icon={LogOut} onPress={handleSignOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 28,
    backgroundColor: colors.background,
  },
  list: {
    marginTop: 28,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
