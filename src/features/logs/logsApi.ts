import { authApi } from '@/features/auth/authApi';

// Tipos de docs/LOGS.md (sección 4)
export interface LogAuditoria {
  id: string;
  /** Nombre de la acción ("usuario.login") o "MÉTODO /ruta" si la ruta no tiene nombre */
  accion: string;
  metodo: string;
  /** URL real sin query string, ej. "/api/users/me" */
  ruta: string;
  /** Código HTTP de la respuesta */
  estado: number;
  /** true si estado < 400 */
  exito: boolean;
  /** id del usuario, solo si la petición traía un token válido */
  usuario?: string;
  /** Valores del body que la ruta pidió guardar, ej. { correo: "ana@mail.com" } */
  detalles?: Record<string, string>;
  /** Nombres (no valores) de los campos que vinieron en el body */
  camposEnviados?: string[];
  ip?: string;
  userAgent?: string;
  duracionMs: number;
  /** Fecha ISO */
  createdAt: string;
}

export interface Paginacion {
  page: number;
  limit: number;
  total: number;
  paginas: number;
}

/** Cantidades sin filtro, para los números del selector todos / ok / errores */
export interface ResumenLogs {
  total: number;
  ok: number;
  errores: number;
}

export interface ListaLogs {
  logs: LogAuditoria[];
  paginacion: Paginacion;
  resumen: ResumenLogs;
  retencionDias: number;
}

interface LogsVaciados {
  borrados: number;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

export interface LogsFilter {
  /** true: solo los que salieron bien · false: solo errores · undefined: todos */
  exito: boolean | undefined;
}

const PAGE_SIZE = 50;

export const logsApi = authApi.enhanceEndpoints({ addTagTypes: ['Logs'] }).injectEndpoints({
  // En desarrollo, Fast Refresh vuelve a ejecutar este archivo: sin esto, RTK se queda
  // con las definiciones viejas de los endpoints y los cambios no se aplican hasta reabrir la app.
  overrideExisting: __DEV__,
  endpoints: (build) => ({
    listLogs: build.infiniteQuery<ListaLogs, LogsFilter, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: ({ paginacion }) =>
          paginacion.page < paginacion.paginas ? paginacion.page + 1 : undefined,
        // Al recargar (tirando hacia abajo o después de vaciar) se pide solo la primera página.
        refetchCachedPages: false,
      },
      query: ({ queryArg, pageParam }) => ({
        url: '/logs',
        params: { page: pageParam, limit: PAGE_SIZE, exito: queryArg.exito },
      }),
      transformResponse: (response: ApiResponse<ListaLogs>) => response.data,
      providesTags: ['Logs'],
    }),

    /** Borra todos los logs. Devuelve cuántos se borraron. */
    clearLogs: build.mutation<number, void>({
      query: () => ({ url: '/logs', method: 'DELETE' }),
      transformResponse: (response: ApiResponse<LogsVaciados>) => response.data.borrados,
      // Apenas el back confirma, las listas en caché quedan vacías (sin esperar la recarga).
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          return;
        }
        for (const filter of logsApi.util.selectCachedArgsForQuery(getState(), 'listLogs')) {
          dispatch(
            logsApi.util.updateQueryData('listLogs', filter, (draft) => {
              draft.pages = draft.pages.slice(0, 1).map((page) => ({
                ...page,
                logs: [],
                paginacion: { ...page.paginacion, total: 0, paginas: 0 },
                resumen: { total: 0, ok: 0, errores: 0 },
              }));
              draft.pageParams = draft.pageParams.slice(0, 1);
            }),
          );
        }
      },
      invalidatesTags: ['Logs'],
    }),
  }),
});

export const { useListLogsInfiniteQuery, useClearLogsMutation } = logsApi;
