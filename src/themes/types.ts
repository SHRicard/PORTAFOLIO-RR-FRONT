import type { ComponentType, ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';

/** Contrato común de los templates de la web pública. */
export interface Template {
  /** Lo que se guarda en perfil.vista: minúsculas y números separados por "." o "-", hasta 40. */
  id: string;
  /** Nombre visible en el panel. */
  nombre: string;
  /** null = no se muestra. */
  descripcion: string | null;
  /** Captura de la web con este template. null = todavía sin diseño. */
  preview: ImageSourcePropType | null;
  /** Contenedor raíz de la web pública: pone el fondo del template. */
  Pagina: ComponentType<{ children?: ReactNode }>;
}
