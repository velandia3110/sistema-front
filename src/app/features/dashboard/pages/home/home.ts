import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProductoService } from '../../../productos/services/producto';
import { VentaService }    from '../../../ventas/services/venta';
import { ReporteService }  from '../../../reportes/services/reporte';
import { Producto }        from '../../../../shared/interfaces/producto.interface';
import { Loading }         from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, Loading],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private productoSvc = inject(ProductoService);
  private ventaSvc    = inject(VentaService);
  private reporteSvc  = inject(ReporteService);

  loading = signal(true);

  stats = signal({
    totalProductos: 0,
    ventasHoy:      0,
    ingresos:       0,
    gastos:         0,
  });

  productosAlerta  = signal<Producto[]>([]);
  clienteFrecuente = signal<any>(null);

  ngOnInit() {
    forkJoin({
      productos: this.productoSvc.listar(),
      ventas:    this.ventaSvc.listar(),
      frecuente: this.reporteSvc.clienteMasFrecuente(),
    }).subscribe({
      next: ({ productos, ventas, frecuente }) => {
        const hoy = new Date().toDateString();
        const ventasHoy = ventas.filter(v => new Date(v.fecha).toDateString() === hoy);

        this.stats.set({
          totalProductos: productos.length,
          ventasHoy:      ventasHoy.length,
          ingresos:       ventas.reduce((s, v) => s + Number(v.total), 0),
          gastos:         0,
        });

        this.productosAlerta.set(productos.filter(p => p.alertaStock));
        this.clienteFrecuente.set(frecuente);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(value);
  }
}