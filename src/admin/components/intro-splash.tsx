import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { LogoHorizontal } from '@/admin/components/logo-horizontal';
import { colors } from '@/admin/theme/colors';

const VISIBLE_MS = 1500;
const FADE_IN_MS = 450;
const FADE_OUT_MS = 300;
const INITIAL_SCALE = 0.92;
const LOGO_WIDTH_RATIO = 0.8;
const LOGO_MAX_WIDTH = 480;

type Props = {
  onFinish: () => void;
};

export function IntroSplash({ onFinish }: Props) {
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width * LOGO_WIDTH_RATIO, LOGO_MAX_WIDTH);

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(INITIAL_SCALE);
  const overlayOpacity = useSharedValue(1);

  useEffect(() => {
    const easing = Easing.out(Easing.cubic);
    logoOpacity.set(withTiming(1, { duration: FADE_IN_MS, easing }));
    logoScale.set(withTiming(1, { duration: FADE_IN_MS, easing }));
    overlayOpacity.set(
      withDelay(VISIBLE_MS - FADE_OUT_MS, withTiming(0, { duration: FADE_OUT_MS })),
    );

    const timer = setTimeout(onFinish, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, overlayOpacity, onFinish]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.get(),
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.get(),
    transform: [{ scale: logoScale.get() }],
  }));

  return (
    <Animated.View style={[styles.overlay, overlayStyle]}>
      <Animated.View style={logoStyle}>
        <LogoHorizontal width={logoWidth} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
