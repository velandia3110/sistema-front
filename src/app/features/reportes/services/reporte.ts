import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';

export interface ClienteFrecuente {
  clienteId:    number;
  nombre:       string;
  apellido:     string;
  totalCompras: number;
  totalGastado: number;
}

@Injectable({ providedIn: 'root' })
export class ReporteService {
  constructor(private api: ApiService) {}

  clientesFrecuentes()  { return this.api.get<ClienteFrecuente[]>('/reportes/clientes-frecuentes'); }
  clientesUnaCompra()   { return this.api.get<ClienteFrecuente[]>('/reportes/clientes-una-compra'); }
  clienteMasFrecuente() { return this.api.get<ClienteFrecuente>('/reportes/cliente-mas-frecuente'); }
  ingresos()            { return this.api.get<any[]>('/reportes/ingresos'); }
  gastos()              { return this.api.get<any[]>('/reportes/gastos'); }
}