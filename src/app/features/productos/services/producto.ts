import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { Producto, CrearProductoDto } from '../../../shared/interfaces/producto.interface';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private path = '/productos';
  constructor(private api: ApiService) {}

  listar()                        { return this.api.get<Producto[]>(this.path); }
  obtener(id: number)             { return this.api.get<Producto>(`${this.path}/${id}`); }
  crear(dto: CrearProductoDto)    { return this.api.post<Producto>(this.path, dto); }
  actualizar(id: number, dto: Partial<CrearProductoDto>) {
    return this.api.put<Producto>(`${this.path}/${id}`, dto);
  }
  eliminar(id: number)            { return this.api.delete<void>(`${this.path}/${id}`); }
  agregarProveedor(pId: number, provId: number) {
    return this.api.post<void>(`${this.path}/${pId}/proveedores/${provId}`, {});
  }
  subirImagen(id: number, file: File) {
    const formData = new FormData();
    formData.append('imagen', file);
    return this.api.patch<Producto>(`${this.path}/${id}/imagen`, formData);
  }
}