import { authApi } from '@/features/auth/authApi';

// Tipos de docs/PERFIL.md (sección 4), solo la vista del panel. `vista` se cambia aparte, con updateVista.

export const MODALIDADES = ['remoto', 'hibrido', 'presencial'] as const;
export const TIPOS_RED = ['github', 'linkedin', 'behance', 'dribbble', 'instagram', 'x', 'youtube', 'sitio', 'otra'] as const;
export const CATEGORIAS_HABILIDAD = ['front', 'back', 'mobile', 'base-de-datos', 'diseno', 'herramientas', 'otra'] as const;
export const NIVELES_IDIOMA = ['basico', 'intermedio', 'avanzado', 'nativo'] as const;
export const TIPOS_DATO_CURIOSO = ['profesional', 'personal'] as const;

export type Modalidad = (typeof MODALIDADES)[number];
export type TipoRed = (typeof TIPOS_RED)[number];
export type CategoriaHabilidad = (typeof CATEGORIAS_HABILIDAD)[number];
export type NivelIdioma = (typeof NIVELES_IDIOMA)[number];
export type TipoDatoCurioso = (typeof TIPOS_DATO_CURIOSO)[number];

/** Límites del backend, para validar en el front antes de enviar */
export const LIMITES_PERFIL = {
  nombreVisible: 80,
  rol: 80,
  frase: 100,
  ciudad: 80,
  pais: 80,
  disponibilidadTexto: 160,
  bioCorta: 280,
  bioLarga: 2000,
  correo: 120,
  telefono: 26,
  redes: 20,
  mensaje: 200,
  abiertoA: 10,
  largoAbiertoA: 40,
  tiempoRespuesta: 60,
  horario: 80,
  url: 500,
  habilidades: 100,
  nombreHabilidad: 50,
  idiomas: 20,
  nombreIdioma: 40,
  datosCuriosos: 30,
  tituloDato: 60,
  valorDato: 100,
  altFoto: 200,
} as const;

export interface Ubicacion {
  ciudad: string;
  pais: string;
}

export interface Disponibilidad {
  disponible: boolean;
  /** Puede venir vacío ("") */
  texto: string;
}

export interface Red {
  tipo: TipoRed;
  /** Siempre https:// */
  url: string;
}

export interface Telefono {
  /** Formato internacional, con + y código de país. Ej. "+54 9 11 5555-1234" */
  numero: string;
  whatsapp: boolean;
}

/** Siempre viene con todas las claves. Lo vacío ("", [] o null) no se muestra */
export interface Contacto {
  correo: string;
  telefono: Telefono | null;
  redes: Red[];
  mensaje: string;
  abiertoA: string[];
  tiempoRespuesta: string;
  horario: string;
  agenda: string | null;
}

export interface Habilidad {
  nombre: string;
  categoria: CategoriaHabilidad;
}

export interface Idioma {
  idioma: string;
  nivel: NivelIdioma;
}

export interface DatoCurioso {
  titulo: string;
  valor: string;
  tipo: TipoDatoCurioso;
}

/** url: null = todavía no se subió */
export interface Foto {
  url: string | null;
  alt: string;
}

export interface Cv {
  url: string | null;
}

/** Lo que devuelven GET /perfil/admin, PUT /perfil y PATCH /perfil */
export interface Perfil {
  id: string;
  nombreVisible: string;
  rol: string;
  frase: string;
  ubicacion: Ubicacion;
  modalidad: Modalidad;
  disponibilidad: Disponibilidad;
  bioCorta: string;
  bioLarga: string;
  contacto: Contacto;
  habilidades: Habilidad[];
  idiomas: Idioma[];
  datosCuriosos: DatoCurioso[];
  foto: Foto | null;
  cv: Cv | null;
  /** Id del template de la web pública. null = el de por defecto del front */
  vista: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Body de PUT /perfil (perfil completo). El panel siempre manda todo, contacto entero incluido */
export interface GuardarPerfilInput {
  nombreVisible: string;
  rol: string;
  frase: string;
  ubicacion: Ubicacion;
  modalidad: Modalidad;
  disponibilidad: Disponibilidad;
  bioCorta: string;
  bioLarga: string;
  contacto: Contacto;
  habilidades: Habilidad[];
  idiomas: Idioma[];
  datosCuriosos: DatoCurioso[];
  foto: Foto | null;
  cv: Cv | null;
}

/** PATCH: al menos un campo. Cada campo reemplaza su valor completo (objetos y listas incluidos) */
export type ActualizarPerfilInput = Partial<GuardarPerfilInput>;

interface PerfilData {
  perfil: Perfil;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
}

export const perfilApi = authApi.injectEndpoints({
  // Ver logsApi.ts: sin esto, Fast Refresh deja las definiciones viejas hasta reabrir la app.
  overrideExisting: __DEV__,
  endpoints: (build) => ({
    /** El perfil tal cual está guardado, o null si todavía no se creó (404). */
    getPerfil: build.query<Perfil | null, void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const result = await baseQuery('/perfil/admin');
        if (result.error) return result.error.status === 404 ? { data: null } : { error: result.error };
        return { data: (result.data as ApiResponse<PerfilData>).data.perfil };
      },
    }),

    /** Crea el perfil si no existe o lo reemplaza entero. */
    savePerfil: build.mutation<Perfil, GuardarPerfilInput>({
      query: (body) => ({ url: '/perfil', method: 'PUT', body }),
      transformResponse: (response: ApiResponse<PerfilData>) => response.data.perfil,
      async onQueryStarted(_input, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(perfilApi.util.upsertQueryData('getPerfil', undefined, data));
        } catch {
          // El error lo muestra la pantalla con unwrap().
        }
      },
    }),

    /** Cambia solo los campos enviados. */
    updatePerfil: build.mutation<Perfil, ActualizarPerfilInput>({
      query: (body) => ({ url: '/perfil', method: 'PATCH', body }),
      transformResponse: (response: ApiResponse<PerfilData>) => response.data.perfil,
      async onQueryStarted(_input, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(perfilApi.util.upsertQueryData('getPerfil', undefined, data));
        } catch {
          // El error lo muestra la pantalla con unwrap().
        }
      },
    }),

    /** Cambia solo el template de la web pública. 404 si el perfil todavía no existe. */
    updateVista: build.mutation<Perfil, string>({
      query: (vista) => ({ url: '/perfil', method: 'PATCH', body: { vista } }),
      transformResponse: (response: ApiResponse<PerfilData>) => response.data.perfil,
      async onQueryStarted(_vista, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(perfilApi.util.upsertQueryData('getPerfil', undefined, data));
        } catch {
          // El error lo muestra la pantalla con unwrap().
        }
      },
    }),
  }),
});

export const { useGetPerfilQuery, useSavePerfilMutation, useUpdatePerfilMutation, useUpdateVistaMutation } =
  perfilApi;
