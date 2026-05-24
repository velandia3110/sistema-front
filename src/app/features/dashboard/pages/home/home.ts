import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProductoService } from '../../../productos/services/producto';
import { VentaService } from '../../../ventas/services/venta';
import { ReporteService } from '../../../reportes/services/reporte';
import { Producto } from '../../../../shared/interfaces/producto.interface';
import { Venta } from '../../../../shared/interfaces/venta.interface';
import { Loading } from '../../../../shared/components/loading/loading';
import { LucideAngularModule } from 'lucide-angular';
import {
  Package,
  ShoppingCart,
  DollarSign,
  ClipboardList,
  TrendingUp,
  AlertTriangle,
  Trophy,
  Star,
  ShoppingBag,
  Users,
  Clock,
  PlusCircle,
  Zap,
  BarChart3,
  User,
  CircleCheck,
} from 'lucide-angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, Loading, LucideAngularModule],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private productoSvc = inject(ProductoService);
  private ventaSvc = inject(VentaService);
  private reporteSvc = inject(ReporteService);

  icons = {
    products: Package,
    sales: ShoppingCart,
    income: DollarSign,
    expenses: ClipboardList,
    alert: AlertTriangle,
    trophy: Trophy,
    user: User,
    quick: Zap,
    report: TrendingUp,
    check: CircleCheck,
    star: Star,
    bag: ShoppingBag,
    users: Users,
    clock: Clock,
    plus: PlusCircle,
    chart: BarChart3,
  };

  loading = signal(true);

  stats = signal({
    totalProductos: 0,
    ventasHoy: 0,
    ingresos: 0,
    gastos: 0,
  });

  productosAlerta = signal<Producto[]>([]);
  clienteFrecuente = signal<any>(null);
  ultimasVentas = signal<Venta[]>([]);

  ngOnInit() {
    forkJoin({
      productos: this.productoSvc.listar(),
      ventas: this.ventaSvc.listar(),
      frecuente: this.reporteSvc.clienteMasFrecuente(),
    }).subscribe({
      next: ({ productos, ventas, frecuente }) => {
        console.log('Cliente frecuente en Dashboard:', frecuente);
        const hoy = new Date().toDateString();
        const ventasHoy = ventas.filter(v => new Date(v.fecha).toDateString() === hoy);

        this.stats.set({
          totalProductos: productos.length,
          ventasHoy: ventasHoy.length,
          ingresos: ventas.reduce((s, v) => s + Number(v.total), 0),
          gastos: 0,
        });

        // Últimas 4 ventas ordenadas por fecha desc
        const recientes = [...ventas]
          .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
          .slice(0, 4);

        this.ultimasVentas.set(recientes);

        const umbralStockBajo = 5;
        const productosConAlerta = productos
          .filter(p => p.cantidadAlmacenada <= umbralStockBajo && p.cantidadAlmacenada > 0)
          .map(p => ({
            ...p,
            mensajeStock: `¡Atención! Stock bajo. Solo quedan ${p.cantidadAlmacenada} unidades.`
          }));

        this.productosAlerta.set(productosConAlerta);

        this.clienteFrecuente.set(frecuente);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al obtener datos del dashboard:', err);
        this.loading.set(false);
      }
    });
  }

  gananciaNeta(): number {
    return (this.stats().ingresos ?? 0) - (this.stats().gastos ?? 0);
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