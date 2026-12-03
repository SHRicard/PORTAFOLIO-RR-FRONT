import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GalleryEditor, type GalleryItem } from '@/admin/components/proyectos/gallery-editor';
import { MonthField } from '@/admin/components/proyectos/month-field';
import { PairListEditor, type PairItem } from '@/admin/components/proyectos/pair-list-editor';
import { TagsField } from '@/admin/components/proyectos/tags-field';
import { TerminalButton } from '@/admin/components/proyectos/terminal-button';
import { TerminalField, TerminalLabel } from '@/admin/components/proyectos/terminal-field';
import { TerminalRadio } from '@/admin/components/proyectos/terminal-radio';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { confirmWithFingerprint, type FingerprintCheck } from '@/features/auth/secure-session';
import {
  LIMITES_PROYECTO,
  formErrorsFrom,
  useCreateProyectoMutation,
  useDeleteImagenMutation,
  useDeleteProyectoMutation,
  useListProyectosQuery,
  useUpdateProyectoMutation,
  type ActualizarProyectoInput,
  type CrearProyectoInput,
  type EstadoProyecto,
  type Proyecto,
  type ResultadoArchivo,
  type TipoProyecto,
} from '@/features/proyectos/proyectosApi';

type Tab = 'info' | 'medios' | 'links' | 'publicar';

/** Qué campos van en cada pestaña (para marcar con `!` la que tiene errores). */
const TAB_FIELDS: Record<Tab, readonly string[]> = {
  info: ['titulo', 'slug', 'tipo', 'rol', 'fecha', 'resumen', 'descripcion', 'tecnologias'],
  medios: ['galeria', 'documentos'],
  links: ['repositorios'],
  publicar: ['estado', 'destacado'],
};
const TABS: readonly Tab[] = ['info', 'medios', 'links', 'publicar'];

const TIPO_OPTIONS: readonly { key: TipoProyecto; label: string }[] = [
  { key: 'personal', label: 'personal' },
  { key: 'freelance', label: 'freelance' },
  { key: 'empresa', label: 'empresa' },
];

const ESTADO_OPTIONS: readonly { key: EstadoProyecto; label: string; description: string }[] = [
  { key: 'borrador', label: 'borrador', description: 'sin terminar: el público no lo ve' },
  { key: 'publicado', label: 'publicado', description: 'lo ve el público en los mini-portafolios' },
  { key: 'privado', label: 'privado', description: 'terminado, pero oculto' },
];

const ESTADO_LINE: Record<EstadoProyecto, string> = {
  publicado: '● publicado',
  borrador: '○ borrador',
  privado: '◌ privado',
};

const ARCHIVO_NOTICE: Record<ResultadoArchivo, string> = {
  borrado: '✓ imagen borrada (también de cloudinary)',
  'en-uso': '✓ imagen quitada · otro recurso la usa, no se borró de cloudinary',
  externo: '✓ imagen quitada · no era de cloudinary',
};

const FINGERPRINT_ERROR: Record<Exclude<FingerprintCheck, 'ok'>, string> = {
  unavailable: 'este celular no tiene huella configurada',
  failed: 'no se pudo verificar la huella',
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const URL_PATTERN = /^https:\/\/\S+$/;
const URL_ERROR = 'URL inválida: tiene que empezar con https://';
const REQUIRED = 'Este campo es obligatorio';

type FormState = {
  titulo: string;
  slug: string;
  tipo: TipoProyecto | null;
  rol: string;
  /** "AAAA-MM" */
  fecha: string | null;
  resumen: string;
  descripcion: string;
  tecnologias: string[];
  galeria: GalleryItem[];
  documentos: PairItem[];
  repositorios: PairItem[];
  destacado: boolean;
  estado: EstadoProyecto;
};

/** Errores con la ruta completa del campo, como los manda el back (`galeria.1.alt`). */
type Errors = Record<string, string>;

function initialState(original?: Proyecto): FormState {
  if (!original) {
    return {
      titulo: '',
      slug: '',
      tipo: null,
      rol: '',
      fecha: null,
      resumen: '',
      descripcion: '',
      tecnologias: [],
      galeria: [],
      documentos: [],
      repositorios: [],
      destacado: false,
      estado: 'borrador',
    };
  }
  return {
    titulo: original.titulo,
    slug: original.slug,
    tipo: original.tipo,
    rol: original.rol,
    fecha: original.fecha,
    resumen: original.resumen,
    descripcion: original.descripcion,
    tecnologias: original.tecnologias,
    galeria: original.galeria.map((imagen) => ({ alt: imagen.alt, url: imagen.url ?? '' })),
    documentos: original.documentos.map((documento) => ({ text: documento.titulo, url: documento.url ?? '' })),
    repositorios: original.repositorios.map((repositorio) => ({ text: repositorio.nombre, url: repositorio.url })),
    destacado: original.destacado,
    estado: original.estado,
  };
}

function validate(form: FormState, editing: boolean): Errors {
  const errors: Errors = {};
  if (!form.titulo.trim()) errors.titulo = REQUIRED;
  if (!form.rol.trim()) errors.rol = REQUIRED;
  if (!form.resumen.trim()) errors.resumen = REQUIRED;
  if (!form.descripcion.trim()) errors.descripcion = REQUIRED;
  if (!form.tipo) errors.tipo = 'Elegí un tipo';
  if (!form.fecha) errors.fecha = 'Elegí el mes';

  const slug = form.slug.trim();
  if (!slug && editing) errors.slug = REQUIRED;
  else if (slug === 'admin') errors.slug = 'El slug "admin" está reservado';
  else if (slug && !SLUG_PATTERN.test(slug)) errors.slug = 'Solo minúsculas, números y guiones (ej. mi-proyecto)';

  form.galeria.forEach((imagen, i) => {
    if (!imagen.alt.trim()) errors[`galeria.${i}.alt`] = REQUIRED;
    if (imagen.url && !URL_PATTERN.test(imagen.url)) errors[`galeria.${i}.url`] = URL_ERROR;
  });
  form.documentos.forEach((documento, i) => {
    if (!documento.text.trim()) errors[`documentos.${i}.titulo`] = REQUIRED;
    if (documento.url && !URL_PATTERN.test(documento.url)) errors[`documentos.${i}.url`] = URL_ERROR;
  });
  form.repositorios.forEach((repositorio, i) => {
    if (!repositorio.text.trim()) errors[`repositorios.${i}.nombre`] = REQUIRED;
    if (!URL_PATTERN.test(repositorio.url)) errors[`repositorios.${i}.url`] = URL_ERROR;
  });
  return errors;
}

function toInput(form: FormState, tipo: TipoProyecto, fecha: string): CrearProyectoInput {
  const slug = form.slug.trim();
  return {
    titulo: form.titulo.trim(),
    tipo,
    rol: form.rol.trim(),
    fecha,
    resumen: form.resumen.trim(),
    descripcion: form.descripcion.trim(),
    // Al crear sin slug, el back lo arma desde el título.
    ...(slug ? { slug } : {}),
    tecnologias: form.tecnologias,
    repositorios: form.repositorios.map((repositorio) => ({ nombre: repositorio.text.trim(), url: repositorio.url })),
    galeria: form.galeria.map((imagen) => ({ url: imagen.url || null, alt: imagen.alt.trim() })),
    documentos: form.documentos.map((documento) => ({ url: documento.url || null, titulo: documento.text.trim() })),
    destacado: form.destacado,
    estado: form.estado,
  };
}

/** JSON con las claves ordenadas: compara objetos sin importar el orden de sus campos. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => a.localeCompare(b)))
      : inner,
  );
}

function setIfChanged<K extends keyof CrearProyectoInput>(
  target: ActualizarProyectoInput,
  key: K,
  next: CrearProyectoInput[K],
  previous: unknown,
) {
  if (canonical(next) !== canonical(previous)) target[key] = next;
}

/** PATCH: solo los campos que cambiaron. Las listas van enteras (el back las reemplaza completas). */
function changesBetween(original: Proyecto, next: CrearProyectoInput): ActualizarProyectoInput {
  const changes: ActualizarProyectoInput = {};
  for (const key of Object.keys(next) as (keyof CrearProyectoInput)[]) {
    setIfChanged(changes, key, next[key], original[key]);
  }
  return changes;
}

function tabHasErrors(tab: Tab, errors: Errors): boolean {
  return Object.keys(errors).some((key) => TAB_FIELDS[tab].includes(key.split('.')[0] ?? ''));
}

type ScreenProps = {
  /** Sin id: crear un proyecto nuevo. */
  id?: string;
};

export function ProyectoFormScreen({ id }: ScreenProps) {
  const { item, position, isLoading, isError, error } = useListProyectosQuery(undefined, {
    skip: !id,
    selectFromResult: (result) => ({
      item: result.data?.find((proyecto) => proyecto.id === id),
      position: result.data?.findIndex((proyecto) => proyecto.id === id) ?? -1,
      isLoading: result.isLoading,
      isError: result.isError,
      error: result.error,
    }),
  });

  if (!id) return <ProyectoForm key="nuevo" position={-1} />;
  if (item) return <ProyectoForm key={item.id} original={item} position={position} />;

  const message = isLoading ? '> cargando…' : isError ? `✗ ${getApiErrorMessage(error)}` : '✗ este proyecto ya no existe';
  return <StatusScreen message={message} />;
}

function ProyectoForm({ original, position }: { original?: Proyecto; position: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const editing = original !== undefined;

  const [tab, setTab] = useState<Tab>('info');
  const [form, setForm] = useState<FormState>(() => initialState(original));
  const [errors, setErrors] = useState<Errors>({});
  const [generalError, setGeneralError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);

  const [createProyecto, { isLoading: creating }] = useCreateProyectoMutation();
  const [updateProyecto, { isLoading: updating }] = useUpdateProyectoMutation();
  const [deleteProyecto] = useDeleteProyectoMutation();
  const [deleteImagen] = useDeleteImagenMutation();
  const saving = creating || updating;
  const busy = saving || deleting || deletingUrl !== null;

  // Solo las fotos ya guardadas con URL se pueden borrar de Cloudinary.
  const savedUrls = new Set(original?.galeria.flatMap((imagen) => (imagen.url ? [imagen.url] : [])) ?? []);

  /** Cambia un campo y borra sus errores (los de la lista entera, porque los índices se corren). */
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([path]) => path !== key && !path.startsWith(`${key}.`))),
    );
  };

  const showErrors = (found: Errors) => {
    setErrors(found);
    const first = TABS.find((candidate) => tabHasErrors(candidate, found));
    if (first) setTab(first);
  };

  const handleSave = async () => {
    setGeneralError('');
    setNotice('');
    const found = validate(form, editing);
    if (Object.keys(found).length > 0 || !form.tipo || !form.fecha) {
      showErrors(found);
      return;
    }

    const input = toInput(form, form.tipo, form.fecha);
    try {
      if (original) {
        const cambios = changesBetween(original, input);
        if (Object.keys(cambios).length > 0) await updateProyecto({ id: original.id, cambios }).unwrap();
      } else {
        await createProyecto(input).unwrap();
      }
      router.back();
    } catch (saveError) {
      const fieldErrors = formErrorsFrom(saveError);
      if (fieldErrors) {
        const { '': general, ...rest } = fieldErrors;
        showErrors(rest);
        if (general) setGeneralError(general);
      } else {
        setGeneralError(getApiErrorMessage(saveError));
      }
    }
  };

  const handleDelete = async () => {
    if (!original) return;
    setGeneralError('');
    const check = await confirmWithFingerprint('Confirmá con tu huella para borrar este proyecto');
    if (check !== 'ok') {
      setGeneralError(FINGERPRINT_ERROR[check]);
      return;
    }
    setDeleting(true);
    try {
      await deleteProyecto(original.id).unwrap();
      router.back();
    } catch (deleteError) {
      setGeneralError(getApiErrorMessage(deleteError));
      setDeleting(false);
    }
  };

  const handleDeleteImage = async (url: string) => {
    if (!original) return;
    setGeneralError('');
    setNotice('');
    const check = await confirmWithFingerprint('Confirmá con tu huella para borrar esta imagen');
    if (check !== 'ok') {
      setGeneralError(FINGERPRINT_ERROR[check]);
      return;
    }
    setDeletingUrl(url);
    try {
      const { archivo } = await deleteImagen({ id: original.id, url }).unwrap();
      // El back ya la sacó de la galería: se saca también del formulario (todas sus copias).
      set(
        'galeria',
        form.galeria.filter((imagen) => imagen.url !== url),
      );
      setNotice(ARCHIVO_NOTICE[archivo]);
    } catch (deleteError) {
      setGeneralError(getApiErrorMessage(deleteError));
    } finally {
      setDeletingUrl(null);
    }
  };

  const tabLabel: Record<Tab, string> = {
    info: 'INFO',
    medios: `MEDIOS ${form.galeria.length + form.documentos.length}`,
    links: `LINKS ${form.repositorios.length}`,
    publicar: 'PUBLICAR',
  };

  const coverReady = Boolean(form.galeria[0]?.url);
  const textsReady = Boolean(form.resumen.trim() && form.descripcion.trim());
  const pending =
    form.galeria.filter((imagen) => !imagen.url).length + form.documentos.filter((documento) => !documento.url).length;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={8} style={styles.back}>
          <Text style={styles.backLabel}>← volver</Text>
        </Pressable>
        <Text style={styles.prompt}>
          <Text style={styles.path}>~/rr-dev/proyectos</Text>
          <Text style={styles.symbol}> $ </Text>
          {original ? `edit ${original.slug}` : 'new'}
        </Text>
        <Text style={styles.statusLine}>
          <Text style={form.estado === 'publicado' ? styles.accent : undefined}>{ESTADO_LINE[form.estado]}</Text>
          {form.destacado ? <Text style={styles.accent}> · ★ destacado</Text> : null}
          {position >= 0 ? ` · orden ${String(position + 1).padStart(2, '0')}` : ' · nuevo'}
        </Text>

        <View style={styles.tabs} role="tablist">
          {TABS.map((key) => {
            const active = key === tab;
            const hasErrors = tabHasErrors(key, errors);
            return (
              <Pressable
                key={key}
                onPress={() => setTab(key)}
                role="tab"
                accessibilityState={{ selected: active }}
                style={[styles.tab, active && styles.tabActive]}>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tabLabel[key]}
                  {hasErrors ? <Text style={styles.danger}> !</Text> : null}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {tab === 'info' ? (
          <>
            <TerminalField
              label="titulo"
              value={form.titulo}
              onChangeText={(value) => set('titulo', value)}
              maxLength={LIMITES_PROYECTO.titulo}
              emphasis
              error={errors.titulo}
            />
            <TerminalField
              label="slug"
              hint={editing ? '(no cambia solo)' : '(vacío = se arma desde el título)'}
              value={form.slug}
              onChangeText={(value) => set('slug', value.toLowerCase())}
              maxLength={LIMITES_PROYECTO.slug}
              mono
              autoCapitalize="none"
              error={errors.slug}
            />
            <TerminalRadio
              label="tipo"
              options={TIPO_OPTIONS}
              value={form.tipo}
              onChange={(value) => set('tipo', value)}
              error={errors.tipo}
            />
            <TerminalField
              label="rol"
              value={form.rol}
              onChangeText={(value) => set('rol', value)}
              maxLength={LIMITES_PROYECTO.rol}
              placeholder="ej. Creador y desarrollador"
              error={errors.rol}
            />
            <MonthField label="fecha" value={form.fecha} onChange={(value) => set('fecha', value)} error={errors.fecha} />
            <TerminalField
              label="resumen"
              hint="(para la card)"
              value={form.resumen}
              onChangeText={(value) => set('resumen', value)}
              maxLength={LIMITES_PROYECTO.resumen}
              counter
              lines={3}
              error={errors.resumen}
            />
            <TerminalField
              label="descripcion"
              hint="(párrafos separados por una línea vacía)"
              value={form.descripcion}
              onChangeText={(value) => set('descripcion', value)}
              maxLength={LIMITES_PROYECTO.descripcion}
              counter
              lines={12}
              error={errors.descripcion}
            />
            <TagsField
              label="tecnologias"
              value={form.tecnologias}
              onChange={(value) => set('tecnologias', value)}
              maxItems={LIMITES_PROYECTO.tecnologias}
              maxLength={LIMITES_PROYECTO.largoTecnologia}
              error={errors.tecnologias}
            />
          </>
        ) : null}

        {tab === 'medios' ? (
          <>
            {notice ? <Text style={[styles.message, styles.accent]}>{notice}</Text> : null}
            <GalleryEditor
              value={form.galeria}
              onChange={(value) => set('galeria', value)}
              savedUrls={savedUrls}
              onDeleteSaved={handleDeleteImage}
              deletingUrl={deletingUrl}
              errorFor={(index, field) => errors[`galeria.${index}.${field}`]}
              error={errors.galeria}
            />
            <PairListEditor
              label="documentos"
              textLabel="titulo"
              textMaxLength={LIMITES_PROYECTO.tituloDocumento}
              urlMaxLength={LIMITES_PROYECTO.url}
              maxItems={LIMITES_PROYECTO.documentos}
              urlRequired={false}
              addLabel="agregar documento"
              value={form.documentos}
              onChange={(value) => set('documentos', value)}
              errorFor={(index, field) => errors[`documentos.${index}.${field === 'text' ? 'titulo' : 'url'}`]}
              error={errors.documentos}
            />
            <Text style={styles.message}>
              Las imágenes y los PDF se cargan pegando su URL https://. Lo pendiente se guarda, pero el público no lo ve.
            </Text>
          </>
        ) : null}

        {tab === 'links' ? (
          <>
            <PairListEditor
              label="repositorios"
              textLabel="nombre"
              textMaxLength={LIMITES_PROYECTO.nombreRepositorio}
              urlMaxLength={LIMITES_PROYECTO.url}
              maxItems={LIMITES_PROYECTO.repositorios}
              urlRequired
              addLabel="agregar repositorio"
              value={form.repositorios}
              onChange={(value) => set('repositorios', value)}
              errorFor={(index, field) => errors[`repositorios.${index}.${field === 'text' ? 'nombre' : 'url'}`]}
              error={errors.repositorios}
            />
            <Text style={styles.message}>
              El código en GitHub, el Release con el APK de prueba, o cualquier link https://.
            </Text>
          </>
        ) : null}

        {tab === 'publicar' ? (
          <>
            <TerminalRadio
              label="estado"
              options={ESTADO_OPTIONS}
              value={form.estado}
              onChange={(value) => set('estado', value)}
              error={errors.estado}
              vertical
            />
            <Pressable
              onPress={() => set('destacado', !form.destacado)}
              role="checkbox"
              accessibilityState={{ checked: form.destacado }}
              style={({ pressed }) => [styles.checkbox, pressed && styles.pressed]}>
              <Text style={[styles.checkboxLabel, form.destacado && styles.checkboxLabelOn]}>
                <Text style={form.destacado ? styles.accent : undefined}>{form.destacado ? '[x]' : '[ ]'}</Text> destacado
              </Text>
              <Text style={styles.checkboxHint}>aparece en la home de los mini-portafolios</Text>
            </Pressable>

            <View style={styles.checklist}>
              <TerminalLabel>antes de publicar</TerminalLabel>
              <ChecklistLine ok={coverReady} text={coverReady ? 'portada subida' : 'sin portada'} />
              <ChecklistLine ok={textsReady} text={textsReady ? 'resumen y descripción completos' : 'faltan textos'} />
              <ChecklistLine
                ok={form.repositorios.length > 0}
                text={form.repositorios.length > 0 ? `${form.repositorios.length} repositorios` : 'sin repositorios'}
              />
              {pending > 0 ? <ChecklistLine ok={false} text={`${pending} sin subir: el público no los ve`} /> : null}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {generalError ? <Text style={[styles.message, styles.danger]}>{`✗ ${generalError}`}</Text> : null}
        <View style={styles.actions}>
          <TerminalButton label={saving ? 'guardando…' : 'guardar'} onPress={handleSave} disabled={busy} grow />
          {editing ? (
            <TerminalButton
              variant="danger"
              label={deleting ? 'rm…' : 'rm'}
              onPress={handleDelete}
              disabled={busy}
              accessibilityLabel="Borrar proyecto (pide la huella)"
            />
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function ChecklistLine({ ok, text }: { ok: boolean; text: string }) {
  return (
    <Text style={[styles.checkLine, !ok && styles.checkLineWarn]}>
      <Text style={ok ? styles.accent : styles.checkWarnMark}>{ok ? '✓' : '!'}</Text> {text}
    </Text>
  );
}

function StatusScreen({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[styles.screen, styles.statusScreen, { paddingTop: insets.top + 16 }]}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={8} style={styles.back}>
        <Text style={styles.backLabel}>← volver</Text>
      </Pressable>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statusScreen: {
    paddingHorizontal: 24,
    gap: 16,
  },
  header: {
    paddingHorizontal: 24,
    gap: 12,
  },
  back: {
    alignSelf: 'flex-start',
    minHeight: 32,
    justifyContent: 'center',
  },
  backLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  prompt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.text,
  },
  path: {
    color: colors.accent,
  },
  symbol: {
    color: colors.textMuted,
  },
  statusLine: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  accent: {
    color: colors.accent,
  },
  danger: {
    color: colors.danger,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -1,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.accent,
  },
  tabLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.text,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 20,
  },
  message: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.6,
  },
  checkbox: {
    gap: 2,
    paddingVertical: 4,
  },
  checkboxLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textMuted,
  },
  checkboxLabelOn: {
    color: colors.text,
  },
  checkboxHint: {
    marginLeft: 32,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  checklist: {
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  checkLine: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.text,
  },
  checkLineWarn: {
    color: colors.textMuted,
  },
  checkWarnMark: {
    color: colors.text,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 24,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
});
