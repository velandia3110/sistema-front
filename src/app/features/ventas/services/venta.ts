import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { Venta, ResumenVentaDTO, CrearVentaDto } from '../../../shared/interfaces/venta.interface';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private path = '/ventas';
  constructor(private api: ApiService) {}

  listar()               { return this.api.get<Venta[]>(this.path); }
  obtener(id: number)    { return this.api.get<Venta>(`${this.path}/${id}`); }
  resumen(id: number)    { return this.api.get<ResumenVentaDTO>(`${this.path}/${id}/resumen`); }
  porCliente(id: number) { return this.api.get<Venta[]>(`${this.path}/cliente/${id}`); }

  crear(dto: CrearVentaDto) {
    return this.api.post<ResumenVentaDTO>(this.path, dto);
  }
}