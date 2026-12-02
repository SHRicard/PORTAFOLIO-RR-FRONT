import { Tabs } from 'expo-router/js-tabs';
import { Ellipsis, FolderCode, House, PenLine } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { TerminalTabBar, tabIcon } from '@/admin/components/terminal-tab-bar';
import { colors } from '@/admin/theme/colors';

export default function AdminTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TerminalTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: styles.scene }}>
      <Tabs.Screen name="index" options={{ title: 'inicio', tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen name="proyectos" options={{ title: 'proyectos', tabBarIcon: tabIcon(FolderCode) }} />
      <Tabs.Screen name="blog" options={{ title: 'blog', tabBarIcon: tabIcon(PenLine) }} />
      <Tabs.Screen name="mas" options={{ title: 'más', tabBarIcon: tabIcon(Ellipsis) }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: colors.background,
  },
});
