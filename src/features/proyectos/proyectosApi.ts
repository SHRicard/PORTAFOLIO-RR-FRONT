import { authApi, getApiFieldErrors, getApiMessage } from '@/features/auth/authApi';

// Tipos de docs/PROYECTOS.md (sección 4), solo la vista del panel

export const TIPOS_PROYECTO = ['personal', 'freelance', 'empresa'] as const;
export const ESTADOS_PROYECTO = ['borrador', 'publicado', 'privado'] as const;

export type TipoProyecto = (typeof TIPOS_PROYECTO)[number];
export type EstadoProyecto = (typeof ESTADOS_PROYECTO)[number];

/** Límites del backend, para validar en el front antes de enviar */
export const LIMITES_PROYECTO = {
  titulo: 80,
  slug: 80,
  rol: 80,
  resumen: 160,
  descripcion: 5000,
  tecnologias: 60,
  largoTecnologia: 60,
  galeria: 20,
  documentos: 10,
  repositorios: 10,
  nombreRepositorio: 60,
  altImagen: 200,
  tituloDocumento: 120,
  url: 500,
} as const;

/** url: null = todavía no se subió */
export interface Imagen {
  url: string | null;
  alt: string;
}

export interface Documento {
  url: string | null;
  titulo: string;
}

export interface Repositorio {
  nombre: string;
  url: string;
}

export interface Proyecto {
  id: string;
  titulo: string;
  slug: string;
  tipo: TipoProyecto;
  rol: string;
  /** Mes, "AAAA-MM" */
  fecha: string;
  resumen: string;
  /** Párrafos separados por "\n\n" */
  descripcion: string;
  tecnologias: string[];
  repositorios: Repositorio[];
  /** galeria[0] es la portada (puede estar pendiente). Vacía = sin portada */
  galeria: Imagen[];
  documentos: Documento[];
  destacado: boolean;
  estado: EstadoProyecto;
  /** Posición en el portafolio (1 = primero) */
  orden: number;
  createdAt: string;
  updatedAt: string;
}

export interface CrearProyectoInput {
  titulo: string;
  tipo: TipoProyecto;
  rol: string;
  fecha: string;
  resumen: string;
  descripcion: string;
  slug?: string;
  tecnologias?: string[];
  repositorios?: Repositorio[];
  galeria?: Imagen[];
  documentos?: Documento[];
  destacado?: boolean;
  estado?: EstadoProyecto;
}

/** PATCH: al menos un campo. Cada campo reemplaza su valor completo (listas incluidas) */
export type ActualizarProyectoInput = Partial<CrearProyectoInput>;

/** "borrado" de Cloudinary · "en-uso" por otro recurso (no se tocó) · "externo" (no era de Cloudinary) */
export type ResultadoArchivo = 'borrado' | 'en-uso' | 'externo';

interface ListaProyectos {
  proyectos: Proyecto[];
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

/** El máximo del back por página. Alcanza para todos los proyectos de un portafolio. */
const LIMITE = 100;

export const proyectosApi = authApi.enhanceEndpoints({ addTagTypes: ['Proyectos'] }).injectEndpoints({
  // Ver logsApi.ts: sin esto, Fast Refresh deja las definiciones viejas hasta reabrir la app.
  overrideExisting: __DEV__,
  endpoints: (build) => ({
    /** Todos los proyectos (los 3 estados), en el orden del portafolio. */
    listProyectos: build.query<Proyecto[], void>({
      query: () => ({ url: '/proyectos/admin', params: { limit: LIMITE } }),
      transformResponse: (response: ApiResponse<ListaProyectos>) => response.data.proyectos,
      providesTags: ['Proyectos'],
    }),

    createProyecto: build.mutation<Proyecto, CrearProyectoInput>({
      query: (body) => ({ url: '/proyectos', method: 'POST', body }),
      transformResponse: (response: ApiResponse<{ proyecto: Proyecto }>) => response.data.proyecto,
      invalidatesTags: ['Proyectos'],
    }),

    updateProyecto: build.mutation<Proyecto, { id: string; cambios: ActualizarProyectoInput }>({
      query: ({ id, cambios }) => ({ url: `/proyectos/${id}`, method: 'PATCH', body: cambios }),
      transformResponse: (response: ApiResponse<{ proyecto: Proyecto }>) => response.data.proyecto,
      invalidatesTags: ['Proyectos'],
    }),

    deleteProyecto: build.mutation<string, string>({
      query: (id) => ({ url: `/proyectos/${id}`, method: 'DELETE' }),
      transformResponse: (response: ApiResponse<{ id: string }>) => response.data.id,
      invalidatesTags: ['Proyectos'],
    }),

    /** Saca una foto de la galería y la borra de Cloudinary (salvo que otro recurso la use). */
    deleteImagen: build.mutation<{ proyecto: Proyecto; archivo: ResultadoArchivo }, { id: string; url: string }>({
      query: ({ id, url }) => ({ url: `/proyectos/${id}/galeria`, method: 'DELETE', body: { url } }),
      transformResponse: (response: ApiResponse<{ proyecto: Proyecto; archivo: ResultadoArchivo }>) => response.data,
      invalidatesTags: ['Proyectos'],
    }),

    /**
     * Guarda el orden nuevo: hay que mandar TODOS los ids.
     * La lista se reordena al instante; si el back falla, vuelve como estaba.
     */
    reorderProyectos: build.mutation<Proyecto[], string[]>({
      query: (ids) => ({ url: '/proyectos/orden', method: 'PUT', body: { ids } }),
      transformResponse: (response: ApiResponse<ListaProyectos>) => response.data.proyectos,
      async onQueryStarted(ids, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          proyectosApi.util.updateQueryData('listProyectos', undefined, (draft) => {
            const byId = new Map(draft.map((proyecto) => [proyecto.id, proyecto]));
            const ordered = ids.flatMap((id) => byId.get(id) ?? []);
            if (ordered.length === draft.length) return ordered;
          }),
        );
        try {
          const { data } = await queryFulfilled;
          // La respuesta trae todo renumerado 1, 2, 3...
          dispatch(proyectosApi.util.updateQueryData('listProyectos', undefined, () => data));
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const {
  useListProyectosQuery,
  useCreateProyectoMutation,
  useUpdateProyectoMutation,
  useDeleteProyectoMutation,
  useDeleteImagenMutation,
  useReorderProyectosMutation,
} = proyectosApi;

/**
 * Errores del back para el formulario, con la ruta completa del campo (`galeria.1.alt`).
 * Los errores de slug sin `details` (409 repetido, "admin" reservado…) van a `slug`.
 * Devuelve null si no es un error de validación.
 */
export function formErrorsFrom(error: unknown): Record<string, string> | null {
  const details = getApiFieldErrors(error);
  if (details) return details;
  const message = getApiMessage(error);
  if (message && /slug/i.test(message)) return { slug: message };
  return null;
}
