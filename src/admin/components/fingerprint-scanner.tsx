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

const SCAN_FROM = 8;
const SCAN_MS = 1600;

type Props = {
  /** La línea de escaneo se mueve mientras se espera el sensor. */
  scanning: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** Lado del marco en px. */
  size?: number;
  /** Color de las esquinas y la línea de escaneo. */
  color?: string;
};

export function FingerprintScanner({
  scanning,
  onPress,
  disabled = false,
  size = 160,
  color = colors.accent,
}: Props) {
  const scanY = useSharedValue(SCAN_FROM);
  const scanTo = size - 10;
  const corner = Math.round(size * 0.14);

  useEffect(() => {
    if (scanning) {
      scanY.set(
        withRepeat(withTiming(scanTo, { duration: SCAN_MS, easing: Easing.inOut(Easing.ease) }), -1, true),
      );
    } else {
      cancelAnimation(scanY);
    }
  }, [scanning, scanY, scanTo]);

  const cornerStyle = { width: corner, height: corner, borderColor: color };

  const scanStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scanY.get() }] }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Reintentar huella"
      style={[styles.frame, { width: size, height: size }]}>
      <View style={[styles.corner, cornerStyle, styles.topLeft]} />
      <View style={[styles.corner, cornerStyle, styles.topRight]} />
      <View style={[styles.corner, cornerStyle, styles.bottomLeft]} />
      <View style={[styles.corner, cornerStyle, styles.bottomRight]} />
      {scanning ? <Animated.View style={[styles.scanLine, { backgroundColor: color }, scanStyle]} /> : null}
      <FingerprintPattern size={Math.round(size * 0.52)} color={colors.text} strokeWidth={1.3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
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
    opacity: 0.7,
  },
});
