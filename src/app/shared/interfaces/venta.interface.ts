import { Producto } from './producto.interface';
import { Cliente } from './cliente.interface';

export interface ItemVenta {
  productoId: number;
  cantidad: number;
}

export interface DetalleVenta {
  id: number;
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  impuesto: number;
  subtotal: number;
  totalImpuesto: number;
  total: number;
  producto?: Producto;
}

export interface Venta {
  id: number;
  clienteId: number;
  subtotal: number;
  totalImpuesto: number;
  total: number;
  fecha: string;
  cliente?: Cliente;
  detalles?: DetalleVenta[];
}

export interface ResumenVenta {
  ventaId: number;
  fecha: string;
  cliente: {
    cedula: string;
    nombre: string;
    telefono: string;
    correo: string;
  };
  productos: {
    codigo: string;
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    impuestoPorUnidad: number;
    subtotal: number;
    totalImpuesto: number;
    total: number;
  }[];
  resumen: {
    subtotal: number;
    totalImpuesto: number;
    total: number;
  };
}