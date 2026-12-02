import type { BottomTabBarProps, BottomTabNavigationOptions } from 'expo-router/js-tabs';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';

const ICON_SIZE = 20;

/** Ícono de lucide para `tabBarIcon`: azul si la tab está activa, gris si no. */
export function tabIcon(Icon: LucideIcon): NonNullable<BottomTabNavigationOptions['tabBarIcon']> {
  return function TabIcon({ focused }) {
    return <Icon size={ICON_SIZE} strokeWidth={1.75} color={focused ? colors.accent : colors.textMuted} />;
  };
}

export function TerminalTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} role="tablist">
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            role="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <View style={[styles.indicator, focused && styles.indicatorActive]} />
            {options.tabBarIcon?.({ focused, color: focused ? colors.accent : colors.textMuted, size: ICON_SIZE })}
            <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 8,
    gap: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  indicator: {
    position: 'absolute',
    top: -1,
    width: 24,
    height: 2,
  },
  indicatorActive: {
    backgroundColor: colors.accent,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.accent,
  },
});
