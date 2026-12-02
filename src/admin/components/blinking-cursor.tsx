import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/admin/theme/colors';

const BLINK_MS = 500;

export function BlinkingCursor() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(
      withRepeat(
        withSequence(
          withDelay(BLINK_MS, withTiming(0, { duration: 0 })),
          withDelay(BLINK_MS, withTiming(1, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={[styles.cursor, style]} />;
}

const styles = StyleSheet.create({
  cursor: {
    width: 8,
    height: 15,
    marginLeft: 6,
    backgroundColor: colors.accent,
  },
});
