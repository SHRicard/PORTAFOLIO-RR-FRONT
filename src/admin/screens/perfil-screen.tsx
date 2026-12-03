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
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlinkingCursor } from '@/admin/components/blinking-cursor';
import { ChipsField } from '@/admin/components/perfil/chips-field';
import { FieldError, FieldLabel, LabeledInput } from '@/admin/components/perfil/field-parts';
import { InlineField } from '@/admin/components/perfil/inline-field';
import type { ItemErrors } from '@/admin/components/perfil/inline-list';
import {
  DatosCuriososEditor,
  HabilidadesEditor,
  IdiomasEditor,
  RedesEditor,
} from '@/admin/components/perfil/list-editors';
import { ManSection } from '@/admin/components/perfil/man-section';
import { OptionPicker, type Option } from '@/admin/components/perfil/option-picker';
import { SectionIndex, type IndexItem } from '@/admin/components/perfil/section-index';
import { SwitchRow } from '@/admin/components/perfil/switch-row';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { getApiErrorMessage, getApiFieldErrors } from '@/features/auth/authApi';
import {
  LIMITES_PERFIL,
  useGetPerfilQuery,
  useSavePerfilMutation,
  useUpdatePerfilMutation,
  type ActualizarPerfilInput,
  type DatoCurioso,
  type GuardarPerfilInput,
  type Habilidad,
  type Idioma,
  type Modalidad,
  type Perfil,
  type Red,
} from '@/features/perfil/perfilApi';
import {
  CORREO_PATTERN,
  MENSAJES,
  TELEFONO_PATTERN,
  URL_PATTERN,
  validarDatoCurioso,
  validarHabilidad,
  validarIdioma,
  validarRed,
} from '@/features/perfil/validacion';

type SectionKey = 'identidad' | 'bio' | 'contacto' | 'skills' | 'idiomas' | 'extras' | 'medios';

const SECTIONS: readonly { key: SectionKey; label: string }[] = [
  { key: 'identidad', label: 'identidad' },
  { key: 'bio', label: 'bio' },
  { key: 'contacto', label: 'contacto' },
  { key: 'skills', label: 'skills' },
  { key: 'idiomas', label: 'idiomas' },
  { key: 'extras', label: 'extras' },
  { key: 'medios', label: 'medios' },
];

/** Cuánto antes del título de una sección ya se la marca como activa en el índice. */
const ACTIVE_OFFSET = 24;

const MODALIDAD_OPTIONS: readonly Option<Modalidad>[] = [
  { key: 'remoto', label: 'remoto' },
  { key: 'hibrido', label: 'híbrido' },
  { key: 'presencial', label: 'presencial' },
];

type FormState = {
  nombreVisible: string;
  rol: string;
  frase: string;
  ciudad: string;
  pais: string;
  modalidad: Modalidad | null;
  disponible: boolean;
  disponibilidadTexto: string;
  bioCorta: string;
  bioLarga: string;
  correo: string;
  /** "" = sin teléfono */
  telefono: string;
  whatsapp: boolean;
  redes: Red[];
  mensaje: string;
  abiertoA: string[];
  tiempoRespuesta: string;
  horario: string;
  /** "" = sin link */
  agenda: string;
  habilidades: Habilidad[];
  idiomas: Idioma[];
  datosCuriosos: DatoCurioso[];
  /** "" = todavía no se subió */
  fotoUrl: string;
  fotoAlt: string;
  cvUrl: string;
};

type FormKey = keyof FormState;
type ApiKey = keyof GuardarPerfilInput;

/** Errores con la ruta completa del campo, como los manda el back (`contacto.redes.0.url`). */
type Errors = Record<string, string>;

/** A qué campo del back va cada dato del formulario, y dónde caen sus errores. */
const FIELD: Record<FormKey, { api: ApiKey; path: string }> = {
  nombreVisible: { api: 'nombreVisible', path: 'nombreVisible' },
  rol: { api: 'rol', path: 'rol' },
  frase: { api: 'frase', path: 'frase' },
  ciudad: { api: 'ubicacion', path: 'ubicacion.ciudad' },
  pais: { api: 'ubicacion', path: 'ubicacion.pais' },
  modalidad: { api: 'modalidad', path: 'modalidad' },
  disponible: { api: 'disponibilidad', path: 'disponibilidad.disponible' },
  disponibilidadTexto: { api: 'disponibilidad', path: 'disponibilidad.texto' },
  bioCorta: { api: 'bioCorta', path: 'bioCorta' },
  bioLarga: { api: 'bioLarga', path: 'bioLarga' },
  correo: { api: 'contacto', path: 'contacto.correo' },
  telefono: { api: 'contacto', path: 'contacto.telefono' },
  whatsapp: { api: 'contacto', path: 'contacto.telefono' },
  redes: { api: 'contacto', path: 'contacto.redes' },
  mensaje: { api: 'contacto', path: 'contacto.mensaje' },
  abiertoA: { api: 'contacto', path: 'contacto.abiertoA' },
  tiempoRespuesta: { api: 'contacto', path: 'contacto.tiempoRespuesta' },
  horario: { api: 'contacto', path: 'contacto.horario' },
  agenda: { api: 'contacto', path: 'contacto.agenda' },
  habilidades: { api: 'habilidades', path: 'habilidades' },
  idiomas: { api: 'idiomas', path: 'idiomas' },
  datosCuriosos: { api: 'datosCuriosos', path: 'datosCuriosos' },
  fotoUrl: { api: 'foto', path: 'foto.url' },
  fotoAlt: { api: 'foto', path: 'foto.alt' },
  cvUrl: { api: 'cv', path: 'cv.url' },
};

const FORM_KEYS = Object.keys(FIELD) as FormKey[];

const SECTION_OF: Record<ApiKey, SectionKey> = {
  nombreVisible: 'identidad',
  rol: 'identidad',
  frase: 'identidad',
  ubicacion: 'identidad',
  modalidad: 'identidad',
  disponibilidad: 'identidad',
  bioCorta: 'bio',
  bioLarga: 'bio',
  contacto: 'contacto',
  habilidades: 'skills',
  idiomas: 'idiomas',
  datosCuriosos: 'extras',
  foto: 'medios',
  cv: 'medios',
};

function isApiKey(value: string): value is ApiKey {
  return value in SECTION_OF;
}

function sectionsWithErrors(errors: Errors): Set<SectionKey> {
  return new Set(
    Object.keys(errors).flatMap((path) => {
      const root = path.split('.')[0] ?? '';
      return isApiKey(root) ? [SECTION_OF[root]] : [];
    }),
  );
}

function initialState(perfil: Perfil | null): FormState {
  return {
    nombreVisible: perfil?.nombreVisible ?? '',
    rol: perfil?.rol ?? '',
    frase: perfil?.frase ?? '',
    ciudad: perfil?.ubicacion.ciudad ?? '',
    pais: perfil?.ubicacion.pais ?? '',
    modalidad: perfil?.modalidad ?? null,
    disponible: perfil?.disponibilidad.disponible ?? false,
    disponibilidadTexto: perfil?.disponibilidad.texto ?? '',
    bioCorta: perfil?.bioCorta ?? '',
    bioLarga: perfil?.bioLarga ?? '',
    correo: perfil?.contacto.correo ?? '',
    telefono: perfil?.contacto.telefono?.numero ?? '',
    whatsapp: perfil?.contacto.telefono?.whatsapp ?? false,
    redes: perfil?.contacto.redes ?? [],
    mensaje: perfil?.contacto.mensaje ?? '',
    abiertoA: perfil?.contacto.abiertoA ?? [],
    tiempoRespuesta: perfil?.contacto.tiempoRespuesta ?? '',
    horario: perfil?.contacto.horario ?? '',
    agenda: perfil?.contacto.agenda ?? '',
    habilidades: perfil?.habilidades ?? [],
    idiomas: perfil?.idiomas ?? [],
    datosCuriosos: perfil?.datosCuriosos ?? [],
    fotoUrl: perfil?.foto?.url ?? '',
    fotoAlt: perfil?.foto?.alt ?? '',
    cvUrl: perfil?.cv?.url ?? '',
  };
}

function addItemErrors<T>(errors: Errors, path: string, items: readonly T[], validateItem: (item: T) => ItemErrors) {
  items.forEach((item, index) => {
    for (const [field, message] of Object.entries(validateItem(item))) errors[`${path}.${index}.${field}`] = message;
  });
}

function validate(form: FormState): Errors {
  const errors: Errors = {};
  const required = (path: string, value: string) => {
    if (!value.trim()) errors[path] = MENSAJES.obligatorio;
  };
  required('nombreVisible', form.nombreVisible);
  required('rol', form.rol);
  required('frase', form.frase);
  required('ubicacion.ciudad', form.ciudad);
  required('ubicacion.pais', form.pais);
  required('bioCorta', form.bioCorta);
  required('bioLarga', form.bioLarga);
  if (!form.modalidad) errors.modalidad = MENSAJES.modalidad;

  const correo = form.correo.trim();
  if (!correo) errors['contacto.correo'] = MENSAJES.obligatorio;
  else if (!CORREO_PATTERN.test(correo)) errors['contacto.correo'] = MENSAJES.correo;

  const telefono = form.telefono.trim();
  if (telefono && !TELEFONO_PATTERN.test(telefono)) errors['contacto.telefono.numero'] = MENSAJES.telefono;
  else if (!telefono && form.whatsapp) errors['contacto.telefono.numero'] = MENSAJES.whatsappSinNumero;

  const agenda = form.agenda.trim();
  if (agenda && !URL_PATTERN.test(agenda)) errors['contacto.agenda'] = MENSAJES.url;

  const fotoUrl = form.fotoUrl.trim();
  if (fotoUrl && !URL_PATTERN.test(fotoUrl)) errors['foto.url'] = MENSAJES.url;
  if (fotoUrl && !form.fotoAlt.trim()) errors['foto.alt'] = MENSAJES.obligatorio;
  const cvUrl = form.cvUrl.trim();
  if (cvUrl && !URL_PATTERN.test(cvUrl)) errors['cv.url'] = MENSAJES.url;

  addItemErrors(errors, 'contacto.redes', form.redes, validarRed);
  addItemErrors(errors, 'habilidades', form.habilidades, validarHabilidad);
  addItemErrors(errors, 'idiomas', form.idiomas, validarIdioma);
  addItemErrors(errors, 'datosCuriosos', form.datosCuriosos, validarDatoCurioso);
  return errors;
}

/** El perfil completo como lo pide el back: textos recortados y lo vacío en null. */
function toInput(form: FormState, modalidad: Modalidad): GuardarPerfilInput {
  const telefono = form.telefono.trim();
  const fotoUrl = form.fotoUrl.trim();
  const fotoAlt = form.fotoAlt.trim();
  const cvUrl = form.cvUrl.trim();
  return {
    nombreVisible: form.nombreVisible.trim(),
    rol: form.rol.trim(),
    frase: form.frase.trim(),
    ubicacion: { ciudad: form.ciudad.trim(), pais: form.pais.trim() },
    modalidad,
    disponibilidad: { disponible: form.disponible, texto: form.disponibilidadTexto.trim() },
    bioCorta: form.bioCorta.trim(),
    bioLarga: form.bioLarga.trim(),
    contacto: {
      correo: form.correo.trim(),
      telefono: telefono ? { numero: telefono, whatsapp: form.whatsapp } : null,
      redes: form.redes.map((red) => ({ tipo: red.tipo, url: red.url.trim() })),
      mensaje: form.mensaje.trim(),
      abiertoA: form.abiertoA,
      tiempoRespuesta: form.tiempoRespuesta.trim(),
      horario: form.horario.trim(),
      agenda: form.agenda.trim() || null,
    },
    habilidades: form.habilidades.map((habilidad) => ({ ...habilidad, nombre: habilidad.nombre.trim() })),
    idiomas: form.idiomas.map((idioma) => ({ ...idioma, idioma: idioma.idioma.trim() })),
    datosCuriosos: form.datosCuriosos.map((dato) => ({ ...dato, titulo: dato.titulo.trim(), valor: dato.valor.trim() })),
    // Con alt y sin URL queda "pendiente": se guarda, pero el público no la ve.
    foto: fotoUrl || fotoAlt ? { url: fotoUrl || null, alt: fotoAlt } : null,
    cv: cvUrl ? { url: cvUrl } : null,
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

function pick<K extends ApiKey>(target: ActualizarPerfilInput, source: GuardarPerfilInput, key: K) {
  target[key] = source[key];
}

function paragraphNote(text: string): string | undefined {
  const count = text.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).length;
  if (count === 0) return undefined;
  return count === 1 ? '1 párrafo' : `${count} párrafos`;
}

function fotoStatus(url: string, alt: string): string {
  if (url.trim()) return '● con imagen';
  return alt.trim() ? '○ sin subir · el público no la ve' : 'sin foto';
}

export function PerfilScreen() {
  const { data, isError, error } = useGetPerfilQuery();

  // null = todavía no se creó: el formulario arranca vacío y se guarda con PUT.
  if (data !== undefined) return <PerfilForm perfil={data} />;
  return <StatusScreen message={isError ? `✗ ${getApiErrorMessage(error)}` : '> cargando…'} />;
}

function PerfilForm({ perfil }: { perfil: Perfil | null }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const sectionY = useRef<Partial<Record<SectionKey, number>>>({});

  const [baseline, setBaseline] = useState<FormState>(() => initialState(perfil));
  const [form, setForm] = useState<FormState>(baseline);
  const [exists, setExists] = useState(perfil !== null);
  const [errors, setErrors] = useState<Errors>({});
  const [generalError, setGeneralError] = useState('');
  const [saved, setSaved] = useState(false);
  const [active, setActive] = useState<SectionKey>('identidad');

  const [savePerfil, { isLoading: creating }] = useSavePerfilMutation();
  const [updatePerfil, { isLoading: updating }] = useUpdatePerfilMutation();
  const saving = creating || updating;

  const changed = FORM_KEYS.filter((key) => canonical(form[key]) !== canonical(baseline[key]));
  const dirty = !exists || changed.length > 0;
  const failing = sectionsWithErrors(errors);

  /** Cambia un dato y borra sus errores (los de toda la lista, porque los índices se corren). */
  const set = <K extends FormKey>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    const { path } = FIELD[key];
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([found]) => found !== path && !found.startsWith(`${path}.`))),
    );
    setSaved(false);
  };

  /** El error del campo o, si no tiene, el primero de lo que cuelga de él (`contacto.abiertoA.2`). */
  const errorUnder = (path: string) =>
    errors[path] ?? Object.entries(errors).find(([found]) => found.startsWith(`${path}.`))?.[1];

  /** Errores del elemento `index` de una lista, por campo (`contacto.redes.0.url` → `url`). */
  const itemErrors =
    (path: string) =>
    (index: number): ItemErrors => {
      const prefix = `${path}.${index}.`;
      return Object.fromEntries(
        Object.entries(errors).flatMap(([found, message]) =>
          found.startsWith(prefix) ? [[found.slice(prefix.length), message]] : [],
        ),
      );
    };

  const sectionLayout = (key: SectionKey) => (y: number) => {
    sectionY.current[key] = y;
  };

  const jumpTo = (key: SectionKey) => {
    const y = sectionY.current[key];
    if (y === undefined) return;
    setActive(key);
    scrollRef.current?.scrollTo({ y: Math.max(y - 12, 0), animated: true });
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    const atBottom = contentOffset.y + layoutMeasurement.height >= contentSize.height - 4;
    const current = atBottom
      ? 'medios'
      : SECTIONS.reduce<SectionKey>((found, { key }) => {
          const y = sectionY.current[key];
          return y !== undefined && y <= contentOffset.y + ACTIVE_OFFSET ? key : found;
        }, 'identidad');
    setActive(current);
  };

  const showErrors = (found: Errors) => {
    setErrors(found);
    const withErrors = sectionsWithErrors(found);
    const first = SECTIONS.find(({ key }) => withErrors.has(key));
    if (first) jumpTo(first.key);
  };

  const handleSave = async () => {
    setGeneralError('');
    const found = validate(form);
    if (Object.keys(found).length > 0 || !form.modalidad) {
      showErrors(found);
      return;
    }

    const input = toInput(form, form.modalidad);
    try {
      let result: Perfil;
      if (exists) {
        // PATCH: solo lo que cambió. Cada campo va entero (contacto completo, listas completas).
        const cambios: ActualizarPerfilInput = {};
        for (const key of new Set(changed.map((formKey) => FIELD[formKey].api))) pick(cambios, input, key);
        if (Object.keys(cambios).length === 0) return;
        result = await updatePerfil(cambios).unwrap();
      } else {
        result = await savePerfil(input).unwrap();
      }
      const next = initialState(result);
      setBaseline(next);
      setForm(next);
      setExists(true);
      setSaved(true);
    } catch (saveError) {
      const fieldErrors = getApiFieldErrors(saveError);
      if (fieldErrors && Object.keys(fieldErrors).length > 0) {
        const { '': general, ...rest } = fieldErrors;
        showErrors(rest);
        if (general) setGeneralError(general);
      } else {
        setGeneralError(getApiErrorMessage(saveError));
      }
    }
  };

  const indexItems: IndexItem<SectionKey>[] = SECTIONS.map((section) => ({
    ...section,
    hasError: failing.has(section.key),
  }));

  const statusText = saving
    ? 'guardando…'
    : !exists
      ? 'perfil nuevo · sin guardar'
      : changed.length > 0
        ? `${changed.length} ${changed.length === 1 ? 'cambio' : 'cambios'} sin guardar`
        : saved
          ? '✓ guardado'
          : 'sin cambios';
  const saveDisabled = saving || !dirty;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.promptRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <ChevronLeft size={20} strokeWidth={2} color={colors.perfTextMuted} />
          </Pressable>
          <Text style={styles.prompt}>
            <Text style={styles.path}>~/rr-dev/perfil</Text>
            <Text style={styles.symbol}> $</Text>
          </Text>
          <BlinkingCursor />
        </View>
        <View style={styles.manLine}>
          <Text style={styles.manText}>PERFIL(1)</Text>
          <Text style={styles.manText}>panel rr-dev</Text>
          <Text style={styles.manText}>PERFIL(1)</Text>
        </View>
      </View>

      <SectionIndex items={indexItems} active={active} onSelect={jumpTo} />

      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <ManSection title="IDENTIDAD" onLayoutY={sectionLayout('identidad')}>
          <InlineField
            label="nombre"
            emphasis
            inputs={[
              {
                value: form.nombreVisible,
                onChange: (value) => set('nombreVisible', value),
                maxLength: LIMITES_PERFIL.nombreVisible,
                autoCapitalize: 'words',
                error: errors.nombreVisible,
              },
            ]}
          />
          <InlineField
            label="rol"
            inputs={[
              {
                value: form.rol,
                onChange: (value) => set('rol', value),
                maxLength: LIMITES_PERFIL.rol,
                placeholder: 'ej. Desarrollador Full Stack',
                error: errors.rol,
              },
            ]}
          />
          <InlineField
            label="frase"
            counter
            inputs={[
              {
                value: form.frase,
                onChange: (value) => set('frase', value),
                maxLength: LIMITES_PERFIL.frase,
                error: errors.frase,
              },
            ]}
          />
          <InlineField
            label="ubicación"
            display={[form.ciudad.trim(), form.pais.trim()].filter(Boolean).join(', ')}
            inputs={[
              {
                label: 'ciudad',
                value: form.ciudad,
                onChange: (value) => set('ciudad', value),
                maxLength: LIMITES_PERFIL.ciudad,
                autoCapitalize: 'words',
                error: errors['ubicacion.ciudad'],
              },
              {
                label: 'país',
                value: form.pais,
                onChange: (value) => set('pais', value),
                maxLength: LIMITES_PERFIL.pais,
                autoCapitalize: 'words',
                error: errors['ubicacion.pais'],
              },
            ]}
          />
          <OptionPicker
            label="modalidad"
            accessibilityLabel="Modalidad"
            options={MODALIDAD_OPTIONS}
            value={form.modalidad}
            onChange={(value) => set('modalidad', value)}
            error={errors.modalidad}
          />
          <View style={styles.block}>
            <FieldLabel>disponibilidad</FieldLabel>
            <SwitchRow
              value={form.disponible}
              onChange={(value) => set('disponible', value)}
              accessibilityLabel="Disponible"
              onText="disponible"
              offText="no disponible"
            />
            <FieldError message={errors['disponibilidad.disponible']} />
          </View>
          <InlineField
            label="texto de disponibilidad"
            counter
            inputs={[
              {
                value: form.disponibilidadTexto,
                onChange: (value) => set('disponibilidadTexto', value),
                maxLength: LIMITES_PERFIL.disponibilidadTexto,
                lines: 3,
                error: errors['disponibilidad.texto'],
              },
            ]}
          />
        </ManSection>

        <ManSection title="BIO" onLayoutY={sectionLayout('bio')}>
          <InlineField
            label="corta"
            counter
            inputs={[
              {
                value: form.bioCorta,
                onChange: (value) => set('bioCorta', value),
                maxLength: LIMITES_PERFIL.bioCorta,
                lines: 4,
                error: errors.bioCorta,
              },
            ]}
          />
          <InlineField
            label="larga"
            note={paragraphNote(form.bioLarga)}
            counter
            previewLines={3}
            openHint={form.bioLarga ? 'abrir editor ›' : undefined}
            inputs={[
              {
                value: form.bioLarga,
                onChange: (value) => set('bioLarga', value),
                maxLength: LIMITES_PERFIL.bioLarga,
                placeholder: 'párrafos separados por una línea vacía',
                lines: 10,
                error: errors.bioLarga,
              },
            ]}
          />
        </ManSection>

        <ManSection title="CONTACTO" onLayoutY={sectionLayout('contacto')}>
          <InlineField
            label="correo"
            inputs={[
              {
                value: form.correo,
                onChange: (value) => set('correo', value),
                maxLength: LIMITES_PERFIL.correo,
                keyboardType: 'email-address',
                autoCapitalize: 'none',
                error: errors['contacto.correo'],
              },
            ]}
          />
          <InlineField
            label="teléfono"
            accessory={form.telefono.trim() && form.whatsapp ? <Text style={styles.tag}>whatsapp ✓</Text> : null}
            inputs={[
              {
                value: form.telefono,
                onChange: (value) => set('telefono', value),
                maxLength: LIMITES_PERFIL.telefono,
                keyboardType: 'phone-pad',
                placeholder: '+54 9 11 5555-1234',
                error: errors['contacto.telefono.numero'] ?? errors['contacto.telefono'],
              },
              {
                kind: 'toggle',
                label: 'tiene WhatsApp',
                value: form.whatsapp,
                onChange: (value) => set('whatsapp', value),
              },
            ]}
          />
          <RedesEditor
            items={form.redes}
            onChange={(value) => set('redes', value)}
            serverErrors={itemErrors('contacto.redes')}
            error={errors['contacto.redes']}
          />
          <InlineField
            label="mensaje"
            counter
            inputs={[
              {
                value: form.mensaje,
                onChange: (value) => set('mensaje', value),
                maxLength: LIMITES_PERFIL.mensaje,
                placeholder: 'ej. Estoy escuchando ideas…',
                lines: 3,
                error: errors['contacto.mensaje'],
              },
            ]}
          />
          <ChipsField
            label="abierto a"
            value={form.abiertoA}
            onChange={(value) => set('abiertoA', value)}
            maxItems={LIMITES_PERFIL.abiertoA}
            maxLength={LIMITES_PERFIL.largoAbiertoA}
            error={errorUnder('contacto.abiertoA')}
          />
          <InlineField
            label="tiempo de respuesta"
            inputs={[
              {
                value: form.tiempoRespuesta,
                onChange: (value) => set('tiempoRespuesta', value),
                maxLength: LIMITES_PERFIL.tiempoRespuesta,
                placeholder: 'ej. Respondo en menos de 24 h',
                error: errors['contacto.tiempoRespuesta'],
              },
            ]}
          />
          <InlineField
            label="horario"
            inputs={[
              {
                value: form.horario,
                onChange: (value) => set('horario', value),
                maxLength: LIMITES_PERFIL.horario,
                placeholder: 'ej. Lun a vie, 9 a 18 h (GMT-3)',
                error: errors['contacto.horario'],
              },
            ]}
          />
          <InlineField
            label="agenda"
            inputs={[
              {
                value: form.agenda,
                onChange: (value) => set('agenda', value),
                maxLength: LIMITES_PERFIL.url,
                keyboardType: 'url',
                autoCapitalize: 'none',
                placeholder: 'https://… (Calendly, Cal.com…)',
                error: errors['contacto.agenda'],
              },
            ]}
          />
        </ManSection>

        <ManSection
          title="HABILIDADES"
          aside={`${form.habilidades.length}/${LIMITES_PERFIL.habilidades}`}
          onLayoutY={sectionLayout('skills')}>
          <HabilidadesEditor
            items={form.habilidades}
            onChange={(value) => set('habilidades', value)}
            serverErrors={itemErrors('habilidades')}
            error={errors.habilidades}
          />
        </ManSection>

        <ManSection
          title="IDIOMAS"
          aside={`${form.idiomas.length}/${LIMITES_PERFIL.idiomas}`}
          onLayoutY={sectionLayout('idiomas')}>
          <IdiomasEditor
            items={form.idiomas}
            onChange={(value) => set('idiomas', value)}
            serverErrors={itemErrors('idiomas')}
            error={errors.idiomas}
          />
        </ManSection>

        <ManSection
          title="DATOS CURIOSOS"
          aside={`${form.datosCuriosos.length}/${LIMITES_PERFIL.datosCuriosos}`}
          onLayoutY={sectionLayout('extras')}>
          <DatosCuriososEditor
            items={form.datosCuriosos}
            onChange={(value) => set('datosCuriosos', value)}
            serverErrors={itemErrors('datosCuriosos')}
            error={errors.datosCuriosos}
          />
        </ManSection>

        <ManSection title="MEDIOS" onLayoutY={sectionLayout('medios')}>
          <View style={styles.media}>
            <FieldLabel aside={fotoStatus(form.fotoUrl, form.fotoAlt)}>foto</FieldLabel>
            <LabeledInput
              label="url"
              value={form.fotoUrl}
              onChangeText={(value) => set('fotoUrl', value)}
              maxLength={LIMITES_PERFIL.url}
              accessibilityLabel="URL de la foto"
              placeholder="https://…"
              keyboardType="url"
              mono
              error={errors['foto.url']}
            />
            <LabeledInput
              label="texto alternativo"
              value={form.fotoAlt}
              onChangeText={(value) => set('fotoAlt', value)}
              maxLength={LIMITES_PERFIL.altFoto}
              accessibilityLabel="Texto alternativo de la foto"
              placeholder="ej. Foto de perfil de…"
              error={errors['foto.alt'] ?? errors.foto}
            />
          </View>
          <View style={styles.media}>
            <FieldLabel aside={form.cvUrl.trim() ? '● con pdf' : 'sin cv'}>cv (pdf)</FieldLabel>
            <LabeledInput
              label="url"
              value={form.cvUrl}
              onChangeText={(value) => set('cvUrl', value)}
              maxLength={LIMITES_PERFIL.url}
              accessibilityLabel="URL del CV"
              placeholder="https://…"
              keyboardType="url"
              mono
              error={errors['cv.url'] ?? errors.cv}
            />
          </View>
        </ManSection>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 16 }]}>
        {generalError ? <Text style={styles.generalError}>{`✗ ${generalError}`}</Text> : null}
        <View style={styles.barRow}>
          <View style={styles.status}>
            {dirty ? <View style={styles.dot} /> : null}
            <Text style={styles.statusText}>{statusText}</Text>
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

function StatusScreen({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[styles.screen, styles.statusScreen, { paddingTop: insets.top + 8 }]}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        hitSlop={8}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <ChevronLeft size={20} strokeWidth={2} color={colors.perfTextMuted} />
      </Pressable>
      <Text style={styles.statusText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.perfBackground,
  },
  statusScreen: {
    paddingHorizontal: 24,
    gap: 16,
  },
  header: {
    paddingHorizontal: 24,
    gap: 14,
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
    color: colors.perfAccent,
  },
  symbol: {
    color: colors.perfTextMuted,
  },
  manLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  manText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.perfTextMuted,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 36,
  },
  block: {
    paddingVertical: 8,
    gap: 4,
  },
  tag: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.perfAccentBorder,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.perfAccent,
  },
  media: {
    paddingVertical: 8,
    gap: 10,
  },
  bar: {
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.perfRule,
    backgroundColor: colors.perfBar,
  },
  generalError: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: colors.perfDanger,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  status: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    backgroundColor: colors.perfAccent,
  },
  statusText: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.perfTextSoft,
  },
  save: {
    height: 44,
    paddingHorizontal: 22,
    justifyContent: 'center',
    backgroundColor: colors.perfAccent,
  },
  disabled: {
    opacity: 0.4,
  },
  saveLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.perfBackground,
  },
});
