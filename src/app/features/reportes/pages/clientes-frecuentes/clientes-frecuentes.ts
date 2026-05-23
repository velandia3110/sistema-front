import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReporteService, ClienteFrecuente } from '../../services/reporte';
import { Table }   from '../../../../shared/components/table/table';
import { Loading } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-clientes-frecuentes',
  standalone: true,
  imports: [CommonModule, Table, Loading],
  templateUrl: './clientes-frecuentes.html',
})
export class ClientesFrecuentes implements OnInit {
  private svc = inject(ReporteService);

  frecuentes  = signal<ClienteFrecuente[]>([]);
  unaCompra   = signal<ClienteFrecuente[]>([]);
  top         = signal<ClienteFrecuente | null>(null);
  loading     = signal(true);

  headers = ['Cliente', 'Cédula / ID', 'Compras', 'Total gastado'];

  ngOnInit() {
    this.svc.clientesFrecuentes().subscribe({
      next: d => {
        this.frecuentes.set(d);
        if (d.length > 0) this.top.set(d[0]);
      }
    });
    this.svc.clientesUnaCompra().subscribe({ next: d => this.unaCompra.set(d) });
    this.loading.set(false);
  }

  fmt(v: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}