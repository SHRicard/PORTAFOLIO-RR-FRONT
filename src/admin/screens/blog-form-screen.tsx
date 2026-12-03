import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { CoverField } from '@/admin/components/blog/cover-field';
import { DocumentsField } from '@/admin/components/blog/documents-field';
import { GalleryField } from '@/admin/components/blog/gallery-field';
import { InlineField } from '@/admin/components/blog/inline-field';
import { FieldError, SquareSwitch } from '@/admin/components/blog/parts';
import { TagsField } from '@/admin/components/blog/tags-field';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage } from '@/features/auth/authApi';
import { confirmWithFingerprint, type FingerprintCheck } from '@/features/auth/secure-session';
import {
  LIMITES_BLOG,
  blogFormErrors,
  useCreateEntradaMutation,
  useDeleteEntradaMutation,
  useGetEntradaQuery,
  useUpdateEntradaMutation,
  type ActualizarEntradaInput,
  type CrearEntradaInput,
  type Entrada,
  type ImagenEntrada,
} from '@/features/blog/blogApi';
import { formatFecha, notaParrafos, parrafos } from '@/features/blog/formato';
import {
  MENSAJES,
  SLUG_PATTERN,
  SLUG_RESERVADO,
  validarDocumento,
  validarImagen,
  type DocumentoForm,
  type ImagenForm,
} from '@/features/blog/validacion';

/** Párrafos del contenido que se ven sin abrir el editor. */
const PREVIEW_PARAGRAPHS = 3;

const FINGERPRINT_ERROR: Record<Exclude<FingerprintCheck, 'ok'>, string> = {
  unavailable: 'este celular no tiene huella configurada',
  failed: 'no se pudo verificar la huella',
};

type FormState = {
  titulo: string;
  slug: string;
  resumen: string;
  contenido: string;
  portada: ImagenForm;
  galeria: ImagenForm[];
  documentos: DocumentoForm[];
  etiquetas: string[];
  publicado: boolean;
};

type FormKey = keyof FormState;
type ApiKey = keyof CrearEntradaInput;

/** El nombre de cada dato en la API: el de los errores del back y el del PATCH. */
const API_KEY: Record<FormKey, ApiKey> = {
  titulo: 'titulo',
  slug: 'slug',
  resumen: 'resumen',
  contenido: 'contenido',
  portada: 'portada',
  galeria: 'galeria',
  documentos: 'documentos',
  etiquetas: 'etiquetas',
  publicado: 'estado',
};

const API_KEYS: readonly ApiKey[] = Object.values(API_KEY);

/** Orden en pantalla: con errores, se baja hasta el primero. */
const ORDER: readonly ApiKey[] = ['portada', 'titulo', 'slug', 'resumen', 'contenido', 'etiquetas', 'galeria', 'documentos'];

/** Errores con la ruta del back: `titulo`, `portada.alt`, `galeria.1.url`, `''` (general). */
type Errors = Record<string, string>;

function initialState(entrada: Entrada | null): FormState {
  return {
    titulo: entrada?.titulo ?? '',
    slug: entrada?.slug ?? '',
    resumen: entrada?.resumen ?? '',
    contenido: entrada?.contenido ?? '',
    portada: { url: entrada?.portada?.url ?? '', alt: entrada?.portada?.alt ?? '' },
    galeria: entrada?.galeria.map((imagen) => ({ url: imagen.url ?? '', alt: imagen.alt })) ?? [],
    documentos: entrada?.documentos.map((documento) => ({ url: documento.url ?? '', titulo: documento.titulo })) ?? [],
    etiquetas: [...(entrada?.etiquetas ?? [])],
    publicado: entrada?.estado === 'publicado',
  };
}

function hasCover(portada: ImagenForm): boolean {
  return Boolean(portada.url.trim() || portada.alt.trim());
}

function toImagen(imagen: ImagenForm): ImagenEntrada {
  return { url: imagen.url.trim() || null, alt: imagen.alt.trim() };
}

/** Lo que se manda al back. Sin slug, el back lo arma desde el título. */
function toInput(form: FormState): CrearEntradaInput {
  const slug = form.slug.trim();
  return {
    titulo: form.titulo.trim(),
    ...(slug ? { slug } : {}),
    resumen: form.resumen.trim(),
    contenido: form.contenido.trim(),
    portada: hasCover(form.portada) ? toImagen(form.portada) : null,
    galeria: form.galeria.map(toImagen),
    documentos: form.documentos.map((documento) => ({
      url: documento.url.trim() || null,
      titulo: documento.titulo.trim(),
    })),
    etiquetas: form.etiquetas,
    estado: form.publicado ? 'publicado' : 'borrador',
  };
}

function validate(form: FormState, editing: boolean): Errors {
  const errors: Errors = {};
  if (!form.titulo.trim()) errors.titulo = MENSAJES.obligatorio;

  const slug = form.slug.trim();
  if (!slug) {
    // Al crear, vacío = lo arma el back. Una entrada guardada siempre tiene uno.
    if (editing) errors.slug = MENSAJES.obligatorio;
  } else if (!SLUG_PATTERN.test(slug)) {
    errors.slug = MENSAJES.slug;
  } else if (slug === SLUG_RESERVADO) {
    errors.slug = MENSAJES.slugReservado;
  }

  if (!form.resumen.trim()) errors.resumen = MENSAJES.obligatorio;
  if (!form.contenido.trim()) errors.contenido = MENSAJES.obligatorio;

  if (hasCover(form.portada)) {
    for (const [field, message] of Object.entries(validarImagen(form.portada))) errors[`portada.${field}`] = message;
  }
  form.galeria.forEach((imagen, index) => {
    for (const [field, message] of Object.entries(validarImagen(imagen))) errors[`galeria.${index}.${field}`] = message;
  });
  form.documentos.forEach((documento, index) => {
    for (const [field, message] of Object.entries(validarDocumento(documento))) {
      errors[`documentos.${index}.${field}`] = message;
    }
  });
  return errors;
}

/** Comparación que no depende del orden de las claves. */
function canonical(value: unknown): string {
  return JSON.stringify(value ?? null, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => a.localeCompare(b)))
      : inner,
  );
}

function pick<K extends ApiKey>(target: ActualizarEntradaInput, source: CrearEntradaInput, key: K) {
  target[key] = source[key];
}

/** Los errores de un ítem de una lista, por campo: `galeria.1.alt` → `{ alt }`. */
function itemErrors(errors: Errors, list: 'galeria' | 'documentos', index: number): Errors {
  const prefix = `${list}.${index}.`;
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, message]) => [path.slice(prefix.length), message]),
  );
}

type Props = {
  /** Sin id: entrada nueva. */
  id?: string;
  /** Recién creada: arranca con "✓ guardado". */
  justCreated?: boolean;
};

export function BlogFormScreen({ id, justCreated = false }: Props) {
  if (id === undefined) return <BlogForm entrada={null} justCreated={false} />;
  return <BlogFormLoader id={id} justCreated={justCreated} />;
}

function BlogFormLoader({ id, justCreated }: { id: string; justCreated: boolean }) {
  const { data, error, isError } = useGetEntradaQuery(id);
  if (data) return <BlogForm key={data.id} entrada={data} justCreated={justCreated} />;
  return <StatusScreen message={isError ? `✗ ${getApiErrorMessage(error)}` : '> cargando entrada…'} />;
}

function BlogForm({ entrada, justCreated }: { entrada: Entrada | null; justCreated: boolean }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const blockY = useRef<Partial<Record<ApiKey, number>>>({});

  const [stored, setStored] = useState<Entrada | null>(entrada);
  const [baseline, setBaseline] = useState<FormState>(() => initialState(entrada));
  const [form, setForm] = useState<FormState>(() => initialState(entrada));
  const [errors, setErrors] = useState<Errors>({});
  const [generalError, setGeneralError] = useState('');
  const [saved, setSaved] = useState(justCreated);
  const [deleting, setDeleting] = useState(false);

  const [createEntrada, { isLoading: creating }] = useCreateEntradaMutation();
  const [updateEntrada, { isLoading: updating }] = useUpdateEntradaMutation();
  const [deleteEntrada] = useDeleteEntradaMutation();
  const saving = creating || updating;

  const input = toInput(form);
  const baseInput = toInput(baseline);
  const changed = API_KEYS.filter((key) => canonical(input[key]) !== canonical(baseInput[key]));
  const dirty = stored === null || changed.length > 0;

  /** Cambia un dato y borra sus errores (los de toda la lista, porque los índices se corren). */
  const set = <K extends FormKey>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    const path = API_KEY[key];
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([found]) => found !== path && !found.startsWith(`${path}.`))),
    );
    setSaved(false);
  };

  const blockLayout = (key: ApiKey) => (event: LayoutChangeEvent) => {
    blockY.current[key] = event.nativeEvent.layout.y;
  };

  /** Muestra los errores y baja hasta el primero. */
  const showErrors = (found: Errors) => {
    setErrors(found);
    const first = ORDER.find((key) => Object.keys(found).some((path) => path === key || path.startsWith(`${key}.`)));
    const y = first ? blockY.current[first] : undefined;
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(y - 16, 0), animated: true });
  };

  const handleSave = async () => {
    setGeneralError('');
    const found = validate(form, stored !== null);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    try {
      if (stored) {
        // PATCH: solo lo que cambió. Cada campo va entero (listas completas).
        const cambios: ActualizarEntradaInput = {};
        for (const key of changed) pick(cambios, input, key);
        if (Object.keys(cambios).length === 0) return;
        const result = await updateEntrada({ id: stored.id, cambios }).unwrap();
        const next = initialState(result);
        setStored(result);
        setBaseline(next);
        setForm(next);
        setSaved(true);
      } else {
        const result = await createEntrada(input).unwrap();
        // Queda abierta, ya guardada, para seguir escribiendo.
        router.replace({ pathname: '/admin/blog/[id]', params: { id: result.id, nueva: '1' } });
      }
    } catch (saveError) {
      const fieldErrors = blogFormErrors(saveError);
      if (fieldErrors && Object.keys(fieldErrors).length > 0) {
        const { '': general, ...rest } = fieldErrors;
        showErrors(rest);
        if (general) setGeneralError(general);
      } else {
        setGeneralError(getApiErrorMessage(saveError));
      }
    }
  };

  const handleDelete = async () => {
    if (!stored) return;
    setGeneralError('');
    const check = await confirmWithFingerprint('Confirmá con tu huella para borrar esta entrada');
    if (check !== 'ok') {
      setGeneralError(FINGERPRINT_ERROR[check]);
      return;
    }
    setDeleting(true);
    try {
      await deleteEntrada(stored.id).unwrap();
      router.back();
    } catch (deleteError) {
      setGeneralError(getApiErrorMessage(deleteError));
      setDeleting(false);
    }
  };

  const statusText = saving
    ? 'guardando…'
    : stored === null
      ? 'entrada nueva · sin guardar'
      : changed.length > 0
        ? `${changed.length} ${changed.length === 1 ? 'cambio' : 'cambios'} sin guardar`
        : saved
          ? '✓ guardado'
          : 'sin cambios';
  const saveDisabled = saving || deleting || !dirty;

  const paragraphs = parrafos(form.contenido);
  const hiddenParagraphs = paragraphs.length - PREVIEW_PARAGRAPHS;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.promptRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver al blog"
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <ChevronLeft size={20} strokeWidth={2} color={colors.blogTextMuted} />
          </Pressable>
          <Text style={styles.prompt} numberOfLines={1}>
            <Text style={styles.path}>{`~/rr-dev/blog/${stored?.slug ?? 'nueva'}`}</Text>
            <Text style={styles.symbol}> $</Text>
          </Text>
          <BlinkingCursor />
        </View>
        <MetaLine entrada={stored} />
      </View>

      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View onLayout={blockLayout('portada')}>
          <CoverField
            value={form.portada}
            onChange={(portada) => set('portada', portada)}
            errors={{ url: errors['portada.url'], alt: errors['portada.alt'] ?? errors.portada }}
          />
        </View>

        <View onLayout={blockLayout('titulo')}>
          <InlineField
            label="título"
            value={form.titulo}
            onChange={(titulo) => set('titulo', titulo)}
            maxLength={LIMITES_BLOG.titulo}
            variant="title"
            counter
            lines={2}
            singleParagraph
            placeholder="ej. Lancé mi nueva app"
            error={errors.titulo}
          />
        </View>

        <View onLayout={blockLayout('slug')}>
          <InlineField
            label="slug"
            note={stored ? undefined : 'se arma del título'}
            value={form.slug}
            onChange={(slug) => set('slug', slug)}
            maxLength={LIMITES_BLOG.slug}
            variant="mono"
            placeholder="minúsculas-y-guiones"
            emptyText="vacío: lo arma el servidor al guardar"
            display={
              <Text style={styles.slug}>
                {`/blog/${form.slug} `}
                <Text style={styles.slugEdit}>editar</Text>
              </Text>
            }
            error={errors.slug}
          />
        </View>

        <View onLayout={blockLayout('resumen')}>
          <InlineField
            label="resumen"
            value={form.resumen}
            onChange={(resumen) => set('resumen', resumen)}
            maxLength={LIMITES_BLOG.resumen}
            variant="lead"
            counter
            lines={3}
            singleParagraph
            placeholder="Una o dos frases: se ven en el listado"
            error={errors.resumen}
          />
        </View>

        <View onLayout={blockLayout('contenido')}>
          <InlineField
            label="contenido"
            note={notaParrafos(form.contenido)}
            value={form.contenido}
            onChange={(contenido) => set('contenido', contenido)}
            maxLength={LIMITES_BLOG.contenido}
            variant="body"
            counter
            lines={12}
            placeholder="Texto plano. Dejá una línea en blanco entre párrafos."
            emptyText="sin escribir"
            openHint="abrir editor ›"
            display={
              <View style={styles.paragraphs}>
                {paragraphs.slice(0, PREVIEW_PARAGRAPHS).map((parrafo, index) => (
                  <Text key={index} style={styles.paragraph}>
                    {parrafo}
                  </Text>
                ))}
                {hiddenParagraphs > 0 ? (
                  <Text style={styles.more}>{`… ${hiddenParagraphs} ${hiddenParagraphs === 1 ? 'párrafo' : 'párrafos'} más`}</Text>
                ) : null}
              </View>
            }
            error={errors.contenido}
          />
        </View>

        <View style={styles.rule} />

        <View onLayout={blockLayout('etiquetas')}>
          <TagsField
            value={form.etiquetas}
            onChange={(etiquetas) => set('etiquetas', etiquetas)}
            error={errors.etiquetas ?? Object.entries(errors).find(([path]) => path.startsWith('etiquetas.'))?.[1]}
          />
        </View>

        <View onLayout={blockLayout('galeria')}>
          <GalleryField
            items={form.galeria}
            onChange={(galeria) => set('galeria', galeria)}
            errorsFor={(index) => itemErrors(errors, 'galeria', index)}
            error={errors.galeria}
          />
        </View>

        <View onLayout={blockLayout('documentos')}>
          <DocumentsField
            items={form.documentos}
            onChange={(documentos) => set('documentos', documentos)}
            errorsFor={(index) => itemErrors(errors, 'documentos', index)}
            error={errors.documentos}
          />
        </View>

        {stored ? (
          <>
            <View style={styles.rule} />
            <View style={styles.dangerZone}>
              <Pressable
                onPress={handleDelete}
                disabled={deleting || saving}
                accessibilityRole="button"
                accessibilityState={{ disabled: deleting || saving }}
                style={({ pressed }) => [styles.deleteButton, (deleting || saving) && styles.disabled, pressed && styles.pressed]}>
                <Text style={styles.deleteLabel}>{deleting ? 'borrando…' : 'borrar entrada'}</Text>
              </Pressable>
              <Text style={styles.note}>pide huella · no borra los archivos de cloudinary</Text>
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 16 }]}>
        {generalError ? <Text style={styles.generalError}>{`✗ ${generalError}`}</Text> : null}
        <FieldError message={errors.estado} />
        <View style={styles.barRow}>
          <SquareSwitch
            value={form.publicado}
            onChange={(publicado) => set('publicado', publicado)}
            accessibilityLabel="Publicada"
          />
          <View style={styles.barText}>
            <Text style={styles.barState}>{form.publicado ? 'publicada' : 'borrador'}</Text>
            <Text style={styles.barStatus} numberOfLines={1}>
              {statusText}
            </Text>
          </View>
          <Pressable
            onPress={handleSave}
            disabled={saveDisabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: saveDisabled }}
            style={({ pressed }) => [styles.save, saveDisabled && styles.disabled, pressed && styles.pressed]}>
            <Text style={styles.saveLabel}>{saving ? 'guardando…' : 'guardar'}</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

/** `○ borrador · creada 29 oct 2026 · nunca publicada` · `● publicada · 30 oct 2026` */
function MetaLine({ entrada }: { entrada: Entrada | null }) {
  if (!entrada) return <Text style={styles.meta}>○ borrador · sin guardar</Text>;
  if (entrada.estado === 'publicado') {
    return (
      <Text style={styles.meta}>
        <Text style={styles.metaPublished}>● publicada</Text>
        {entrada.publicadoEn ? ` · ${formatFecha(entrada.publicadoEn)}` : ''}
      </Text>
    );
  }
  const publicacion = entrada.publicadoEn ? `se publicó el ${formatFecha(entrada.publicadoEn)}` : 'nunca publicada';
  return <Text style={styles.meta}>{`○ borrador · creada ${formatFecha(entrada.createdAt)} · ${publicacion}`}</Text>;
}

function StatusScreen({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[styles.screen, styles.statusScreen, { paddingTop: insets.top + 8 }]}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Volver al blog"
        hitSlop={8}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <ChevronLeft size={20} strokeWidth={2} color={colors.blogTextMuted} />
      </Pressable>
      <Text style={styles.statusMessage}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.blogBackground,
  },
  statusScreen: {
    paddingHorizontal: 24,
    gap: 16,
  },
  statusMessage: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.blogTextMuted,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.blogRule,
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
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
  path: {
    color: colors.blogAccent,
  },
  symbol: {
    color: colors.blogTextMuted,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 16,
    color: colors.blogTextMuted,
  },
  metaPublished: {
    color: colors.blogAccent,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 26,
  },
  slug: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.blogTextSoft,
  },
  slugEdit: {
    color: colors.blogAccent,
  },
  paragraphs: {
    gap: 10,
  },
  paragraph: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 26,
    color: colors.blogText,
  },
  more: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  rule: {
    height: 1,
    backgroundColor: colors.blogRule,
  },
  dangerZone: {
    gap: 6,
  },
  deleteButton: {
    height: 44,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blogDangerBorder,
  },
  deleteLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.blogDanger,
  },
  note: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  bar: {
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.blogRule,
    backgroundColor: colors.blogBar,
  },
  generalError: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.blogDanger,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  barText: {
    flex: 1,
    gap: 2,
  },
  barState: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.blogText,
  },
  barStatus: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  save: {
    height: 44,
    paddingHorizontal: 22,
    justifyContent: 'center',
    backgroundColor: colors.blogAccent,
  },
  disabled: {
    opacity: 0.4,
  },
  saveLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.blogBackground,
  },
});
