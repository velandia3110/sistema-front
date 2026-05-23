import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VentaService }    from '../../services/venta';
import { ApiService }      from '../../../../core/services/api';
import { Cliente }         from '../../../../shared/interfaces/cliente.interface';
import { Producto }        from '../../../../shared/interfaces/producto.interface';
import { ItemVenta }       from '../../../../shared/interfaces/venta.interface';

interface LineaVenta {
  producto:  Producto;
  cantidad:  number;
}

@Component({
  selector: 'app-crear-venta',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './crear-venta.html',
})
export class CrearVenta implements OnInit {
  private api      = inject(ApiService);
  private ventaSvc = inject(VentaService);
  private router   = inject(Router);

  clientes  = signal<Cliente[]>([]);
  productos = signal<Producto[]>([]);
  loading   = signal(false);

  clienteId    = signal<number | null>(null);
  lineas       = signal<LineaVenta[]>([]);
  productoSel  = signal<number | null>(null);
  cantidadSel  = signal(1);

  IMPUESTOS: Record<string, number> = {
    papeleria: 0.07, drogueria: 0.03, aseo: 0.05, supermercado: 0.00
  };

  ngOnInit() {
    this.api.get<Cliente[]>('/clientes').subscribe(c => this.clientes.set(c));
    this.api.get<Producto[]>('/productos').subscribe(p => this.productos.set(p));
  }

  agregarLinea() {
    const pid = this.productoSel();
    const qty = this.cantidadSel();
    if (!pid || qty < 1) return;

    const producto = this.productos().find(p => p.id === pid);
    if (!producto) return;

    const existe = this.lineas().findIndex(l => l.producto.id === pid);
    if (existe >= 0) {
      this.lineas.update(ls => ls.map((l, i) =>
        i === existe ? { ...l, cantidad: l.cantidad + qty } : l
      ));
    } else {
      this.lineas.update(ls => [...ls, { producto, cantidad: qty }]);
    }
    this.productoSel.set(null);
    this.cantidadSel.set(1);
  }

  quitarLinea(i: number) {
    this.lineas.update(ls => ls.filter((_, idx) => idx !== i));
  }

  tasa(cat: string) {
    return this.IMPUESTOS[cat?.toLowerCase()] ?? 0;
  }

  subtotalLinea(l: LineaVenta) {
    return l.cantidad * Number(l.producto.precioUnitario);
  }

  impuestoLinea(l: LineaVenta) {
    return this.subtotalLinea(l) * this.tasa(l.producto.categoria?.nombre ?? '');
  }

  totalLinea(l: LineaVenta) {
    return this.subtotalLinea(l) + this.impuestoLinea(l);
  }

  get subtotal()  { return this.lineas().reduce((s, l) => s + this.subtotalLinea(l), 0); }
  get impuestos() { return this.lineas().reduce((s, l) => s + this.impuestoLinea(l), 0); }
  get total()     { return this.subtotal + this.impuestos; }

  fmt(v: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }

  confirmar() {
    if (!this.clienteId() || this.lineas().length === 0) return;
    this.loading.set(true);

    const items: ItemVenta[] = this.lineas().map(l => ({
      productoId: l.producto.id,
      cantidad:   l.cantidad,
    }));

    this.ventaSvc.crear({ clienteId: this.clienteId()!, items }).subscribe({
      next: (res) => this.router.navigate(['/ventas', res.ventaId, 'resumen']),
      error: () => this.loading.set(false),
    });
  }
}