import { Producto } from './producto.interface';
import { Cliente }  from './cliente.interface';

// ── Payload para crear venta ───────────────────────────────────
export interface ItemVenta {
  productoId: number;
  cantidad:   number;
}

export interface CrearVentaDto {
  clienteId: number;
  productos: ItemVenta[];   // exactamente como el backend espera
}

// ── Respuesta del backend ──────────────────────────────────────
export interface DetalleVenta {
  id:            number;
  productoId:    number;
  cantidad:      number;
  precioUnitario: number;
  impuesto:      number;
  subtotal:      number;
  totalImpuesto: number;
  total:         number;
  producto?:     Producto;
}

export interface Venta {
  id:            number;
  clienteId:     number;
  subtotal:      number;
  totalImpuesto: number;
  total:         number;
  fecha:         string;
  cliente?:      Cliente;
  detalles?:     DetalleVenta[];
}

export interface ResumenVentaDTO {
  cliente: {
    cedula:   string;
    nombre:   string;
    telefono: string;
    correo:   string;
  };
  productos: {
    codigo:            string;
    nombre:            string;
    cantidad:          number;
    precioUnitario:    number;
    impuestoPorUnidad: number;
    subtotal:          number;
    totalImpuesto:     number;
    total:             number;
  }[];
  resumenValores: {
    ventaId:       number;   
    subtotal:      number;
    totalImpuesto: number;
    total:         number;
  };
}