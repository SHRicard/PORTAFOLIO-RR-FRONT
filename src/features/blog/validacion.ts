export const URL_PATTERN = /^https:\/\/\S+$/;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** El back lo usa para sus rutas: ninguna entrada puede llamarse así. */
export const SLUG_RESERVADO = 'admin';

export const MENSAJES = {
  obligatorio: 'Este campo es obligatorio',
  url: 'URL inválida: tiene que empezar con https://',
  slug: 'Solo minúsculas, números y guiones',
  slugReservado: 'El slug "admin" está reservado',
} as const;

/** Una imagen en el formulario. `url: ""` = todavía sin URL (el público no la ve). */
export type ImagenForm = {
  url: string;
  alt: string;
};

/** Un PDF en el formulario. `url: ""` = todavía sin URL. */
export type DocumentoForm = {
  url: string;
  titulo: string;
};

function validarUrl(url: string, errors: Record<string, string>) {
  if (url.trim() && !URL_PATTERN.test(url.trim())) errors.url = MENSAJES.url;
}

/** Errores por campo (`url`, `alt`) de una imagen de la galería o de la portada. */
export function validarImagen(imagen: ImagenForm): Record<string, string> {
  const errors: Record<string, string> = {};
  validarUrl(imagen.url, errors);
  if (!imagen.alt.trim()) errors.alt = MENSAJES.obligatorio;
  return errors;
}

/** Errores por campo (`url`, `titulo`) de un documento. */
export function validarDocumento(documento: DocumentoForm): Record<string, string> {
  const errors: Record<string, string> = {};
  validarUrl(documento.url, errors);
  if (!documento.titulo.trim()) errors.titulo = MENSAJES.obligatorio;
  return errors;
}
