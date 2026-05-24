import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProductoService } from '../../../productos/services/producto';
import { VentaService }    from '../../../ventas/services/venta';
import { ReporteService }  from '../../../reportes/services/reporte';
import { ApiService }      from '../../../../core/services/api';
import { Producto }        from '../../../../shared/interfaces/producto.interface';
import { Venta }           from '../../../../shared/interfaces/venta.interface';
import { Compra }          from '../../../../shared/interfaces/compra.interface';
import { Loading }         from '../../../../shared/components/loading/loading';
import { LucideAngularModule } from 'lucide-angular';
import {
  Package, ShoppingCart, DollarSign, ClipboardList,
  TrendingUp, AlertTriangle, Trophy, Star, ShoppingBag,
  Users, Clock, PlusCircle, Zap, BarChart3, User, CircleCheck,
} from 'lucide-angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, Loading, LucideAngularModule],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private productoSvc = inject(ProductoService);
  private ventaSvc    = inject(VentaService);
  private reporteSvc  = inject(ReporteService);
  private api         = inject(ApiService);

  icons = {
    products: Package,
    sales:    ShoppingCart,
    income:   DollarSign,
    expenses: ClipboardList,
    alert:    AlertTriangle,
    trophy:   Trophy,
    user:     User,
    quick:    Zap,
    report:   TrendingUp,
    check:    CircleCheck,
    star:     Star,
    bag:      ShoppingBag,
    users:    Users,
    clock:    Clock,
    plus:     PlusCircle,
    chart:    BarChart3,
  };

  loading          = signal(true);
  productosAlerta  = signal<Producto[]>([]);
  clienteFrecuente = signal<any>(null);
  ultimasVentas    = signal<Venta[]>([]);

  stats = signal({
    totalProductos: 0,
    ventasHoy:      0,
    ingresos:       0,
    gastos:         0,
  });

  ngOnInit() {
    forkJoin({
      productos: this.productoSvc.listar(),
      ventas:    this.ventaSvc.listar(),
      compras:   this.api.get<Compra[]>('/compras'),  
      frecuente: this.reporteSvc.clienteMasFrecuente(),
    }).subscribe({
      next: ({ productos, ventas, compras, frecuente }) => {

        const hoy       = new Date().toDateString();
        const ventasHoy = ventas.filter(v => new Date(v.fecha).toDateString() === hoy);

        const ingresos = ventas.reduce((s, v) => s + Number(v.total), 0);

        const gastos = compras.reduce((s, c) => s + Number(c.total), 0);

        this.stats.set({
          totalProductos: productos.length,
          ventasHoy:      ventasHoy.length,
          ingresos,
          gastos,
        });

        // Últimas 4 ventas
        this.ultimasVentas.set(
          [...ventas]
            .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
            .slice(0, 4)
        );

        // Productos con stock bajo (≤ 5)
        this.productosAlerta.set(
          productos
            .filter(p => p.cantidadAlmacenada <= 5 && p.cantidadAlmacenada >= 0)
            .map(p => ({
              ...p,
              mensajeStock: `Solo quedan ${p.cantidadAlmacenada} unidades`
            }))
        );

        this.clienteFrecuente.set(frecuente);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error dashboard:', err);
        this.loading.set(false);
      }
    });
  }

  gananciaNeta(): number {
    return this.stats().ingresos - this.stats().gastos;
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(value);
  }

  fmtFecha(fecha: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    }).format(new Date(fecha));
  }
}