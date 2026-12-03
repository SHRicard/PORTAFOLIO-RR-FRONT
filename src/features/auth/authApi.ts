import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { env } from '@/config/env';
import { signedOut } from '@/features/auth/authSlice';
import { clearSession } from '@/features/auth/secure-session';
import type { RootState } from '@/store/store';

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

interface LoginData {
  token: string;
}

/** Sin respuesta en este tiempo, el pedido falla con TIMEOUT_ERROR en vez de quedar colgado. */
const REQUEST_TIMEOUT_MS = 15_000;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiUrl,
  timeout: REQUEST_TIMEOUT_MS,
  prepareHeaders: (headers, { getState }) => {
    const { token } = (getState() as RootState).auth;
    if (token) headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Un 401 con el panel abierto significa que el JWT venció: se borra la sesión y vuelve al login. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401 && (api.getState() as RootState).auth.status === 'unlocked') {
    await clearSession();
    api.dispatch(signedOut());
  }
  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  endpoints: (build) => ({
    loginWithGoogle: build.mutation<string, { idToken: string }>({
      query: (body) => ({ url: '/users/google', method: 'POST', body }),
      transformResponse: (response: ApiResponse<LoginData>) => response.data.token,
    }),
  }),
});

export const { useLoginWithGoogleMutation } = authApi;

function hasMessage(value: unknown): value is { message: string } {
  return typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string';
}

function isFieldError(value: unknown): value is { campo: string; mensaje: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'campo' in value &&
    typeof value.campo === 'string' &&
    'mensaje' in value &&
    typeof value.mensaje === 'string'
  );
}

/**
 * `details` de un 400 del back como { campo: mensaje } (ej. { "galeria.1.alt": "Este campo es obligatorio" }).
 * Si un campo trae varios mensajes, queda el primero. Devuelve null si el error no trae `details`.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> | null {
  if (typeof error !== 'object' || error === null || !('data' in error)) return null;
  const { data } = error;
  if (typeof data !== 'object' || data === null || !('details' in data) || !Array.isArray(data.details)) {
    return null;
  }
  const errors: Record<string, string> = {};
  for (const detail of data.details) {
    if (isFieldError(detail)) errors[detail.campo] ??= detail.mensaje;
  }
  return errors;
}

/** El `message` del back, si vino (sirve para errores sin `details`, como un 409). */
export function getApiMessage(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('data' in error)) return null;
  return hasMessage(error.data) ? error.data.message : null;
}

/** Mensaje corto para la terminal a partir del error de `unwrap()` (FetchBaseQueryError o SerializedError). */
export function getApiErrorMessage(error: unknown): string {
  if (typeof error !== 'object' || error === null) return 'error desconocido';
  if ('status' in error) {
    if (error.status === 'FETCH_ERROR') return 'sin conexión con el servidor';
    if (error.status === 'TIMEOUT_ERROR') return 'el servidor tardó demasiado';
    if ('data' in error && hasMessage(error.data)) return error.data.message.toLowerCase();
    return `el servidor respondió ${String(error.status)}`;
  }
  return hasMessage(error) ? error.message : 'error desconocido';
}
