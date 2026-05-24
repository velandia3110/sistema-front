import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { ReporteService, ClienteFrecuente } from '../../services/reporte';
import { Table } from '../../../../shared/components/table/table';
import { Loading } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-clientes-frecuentes',
  standalone: true,
  imports: [CommonModule, Table, Loading],
  templateUrl: './clientes-frecuentes.html',
})
export class ClientesFrecuentes implements OnInit {
  private svc = inject(ReporteService);

  frecuentes = signal<ClienteFrecuente[]>([]);
  unaCompra = signal<ClienteFrecuente[]>([]);
  top = signal<ClienteFrecuente | null>(null);
  loading = signal(true);

  headers = ['Cliente', 'Cédula / ID', 'Compras', 'Total gastado'];

  ngOnInit() {
    this.svc.clienteMasFrecuente().subscribe({
      next: (cliente) => {
        console.log('Cliente recibido en componente:', cliente);
        this.top.set(cliente);
        this.frecuentes.set(cliente ? [cliente] : []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al obtener cliente frecuente:', err);
        this.loading.set(false);
      }
    });
  }

  fmt(v: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}