import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { Template } from '@/themes/types';

const PREVIEW_HEIGHT = 176;
/** Fundido del borde al pasar a "en uso". */
const BORDER_MS = 220;

type Props = {
  template: Template;
  active: boolean;
  isDefault: boolean;
  /** false: el botón "usar este" queda deshabilitado (ej. sin perfil). */
  canUse: boolean;
  onUse: () => void;
};

export function TemplateCard({ template, active, isDefault, canUse, onUse }: Props) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(active ? 1 : 0, { duration: BORDER_MS }));
  }, [active, progress]);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.get(), [0, 1], [colors.prefBorder, colors.prefAccent]),
  }));

  return (
    <Animated.View style={[styles.card, borderStyle]}>
      {template.preview ? (
        <Image
          source={template.preview}
          accessibilityLabel={`Vista previa de ${template.nombre}`}
          resizeMode="cover"
          style={styles.preview}
        />
      ) : (
        <View style={styles.preview}>
          <Svg style={StyleSheet.absoluteFill} aria-hidden>
            <Defs>
              <Pattern id="rayas" patternUnits="userSpaceOnUse" width={16} height={16} patternTransform="rotate(45)">
                <Rect width={8} height={16} fill={colors.prefStripe} />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill={colors.prefCard} />
            <Rect width="100%" height="100%" fill="url(#rayas)" />
          </Svg>
          <Text style={styles.previewLabel}>vista previa · todavía sin diseño</Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, !active && styles.nameInactive]}>{template.nombre}</Text>
          {active ? <Text style={styles.inUse}>● en uso</Text> : null}
        </View>
        <Text style={styles.meta}>{isDefault ? `${template.id} · por defecto` : template.id}</Text>
        {template.descripcion ? <Text style={styles.description}>{template.descripcion}</Text> : null}
        {active ? null : (
          <Pressable
            onPress={onUse}
            disabled={!canUse}
            accessibilityRole="button"
            accessibilityLabel={`Usar ${template.nombre}`}
            accessibilityState={{ disabled: !canUse }}
            style={({ pressed }) => [styles.use, (pressed || !canUse) && styles.dim]}>
            <Text style={styles.useText}>usar este</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    backgroundColor: colors.prefCard,
  },
  preview: {
    width: '100%',
    height: PREVIEW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.prefTextMuted,
  },
  body: {
    padding: 16,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.prefText,
  },
  nameInactive: {
    color: colors.prefTextSoft,
  },
  inUse: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.prefAccent,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.prefTextMuted,
  },
  description: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.prefTextMuted,
  },
  use: {
    marginTop: 8,
    height: 44,
    borderWidth: 1,
    borderColor: colors.prefAccentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  useText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.prefAccent,
  },
  dim: {
    opacity: 0.5,
  },
});
