import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of } from 'rxjs';

import { ReporteService, ClienteFrecuente } from '../../services/reporte';
import { Table } from '../../../../shared/components/table/table';
import { Loading } from '../../../../shared/components/loading/loading';

import { LucideAngularModule } from 'lucide-angular';
import { Trophy } from 'lucide-angular';

@Component({
  selector: 'app-clientes-frecuentes',
  standalone: true,
  imports: [CommonModule, Table, Loading, LucideAngularModule],
  templateUrl: './clientes-frecuentes.html',
})
export class ClientesFrecuentes implements OnInit {
  private svc = inject(ReporteService);

  icon = { trophy: Trophy };

  frecuentes = signal<ClienteFrecuente[]>([]);
  unaCompra = signal<ClienteFrecuente[]>([]);
  top = signal<ClienteFrecuente | null>(null);
  loading = signal(true);

  headers = ['Cliente', 'ID', 'Compras', 'Total gastado'];

  ngOnInit() {
    forkJoin({
      top: this.svc.clienteMasFrecuente(),
      frecuentes: this.svc.clientesFrecuentes(),
      unaCompra: this.svc.clientesUnaCompra()
    }).subscribe({
      next: ({ top, frecuentes, unaCompra }) => {
        this.top.set(top);
        this.frecuentes.set(frecuentes);
        this.unaCompra.set(unaCompra);
        this.loading.set(false);
      },

      error: (err) => {
        console.error('Error cargando reportes:', err);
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