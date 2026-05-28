import { Categoria } from './categoria.interface';

export type TipoEmpaque = 'cartón' | 'plástico' | 'otro';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  peso: number;
  cantidadAlmacenada: number;
  tipoEmpaque: TipoEmpaque;
  precioUnitario: number;
  categoriaId: number;
  categoria?: Categoria;
  alertaStock?: boolean;
  mensajeStock?: string | null;
  imagenUrl?: string;
}

export interface CrearProductoDto {
  codigo: string;
  nombre: string;
  peso: number;
  cantidadAlmacenada: number;
  tipoEmpaque: TipoEmpaque;
  precioUnitario: number;
  categoriaId: number;
  proveedorIds?: number[];
  imagenUrl?: string;
}