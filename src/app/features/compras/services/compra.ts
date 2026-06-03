import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { Compra, ItemCompra } from '../../../shared/interfaces/compra.interface';

export interface CrearCompraDto {
  proveedorId: number;
  productos: ItemCompra[];
}

@Injectable({ providedIn: 'root' })
export class CompraService {
  private path = '/compras';
  constructor(private api: ApiService) {}

  listar()             { return this.api.get<Compra[]>(this.path); }
  obtener(id: number)  { return this.api.get<Compra>(`${this.path}/${id}`); }
  crear(dto: CrearCompraDto) { return this.api.post<Compra>(this.path, dto); }
}
