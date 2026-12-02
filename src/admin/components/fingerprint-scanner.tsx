import { FingerprintPattern } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/admin/theme/colors';

const SIZE = 160;
const CORNER = 22;
const SCAN_FROM = 8;
const SCAN_TO = SIZE - 10;
const SCAN_MS = 1600;

type Props = {
  /** La línea de escaneo se mueve mientras se espera el sensor. */
  scanning: boolean;
  onPress: () => void;
  disabled?: boolean;
};

export function FingerprintScanner({ scanning, onPress, disabled = false }: Props) {
  const scanY = useSharedValue(SCAN_FROM);

  useEffect(() => {
    if (scanning) {
      scanY.set(
        withRepeat(withTiming(SCAN_TO, { duration: SCAN_MS, easing: Easing.inOut(Easing.ease) }), -1, true),
      );
    } else {
      cancelAnimation(scanY);
    }
  }, [scanning, scanY]);

  const scanStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scanY.get() }] }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Reintentar huella"
      style={styles.frame}>
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
      {scanning ? <Animated.View style={[styles.scanLine, scanStyle]} /> : null}
      <FingerprintPattern size={84} color={colors.text} strokeWidth={1.3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: colors.accent,
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 },
  topRight: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 2,
    backgroundColor: colors.accent,
    opacity: 0.7,
  },
});
