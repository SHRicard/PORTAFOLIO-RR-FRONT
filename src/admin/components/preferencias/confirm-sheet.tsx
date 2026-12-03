import { ArrowRight } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import type { Template } from '@/themes/types';

const SHEET_MS = 220;

type Props = {
  /** El que está en uso. */
  from: Template;
  /** El elegido. null = hoja cerrada. */
  to: Template | null;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Hoja de abajo para confirmar el cambio de template. */
export function ConfirmSheet({ from, to, saving, error, onCancel, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const close = () => {
    if (!saving) onCancel();
  };

  return (
    <Modal
      visible={to !== null}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}>
      <Animated.View entering={FadeIn.duration(SHEET_MS)} style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Cerrar" />
      </Animated.View>

      {to ? (
        <Animated.View
          entering={SlideInDown.duration(SHEET_MS)}
          role="dialog"
          aria-modal
          aria-labelledby="pref-confirm-title"
          style={[styles.sheet, { paddingBottom: insets.bottom + 32 }]}>
          <View style={styles.handle} />
          <Text nativeID="pref-confirm-title" role="heading" style={styles.title}>
            ¿Cambiar la vista pública?
          </Text>
          <Text style={styles.text}>
            Todos los visitantes van a ver la web con este template al instante. Podés volver al anterior cuando
            quieras.
          </Text>

          <View style={styles.change}>
            <Text style={styles.from} numberOfLines={1}>
              {from.nombre}
            </Text>
            <ArrowRight size={16} strokeWidth={2} color={colors.prefTextMuted} />
            <Text style={styles.to} numberOfLines={1}>
              {to.nombre}
            </Text>
          </View>

          {error ? <Text style={styles.error}>{`✗ ${error}`}</Text> : null}

          <View style={styles.actions}>
            <Pressable
              onPress={close}
              disabled={saving}
              accessibilityRole="button"
              style={({ pressed }) => [styles.button, styles.cancel, (pressed || saving) && styles.dim]}>
              <Text style={styles.cancelText}>cancelar</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={saving}
              accessibilityRole="button"
              accessibilityState={{ busy: saving, disabled: saving }}
              style={({ pressed }) => [styles.button, styles.confirm, (pressed || saving) && styles.dim]}>
              <Text style={styles.confirmText}>{saving ? 'cambiando…' : 'cambiar'}</Text>
            </Pressable>
          </View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.prefOverlay,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 12,
    paddingHorizontal: 24,
    gap: 14,
    backgroundColor: colors.prefCard,
    borderTopWidth: 1,
    borderTopColor: colors.prefBorder,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    backgroundColor: colors.prefBorder,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.prefText,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 22,
    color: colors.prefTextMuted,
  },
  change: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.prefBackground,
    borderWidth: 1,
    borderColor: colors.prefBorder,
  },
  from: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.prefTextMuted,
  },
  to: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.prefText,
  },
  error: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.prefDanger,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: {
    borderWidth: 1,
    borderColor: colors.prefBorder,
  },
  cancelText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.prefTextMuted,
  },
  confirm: {
    backgroundColor: colors.prefAccent,
  },
  confirmText: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.prefBackground,
  },
  dim: {
    opacity: 0.6,
  },
});
