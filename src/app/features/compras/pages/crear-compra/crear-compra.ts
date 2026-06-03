import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CompraService } from '../../services/compra';
import { ApiService } from '../../../../core/services/api';
import { Proveedor } from '../../../../shared/interfaces/proveedor.interface';
import { Producto } from '../../../../shared/interfaces/producto.interface';

interface LineaCompra {
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
}

@Component({
  selector: 'app-crear-compra',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './crear-compra.html',
})
export class CrearCompra implements OnInit {
  private api       = inject(ApiService);
  private compraSvc = inject(CompraService);
  private router    = inject(Router);

  proveedores  = signal<Proveedor[]>([]);
  productos    = signal<Producto[]>([]);
  loading      = signal(false);

  proveedorId  = signal<number | null>(null);
  lineas       = signal<LineaCompra[]>([]);
  productoSel  = signal<number | null>(null);
  cantidadSel  = signal(1);
  preciSel     = signal<number>(0);

  // Solo los productos asignados al proveedor seleccionado
  productosFiltrados = computed(() => {
    const pid = this.proveedorId();
    if (!pid) return [];
    const prov = this.proveedores().find(p => p.id === pid);
    if (!prov?.productos?.length) return [];
    const ids = new Set(prov.productos.map(pp => pp.productoId));
    return this.productos().filter(p => ids.has(p.id));
  });

  ngOnInit() {
    this.api.get<Proveedor[]>('/proveedores').subscribe(p => this.proveedores.set(p));
    this.api.get<Producto[]>('/productos').subscribe(p => this.productos.set(p));
  }

  onProveedorChange(id: number | null) {
    this.proveedorId.set(id);
    // Limpiar selección y lineas al cambiar proveedor
    this.lineas.set([]);
    this.productoSel.set(null);
    this.cantidadSel.set(1);
    this.preciSel.set(0);
  }

  onProductoChange(id: number | null) {
    this.productoSel.set(id);
    if (id) {
      const p = this.productosFiltrados().find(p => p.id === id);
      this.preciSel.set(p ? Number(p.precioUnitario) : 0);
    } else {
      this.preciSel.set(0);
    }
  }

  agregarLinea() {
    const pid   = this.productoSel();
    const qty   = this.cantidadSel();
    const price = this.preciSel();

    if (!pid || qty < 1 || price <= 0) return;

    const producto = this.productos().find(p => p.id === pid);
    if (!producto) return;

    const existe = this.lineas().findIndex(l => l.producto.id === pid);
    if (existe >= 0) {
      this.lineas.update(ls =>
        ls.map((l, i) => i === existe ? { ...l, cantidad: l.cantidad + qty } : l)
      );
    } else {
      this.lineas.update(ls => [...ls, { producto, cantidad: qty, precioUnitario: price }]);
    }

    this.productoSel.set(null);
    this.cantidadSel.set(1);
    this.preciSel.set(0);
  }

  quitarLinea(i: number) {
    this.lineas.update(ls => ls.filter((_, idx) => idx !== i));
  }

  confirmar() {
    if (!this.proveedorId() || this.lineas().length === 0) return;

    this.loading.set(true);

    this.compraSvc.crear({
      proveedorId: this.proveedorId()!,
      productos: this.lineas().map(l => ({
        productoId:     l.producto.id,
        cantidad:       l.cantidad,
        precioUnitario: l.precioUnitario,
      })),
    }).subscribe({
      next: () => {
        this.loading.set(false);
        alert('Compra registrada exitosamente.');
        this.router.navigate(['/compras']);
      },
      error: (err) => {
        this.loading.set(false);
        console.error(err);
        alert('Ocurrió un error al registrar la compra.');
      },
    });
  }

  subtotalLinea(l: LineaCompra): number {
    return l.cantidad * l.precioUnitario;
  }

  get total(): number {
    return this.lineas().reduce((s, l) => s + this.subtotalLinea(l), 0);
  }

  fmt(v: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0,
    }).format(v);
  }
}
