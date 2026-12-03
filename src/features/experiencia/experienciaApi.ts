import { authApi, getApiFieldErrors, getApiMessage } from '@/features/auth/authApi';

// Tipos de docs/EXPERIENCIA.md (sección 4)

/** Mes en formato AAAA-MM, ej. "2022-11" */
export type FechaMes = string;

export type Modalidad = 'remoto' | 'hibrido' | 'presencial';

export const MODALIDADES: readonly Modalidad[] = ['remoto', 'hibrido', 'presencial'];

/** Etiquetas para mostrar (el valor guardado no lleva tilde) */
export const ETIQUETA_MODALIDAD: Record<Modalidad, string> = {
  remoto: 'Remoto',
  hibrido: 'Híbrido',
  presencial: 'Presencial',
};

export interface Experiencia {
  id: string;
  empresa: string;
  puesto: string;
  desde: FechaMes;
  /** null = trabajo actual */
  hasta: FechaMes | null;
  /** "" si no se cargó */
  ubicacion: string;
  modalidad: Modalidad;
  /** "" si no se cargó. Texto plano: puede traer párrafos separados por "\n\n" */
  descripcion: string;
  logros: string[];
  tecnologias: string[];
  /** false = oculto */
  publicado: boolean;
  createdAt: string;
  updatedAt: string;
}

/** POST /experiencia */
export interface CrearExperienciaInput {
  empresa: string;
  puesto: string;
  desde: FechaMes;
  hasta?: FechaMes | null;
  ubicacion?: string;
  modalidad: Modalidad;
  descripcion?: string;
  logros?: string[];
  tecnologias?: string[];
  publicado?: boolean;
}

/** PATCH /experiencia/:id: solo lo que cambia. Las listas se reemplazan completas */
export type ActualizarExperienciaInput = Partial<CrearExperienciaInput>;

interface Paginacion {
  page: number;
  limit: number;
  total: number;
  paginas: number;
}

interface ListaExperiencia {
  experiencia: Experiencia[];
  paginacion: Paginacion;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

/** El máximo que acepta el back. Alcanza de sobra para una lista de trabajos: se pide todo de una vez. */
const LIMITE = 100;

export const experienciaApi = authApi.enhanceEndpoints({ addTagTypes: ['Experiencia'] }).injectEndpoints({
  // Ver logsApi.ts: sin esto, Fast Refresh deja las definiciones viejas hasta reabrir la app.
  overrideExisting: __DEV__,
  endpoints: (build) => ({
    /** Todos los trabajos (visibles y ocultos), del más reciente al más viejo según `desde`. */
    listExperiencia: build.query<Experiencia[], void>({
      query: () => ({ url: '/experiencia/admin', params: { limit: LIMITE } }),
      transformResponse: (response: ApiResponse<ListaExperiencia>) => response.data.experiencia,
      providesTags: ['Experiencia'],
    }),

    createExperiencia: build.mutation<Experiencia, CrearExperienciaInput>({
      query: (body) => ({ url: '/experiencia', method: 'POST', body }),
      transformResponse: (response: ApiResponse<{ experiencia: Experiencia }>) => response.data.experiencia,
      invalidatesTags: ['Experiencia'],
    }),

    updateExperiencia: build.mutation<Experiencia, { id: string; cambios: ActualizarExperienciaInput }>({
      query: ({ id, cambios }) => ({ url: `/experiencia/${id}`, method: 'PATCH', body: cambios }),
      transformResponse: (response: ApiResponse<{ experiencia: Experiencia }>) => response.data.experiencia,
      invalidatesTags: ['Experiencia'],
    }),

    /** Borra para siempre. Devuelve el id borrado. */
    deleteExperiencia: build.mutation<string, string>({
      query: (id) => ({ url: `/experiencia/${id}`, method: 'DELETE' }),
      transformResponse: (response: ApiResponse<{ id: string }>) => response.data.id,
      invalidatesTags: ['Experiencia'],
    }),
  }),
});

export const {
  useListExperienciaQuery,
  useCreateExperienciaMutation,
  useUpdateExperienciaMutation,
  useDeleteExperienciaMutation,
} = experienciaApi;

const FECHAS_INVERTIDAS = 'La fecha de fin no puede ser anterior a la de inicio';

/**
 * Convierte el 400 del back en { campo: mensaje } para marcar los inputs.
 * `logros.2` se marca en `logros`. El error de fechas no trae details: va a `hasta`.
 * Devuelve null si no es un error de validación.
 */
export function formErrorsFrom(error: unknown): Record<string, string> | null {
  const details = getApiFieldErrors(error);
  if (details) {
    const errors: Record<string, string> = {};
    for (const [campo, mensaje] of Object.entries(details)) {
      const field = campo.split('.')[0] ?? '';
      errors[field] ??= mensaje;
    }
    return errors;
  }
  if (getApiMessage(error) === FECHAS_INVERTIDAS) return { hasta: FECHAS_INVERTIDAS };
  return null;
}
