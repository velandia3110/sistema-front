import { Categoria } from './categoria.interface';

export type TipoEmpaque = 'carton' | 'plastico' | 'otro';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  peso: number;
  cantidad: number;
  tipoEmpaque: TipoEmpaque;
  precioUnitario: number;
  categoriaId: number;
  categoria?: Categoria;
  alertaStock?: boolean;
  mensajeStock?: string | null;
}

export interface CrearProductoDto {
  codigo: string;
  nombre: string;
  peso: number;
  cantidad: number;
  tipoEmpaque: TipoEmpaque;
  precioUnitario: number;
  categoriaId: number;
  proveedorIds?: number[];
}