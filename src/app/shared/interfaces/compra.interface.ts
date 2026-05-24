import { Proveedor } from './proveedor.interface';
import { Producto } from './producto.interface';

export interface ItemCompra {
  productoId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface DetalleCompra {
  id: number;
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  producto?: Producto;
}

export interface Compra {
  id: number;
  proveedorId: number;
  subtotal: number;
  total: number;
  fecha: string;
  proveedor?: Proveedor;
  detalles?: DetalleCompra[];
}