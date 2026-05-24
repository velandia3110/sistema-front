import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api';
import { map, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';


export interface ClienteFrecuente {
  clienteId: number;
  nombre: string;
  apellido: string;
  totalCompras: number;
  totalGastado: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ReporteService {
  constructor(private api: ApiService) { }
  /* 
    clientesFrecuentes(): Observable<ClienteFrecuente[]> {
      return this.api.get<ApiResponse<any[]>>('/reportes/clientes-frecuentes').pipe(
        map(res => res?.data || []),
        map(lista => lista.map(raw => ({
          clienteId: raw.id,
          nombre: raw.nombre,
          apellido: raw.apellido,
          totalCompras: raw.cantidadCompras,
          totalGastado: raw.totalGastado
        })))
      );
    }
  
    clientesUnaCompra(): Observable<ClienteFrecuente[]> {
      return this.api.get<ApiResponse<any[]>>('/reportes/clientes-una-compra').pipe(
        map(res => res?.data || []),
        map(lista => lista.map(raw => ({
          clienteId: raw.id,
          nombre: raw.nombre,
          apellido: raw.apellido,
          totalCompras: raw.cantidadCompras,
          totalGastado: raw.totalGastado
        })))
      );
    } */

  clienteMasFrecuente(): Observable<ClienteFrecuente | null> {
    return this.api.get<any>('/reportes/cliente-mas-frecuente').pipe(
      // Toma el objeto directamente, no busques "data"
      map(raw => raw ? {
        clienteId: raw.id,
        nombre: raw.nombre,
        apellido: raw.apellido,
        totalCompras: raw.cantidadCompras,
        totalGastado: raw.totalGastado
      } : null)
    );

  }

  ingresos() { return this.api.get<any[]>('/reportes/ingresos'); }
  gastos() { return this.api.get<any[]>('/reportes/gastos'); }
}