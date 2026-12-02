import { useRouter } from 'expo-router';
import { ChevronLeft, FingerprintPattern } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AchievementsEditor } from '@/admin/components/experiencia/achievements-editor';
import { CredentialCard } from '@/admin/components/experiencia/credential-card';
import { FieldError, FieldLabel } from '@/admin/components/experiencia/field-label';
import { ModalityTiles } from '@/admin/components/experiencia/modality-tiles';
import { MonthYearPicker } from '@/admin/components/experiencia/month-year-picker';
import { SquareSwitch } from '@/admin/components/experiencia/square-switch';
import { TagInput } from '@/admin/components/experiencia/tag-input';
import { UnderlineInput } from '@/admin/components/experiencia/underline-input';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { canUseFingerprint, readSession } from '@/features/auth/secure-session';
import {
  formErrorsFrom,
  useCreateExperienciaMutation,
  useDeleteExperienciaMutation,
  useListExperienciaQuery,
  useUpdateExperienciaMutation,
  type ActualizarExperienciaInput,
  type CrearExperienciaInput,
  type Experiencia,
  type FechaMes,
  type Modalidad,
} from '@/features/experiencia/experienciaApi';
import { esAnterior } from '@/features/experiencia/fechas';

const MAX_DESCRIPCION = 2000;

type FormState = {
  empresa: string;
  puesto: string;
  desde: FechaMes | null;
  hasta: FechaMes | null;
  /** true = trabajo actual (`hasta: null` al guardar) */
  actual: boolean;
  modalidad: Modalidad | null;
  ubicacion: string;
  descripcion: string;
  logros: string[];
  tecnologias: string[];
  publicado: boolean;
};

type Errors = Partial<Record<keyof FormState, string>>;

function initialState(original?: Experiencia): FormState {
  if (!original) {
    return {
      empresa: '',
      puesto: '',
      desde: null,
      hasta: null,
      actual: false,
      modalidad: null,
      ubicacion: '',
      descripcion: '',
      logros: [],
      tecnologias: [],
      publicado: true,
    };
  }
  return {
    empresa: original.empresa,
    puesto: original.puesto,
    desde: original.desde,
    hasta: original.hasta,
    actual: original.hasta === null,
    modalidad: original.modalidad,
    ubicacion: original.ubicacion,
    descripcion: original.descripcion,
    logros: original.logros,
    tecnologias: original.tecnologias,
    publicado: original.publicado,
  };
}

/** Lo que el back marcaría como inválido, en castellano (los mensajes de campos faltantes del back vienen en inglés). */
function validate(form: FormState): Errors {
  const errors: Errors = {};
  if (!form.empresa.trim()) errors.empresa = 'Este campo es obligatorio';
  if (!form.puesto.trim()) errors.puesto = 'Este campo es obligatorio';
  if (!form.desde) errors.desde = 'Elegí el mes de inicio';
  if (!form.modalidad) errors.modalidad = 'Elegí una modalidad';
  if (!form.actual) {
    if (!form.hasta) errors.hasta = 'Elegí el mes de fin o marcá EN CURSO';
    else if (form.desde && esAnterior(form.hasta, form.desde)) {
      errors.hasta = 'La fecha de fin no puede ser anterior a la de inicio';
    }
  }
  return errors;
}

function toInput(form: FormState, desde: FechaMes, modalidad: Modalidad): CrearExperienciaInput {
  return {
    empresa: form.empresa.trim(),
    puesto: form.puesto.trim(),
    desde,
    hasta: form.actual ? null : form.hasta,
    ubicacion: form.ubicacion.trim(),
    modalidad,
    descripcion: form.descripcion.trim(),
    // Los logros vacíos se descartan: el back los rechaza.
    logros: form.logros.map((logro) => logro.trim()).filter(Boolean),
    tecnologias: form.tecnologias,
    publicado: form.publicado,
  };
}

function setIfChanged<K extends keyof CrearExperienciaInput>(
  target: ActualizarExperienciaInput,
  key: K,
  next: CrearExperienciaInput[K],
  previous: unknown,
) {
  if (JSON.stringify(next) !== JSON.stringify(previous)) target[key] = next;
}

/** PATCH: solo los campos que cambiaron (la doc pide no mandar el resto). */
function changesBetween(original: Experiencia, next: CrearExperienciaInput): ActualizarExperienciaInput {
  const changes: ActualizarExperienciaInput = {};
  for (const key of Object.keys(next) as (keyof CrearExperienciaInput)[]) {
    setIfChanged(changes, key, next[key], original[key]);
  }
  return changes;
}

type ScreenProps = {
  /** Sin id: crear un trabajo nuevo. */
  id?: string;
};

export function ExperienciaFormScreen({ id }: ScreenProps) {
  const { item, isLoading, isError, error } = useListExperienciaQuery(undefined, {
    skip: !id,
    selectFromResult: (result) => ({
      item: result.data?.find((experiencia) => experiencia.id === id),
      isLoading: result.isLoading,
      isError: result.isError,
      error: result.error,
    }),
  });

  if (!id) return <ExperienciaForm key="nueva" />;
  if (item) return <ExperienciaForm key={item.id} original={item} />;

  const message = isLoading ? 'CARGANDO…' : isError ? getApiErrorMessage(error) : 'ESTE TRABAJO YA NO EXISTE';
  return <StatusScreen message={message} />;
}

function ExperienciaForm({ original }: { original?: Experiencia }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initialState(original));
  const [errors, setErrors] = useState<Errors>({});
  const [generalError, setGeneralError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [createExperiencia, { isLoading: creating }] = useCreateExperienciaMutation();
  const [updateExperiencia, { isLoading: updating }] = useUpdateExperienciaMutation();
  const [deleteExperiencia] = useDeleteExperienciaMutation();
  const saving = creating || updating;
  const busy = saving || deleting;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSave = async () => {
    setGeneralError('');
    const found = validate(form);
    if (Object.keys(found).length > 0 || !form.desde || !form.modalidad) {
      setErrors(found);
      return;
    }

    const input = toInput(form, form.desde, form.modalidad);
    try {
      if (original) {
        const cambios = changesBetween(original, input);
        if (Object.keys(cambios).length > 0) await updateExperiencia({ id: original.id, cambios }).unwrap();
      } else {
        await createExperiencia(input).unwrap();
      }
      router.back();
    } catch (error) {
      const fieldErrors = formErrorsFrom(error);
      if (fieldErrors) {
        const { '': general, ...rest } = fieldErrors;
        setErrors(rest);
        if (general) setGeneralError(general);
      } else {
        setGeneralError(getApiErrorMessage(error));
      }
    }
  };

  const handleDelete = async () => {
    if (!original) return;
    setGeneralError('');
    if (!canUseFingerprint()) {
      setGeneralError('este celular no tiene huella configurada');
      return;
    }

    // La huella libera el token guardado: si no se puede leer, no se borra nada.
    let token: string | null;
    try {
      token = await readSession('Confirmá con tu huella para borrar este trabajo');
    } catch {
      token = null;
    }
    if (!token) {
      setGeneralError('no se pudo verificar la huella');
      return;
    }

    setDeleting(true);
    try {
      await deleteExperiencia(original.id).unwrap();
      router.back();
    } catch (error) {
      setGeneralError(getApiErrorMessage(error));
      setDeleting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ChevronLeft size={22} strokeWidth={1.75} color={colors.expText} />
        </Pressable>
        <Text style={styles.caption}>{original ? 'EDITAR' : 'NUEVO TRABAJO'}</Text>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.preview}>
          <CredentialCard
            variant="preview"
            data={{ ...form, hasta: form.actual ? null : form.hasta }}
          />
          <Text style={styles.previewLabel}>VISTA PREVIA</Text>
        </View>

        <UnderlineInput
          label="Empresa"
          size="large"
          value={form.empresa}
          onChangeText={(value) => set('empresa', value)}
          maxLength={80}
          error={errors.empresa}
        />
        <UnderlineInput
          label="Puesto"
          size="large"
          value={form.puesto}
          onChangeText={(value) => set('puesto', value)}
          maxLength={80}
          error={errors.puesto}
        />

        <MonthYearPicker label="Desde" value={form.desde} onChange={(value) => set('desde', value)} error={errors.desde} />

        <View style={styles.group}>
          <SquareSwitch caption="Hasta" title="En curso" value={form.actual} onChange={(value) => set('actual', value)} />
          {form.actual ? null : (
            <MonthYearPicker
              label="Mes de fin"
              value={form.hasta}
              onChange={(value) => set('hasta', value)}
              error={errors.hasta}
            />
          )}
          {form.actual ? <FieldError message={errors.hasta} /> : null}
        </View>

        <ModalityTiles value={form.modalidad} onChange={(value) => set('modalidad', value)} error={errors.modalidad} />

        <UnderlineInput
          label="Ubicación"
          value={form.ubicacion}
          onChangeText={(value) => set('ubicacion', value)}
          maxLength={80}
          placeholder="Opcional"
          error={errors.ubicacion}
        />

        <View style={styles.group}>
          <FieldLabel aside={`${form.descripcion.length}/${MAX_DESCRIPCION}`}>Descripción</FieldLabel>
          <TextInput
            value={form.descripcion}
            onChangeText={(value) => set('descripcion', value)}
            maxLength={MAX_DESCRIPCION}
            multiline
            placeholder="Opcional"
            placeholderTextColor={colors.expTextMuted}
            accessibilityLabel="Descripción"
            selectionColor={colors.expAccent}
            cursorColor={colors.expAccent}
            style={styles.textarea}
          />
          <FieldError message={errors.descripcion} />
        </View>

        <AchievementsEditor value={form.logros} onChange={(value) => set('logros', value)} error={errors.logros} />
        <TagInput value={form.tecnologias} onChange={(value) => set('tecnologias', value)} error={errors.tecnologias} />

        <View style={styles.group}>
          <SquareSwitch
            caption="Portafolio"
            title={form.publicado ? 'Visible' : 'Oculto'}
            value={form.publicado}
            onChange={(value) => set('publicado', value)}
          />
          <FieldError message={errors.publicado} />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {generalError ? <Text style={styles.generalError}>{generalError}</Text> : null}
        <View style={styles.actions}>
          <Pressable
            onPress={handleSave}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.save, busy && styles.disabled, pressed && styles.pressed]}>
            <Text style={styles.saveLabel}>{saving ? 'GUARDANDO…' : 'GUARDAR'}</Text>
          </Pressable>
          {original ? (
            <Pressable
              onPress={handleDelete}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="Borrar trabajo (pide la huella)"
              style={({ pressed }) => [styles.delete, busy && styles.disabled, pressed && styles.pressed]}>
              <FingerprintPattern size={16} strokeWidth={1.75} color={colors.expDanger} />
              <Text style={styles.deleteLabel}>{deleting ? 'BORRANDO…' : 'BORRAR'}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function StatusScreen({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ChevronLeft size={22} strokeWidth={1.75} color={colors.expText} />
        </Pressable>
      </View>
      <Text style={[styles.caption, styles.statusMessage]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.expBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
  disabled: {
    opacity: 0.5,
  },
  caption: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.expTextMuted,
  },
  statusMessage: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 26,
  },
  preview: {
    gap: 8,
  },
  previewLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.expTextMuted,
  },
  group: {
    gap: 10,
  },
  textarea: {
    minHeight: 120,
    padding: 14,
    backgroundColor: colors.expCard,
    borderWidth: 1,
    borderColor: colors.expBorder,
    borderRadius: 6,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.expText,
    textAlignVertical: 'top',
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.expBorder,
    backgroundColor: colors.expBackground,
  },
  generalError: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.expDanger,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  save: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.expAccent,
    borderRadius: 6,
  },
  saveLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    letterSpacing: 0.6,
    color: colors.expBackground,
  },
  delete: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.expDangerBorder,
    borderRadius: 6,
  },
  deleteLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    letterSpacing: 0.5,
    color: colors.expDanger,
  },
});
