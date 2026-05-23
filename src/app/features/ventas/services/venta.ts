import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { Venta, ResumenVenta, ItemVenta } from '../../../shared/interfaces/venta.interface';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private path = '/ventas';
  constructor(private api: ApiService) {}

  listar()               { return this.api.get<Venta[]>(this.path); }
  obtener(id: number)    { return this.api.get<Venta>(`${this.path}/${id}`); }
  resumen(id: number)    { return this.api.get<ResumenVenta>(`${this.path}/${id}/resumen`); }
  crear(dto: { clienteId: number; items: ItemVenta[] }) {
    return this.api.post<ResumenVenta>(this.path, dto);
  }
}