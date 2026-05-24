import { Component, OnInit, inject, signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink }   from '@angular/router';
import { VentaService } from '../../services/venta';
import { ResumenVentaDTO } from '../../../../shared/interfaces/venta.interface';
import { Loading }      from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-resumen-venta',
  standalone: true,
  imports: [CommonModule, RouterLink, Loading],
  templateUrl: './resumen-venta.html',
})
export class ResumenVenta implements OnInit {
  id = input.required<string>();

  private svc = inject(VentaService);

  resumen = signal<ResumenVentaDTO | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.svc.resumen(Number(this.id())).subscribe({
      next: d => { this.resumen.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  fmt(v: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}