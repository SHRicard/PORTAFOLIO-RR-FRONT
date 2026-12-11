import { authApi, getApiFieldErrors, getApiMessage } from '@/features/auth/authApi';

// Tipos de docs/BLOG.md (sección 4), solo la vista del panel

export const ESTADOS_ENTRADA = ['borrador', 'publicado'] as const;

export type EstadoEntrada = (typeof ESTADOS_ENTRADA)[number];

/** Límites del back, para validar en el front antes de enviar */
export const LIMITES_BLOG = {
  titulo: 120,
  slug: 80,
  resumen: 200,
  contenido: 20000,
  galeria: 20,
  documentos: 10,
  etiquetas: 10,
  largoEtiqueta: 30,
  altImagen: 200,
  tituloDocumento: 120,
  url: 500,
} as const;

/** url null = todavía no se subió. El público no la ve */
export interface ImagenEntrada {
  url: string | null;
  alt: string;
}

export interface DocumentoEntrada {
  url: string | null;
  titulo: string;
}

export interface Entrada {
  id: string;
  titulo: string;
  slug: string;
  resumen: string;
  /** Párrafos separados por una línea en blanco. Es texto: nunca HTML */
  contenido: string;
  portada: ImagenEntrada | null;
  galeria: ImagenEntrada[];
  documentos: DocumentoEntrada[];
  etiquetas: string[];
  estado: EstadoEntrada;
  /** La primera publicación. null = todavía no se publicó */
  publicadoEn: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Los listados no traen `contenido`: se pide al abrir cada entrada */
export type EntradaResumen = Omit<Entrada, 'contenido'>;

export interface CrearEntradaInput {
  titulo: string;
  /** Sin slug: el back lo arma desde el título */
  slug?: string;
  resumen: string;
  contenido: string;
  portada?: ImagenEntrada | null;
  galeria?: ImagenEntrada[];
  documentos?: DocumentoEntrada[];
  etiquetas?: string[];
  estado?: EstadoEntrada;
}

/** PATCH: al menos un campo. Cada campo reemplaza su valor completo (listas incluidas) */
export type ActualizarEntradaInput = Partial<CrearEntradaInput>;

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

interface ListaEntradas {
  entradas: EntradaResumen[];
}

interface EntradaData {
  entrada: Entrada;
}

/** El máximo del back por página. */
const LIMITE = 100;

const LISTA = { type: 'Blog', id: 'LISTA' } as const;

export const blogApi = authApi.enhanceEndpoints({ addTagTypes: ['Blog'] }).injectEndpoints({
  // Ver logsApi.ts: sin esto, Fast Refresh deja las definiciones viejas hasta reabrir la app.
  overrideExisting: __DEV__,
  endpoints: (build) => ({
    /** Todas las entradas (los 2 estados), de la creada más recientemente a la más vieja. Sin `contenido`. */
    listEntradas: build.query<EntradaResumen[], void>({
      query: () => ({ url: '/blog/admin', params: { limit: LIMITE } }),
      transformResponse: (response: ApiResponse<ListaEntradas>) => response.data.entradas,
      providesTags: [LISTA],
    }),

    /** Una entrada completa, con `contenido`. */
    getEntrada: build.query<Entrada, string>({
      query: (id) => `/blog/admin/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<EntradaData>) => response.data.entrada,
      providesTags: (_result, _error, id) => [{ type: 'Blog', id }],
    }),

    createEntrada: build.mutation<Entrada, CrearEntradaInput>({
      query: (body) => ({ url: '/blog', method: 'POST', body }),
      transformResponse: (response: ApiResponse<EntradaData>) => response.data.entrada,
      invalidatesTags: [LISTA],
      async onQueryStarted(_input, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Al abrir la entrada recién creada ya está en caché: no se vuelve a pedir.
          dispatch(blogApi.util.upsertQueryData('getEntrada', data.id, data));
        } catch {
          // El error lo muestra la pantalla con unwrap().
        }
      },
    }),

    updateEntrada: build.mutation<Entrada, { id: string; cambios: ActualizarEntradaInput }>({
      query: ({ id, cambios }) => ({ url: `/blog/${encodeURIComponent(id)}`, method: 'PATCH', body: cambios }),
      transformResponse: (response: ApiResponse<EntradaData>) => response.data.entrada,
      invalidatesTags: [LISTA],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(blogApi.util.upsertQueryData('getEntrada', id, data));
        } catch {
          // El error lo muestra la pantalla con unwrap().
        }
      },
    }),

    /** Borra la entrada. No borra sus archivos de Cloudinary. */
    deleteEntrada: build.mutation<string, string>({
      query: (id) => ({ url: `/blog/${encodeURIComponent(id)}`, method: 'DELETE' }),
      transformResponse: (response: ApiResponse<{ id: string }>) => response.data.id,
      invalidatesTags: [LISTA],
    }),
  }),
});

export const {
  useListEntradasQuery,
  useGetEntradaQuery,
  useCreateEntradaMutation,
  useUpdateEntradaMutation,
  useDeleteEntradaMutation,
} = blogApi;

/**
 * Errores del back para el formulario, con la ruta completa del campo (`galeria.1.alt`).
 * Los errores de slug sin `details` (409 repetido, "admin" reservado, título sin letras) van a `slug`.
 * Devuelve null si no es un error de validación.
 */
export function blogFormErrors(error: unknown): Record<string, string> | null {
  const details = getApiFieldErrors(error);
  if (details) return details;
  const message = getApiMessage(error);
  if (message && /slug/i.test(message)) return { slug: message };
  return null;
}
