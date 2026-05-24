export interface Proveedor {
  id: number;
  nombre: string;
  telefono: string;
  ciudad: string;
  productos?: ProductoDeProveedor[];
}

export interface CrearProveedorDto {
  nombre: string;
  telefono: string;
  ciudad: string;
}

export interface ProductoDeProveedor {
  productoId:  number;
  proveedorId: number;
  producto?: {
    id:     number;
    nombre: string;
    codigo: string;
  };
}