import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { ConfirmSheet } from '@/admin/components/preferencias/confirm-sheet';
import { TemplateCard } from '@/admin/components/preferencias/template-card';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { useGetPerfilQuery, useUpdateVistaMutation } from '@/features/perfil/perfilApi';
import { resolverTemplate, TEMPLATE_POR_DEFECTO, TEMPLATES } from '@/themes/catalogo';
import type { Template } from '@/themes/types';

export function PreferenciasScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [target, setTarget] = useState<Template | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { data: perfil, error, isLoading, isError, refetch } = useGetPerfilQuery();
  const [updateVista, { isLoading: saving }] = useUpdateVistaMutation();

  const enUso = resolverTemplate(perfil?.vista);
  // Sin perfil el back rechaza el PATCH: primero hay que crearlo desde Perfil.
  const canUse = perfil != null;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const openConfirm = (template: Template) => {
    setSaveError(null);
    setTarget(template);
  };

  const confirm = async () => {
    if (!target) return;
    try {
      await updateVista(target.id).unwrap();
      setTarget(null);
    } catch (err) {
      setSaveError(getApiErrorMessage(err));
    }
  };

  const renderContent = () => {
    if (isLoading) return <Text style={styles.status}>{'> cargando…'}</Text>;
    if (isError) {
      return (
        <View style={styles.statusBlock}>
          <Text style={[styles.status, styles.danger]}>{`✗ ${getApiErrorMessage(error)}`}</Text>
          <Text style={styles.status}>deslizá hacia abajo para reintentar</Text>
        </View>
      );
    }
    return (
      <>
        {canUse ? null : <Text style={styles.status}>primero cargá el perfil</Text>}
        {TEMPLATES.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            active={template.id === enUso.id}
            isDefault={template.id === TEMPLATE_POR_DEFECTO.id}
            canUse={canUse}
            onUse={() => openConfirm(template)}
          />
        ))}
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.promptRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver a más"
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <ChevronLeft size={20} strokeWidth={2} color={colors.prefTextMuted} />
          </Pressable>
          <Text style={styles.prompt}>
            <Text style={styles.path}>~/rr-dev/preferencias</Text>
            <Text style={styles.symbol}> $</Text>
          </Text>
          <BlinkingCursor />
        </View>
        <Text style={styles.title} role="heading">
          Vista pública
        </Text>
        <Text style={styles.subtitle}>Elegí con qué template se dibuja la web. Los datos no cambian.</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.prefAccent}
            colors={[colors.prefAccent]}
            progressBackgroundColor={colors.prefCard}
          />
        }>
        {renderContent()}
      </ScrollView>

      <ConfirmSheet
        from={enUso}
        to={target}
        saving={saving}
        error={saveError}
        onCancel={() => setTarget(null)}
        onConfirm={confirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.prefBackground,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.prefBorder,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  prompt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
  path: {
    color: colors.prefAccent,
  },
  symbol: {
    color: colors.prefTextMuted,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.prefText,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.prefTextMuted,
  },
  list: {
    paddingTop: 20,
    paddingHorizontal: 24,
    gap: 18,
  },
  statusBlock: {
    gap: 6,
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.prefTextMuted,
  },
  danger: {
    color: colors.prefDanger,
  },
});
