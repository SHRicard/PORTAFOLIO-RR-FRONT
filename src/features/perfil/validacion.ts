import type { DatoCurioso, Habilidad, Idioma, Red } from '@/features/perfil/perfilApi';

// Las mismas reglas que el back (docs/PERFIL.md), para avisar antes de enviar.

export const URL_PATTERN = /^https:\/\/\S+$/;
/** + y código de país, para que funcione wa.me */
export const TELEFONO_PATTERN = /^\+[0-9][0-9\s\-()]{5,24}$/;
export const CORREO_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MENSAJES = {
  obligatorio: 'Este campo es obligatorio',
  url: 'URL inválida: tiene que empezar con https://',
  telefono: 'Teléfono inválido: usá el formato internacional, por ejemplo +54 9 11 5555-1234',
  whatsappSinNumero: 'Cargá el número para marcar WhatsApp',
  correo: 'Correo electrónico inválido',
  modalidad: 'Elegí una modalidad',
} as const;

type Errores = Record<string, string>;

export function validarRed(red: Red): Errores {
  return URL_PATTERN.test(red.url.trim()) ? {} : { url: MENSAJES.url };
}

export function validarHabilidad(habilidad: Habilidad): Errores {
  return habilidad.nombre.trim() ? {} : { nombre: MENSAJES.obligatorio };
}

export function validarIdioma(idioma: Idioma): Errores {
  return idioma.idioma.trim() ? {} : { idioma: MENSAJES.obligatorio };
}

export function validarDatoCurioso(dato: DatoCurioso): Errores {
  const errores: Errores = {};
  if (!dato.titulo.trim()) errores.titulo = MENSAJES.obligatorio;
  if (!dato.valor.trim()) errores.valor = MENSAJES.obligatorio;
  return errores;
}
