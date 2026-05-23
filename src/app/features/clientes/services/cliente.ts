import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { Cliente, CrearClienteDto } from '../../../shared/interfaces/cliente.interface';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private path = '/clientes';
  constructor(private api: ApiService) {}

  listar()                     { return this.api.get<Cliente[]>(this.path); }
  obtener(id: number)          { return this.api.get<Cliente>(`${this.path}/${id}`); }
  crear(dto: CrearClienteDto)  { return this.api.post<Cliente>(this.path, dto); }
  actualizar(id: number, dto: Partial<CrearClienteDto>) {
    return this.api.put<Cliente>(`${this.path}/${id}`, dto);
  }
  eliminar(id: number)         { return this.api.delete<void>(`${this.path}/${id}`); }
}