import { rrDev } from '@/themes/rr-dev';
import type { Template } from '@/themes/types';

/** Todos los templates, en el orden en que se listan en el panel. */
export const TEMPLATES: readonly Template[] = [rrDev];

/** El que se usa cuando perfil.vista es null o un id que el front no conoce. */
export const TEMPLATE_POR_DEFECTO: Template = rrDev;

export function resolverTemplate(vista: string | null | undefined): Template {
  return TEMPLATES.find((template) => template.id === vista) ?? TEMPLATE_POR_DEFECTO;
}
