export interface Proveedor {
  id: number;
  nombre: string;
  telefono: string;
  ciudad: string;
}

export interface CrearProveedorDto {
  nombre: string;
  telefono: string;
  ciudad: string;
}