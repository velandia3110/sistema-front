export interface Cliente {
  id: number;
  cedula: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
}

export interface CrearClienteDto {
  cedula: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
}