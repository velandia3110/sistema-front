import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../../services/venta';
import { ApiService } from '../../../../core/services/api';
import { Cliente } from '../../../../shared/interfaces/cliente.interface';
import { Producto } from '../../../../shared/interfaces/producto.interface';
import { CrearVentaDto } from '../../../../shared/interfaces/venta.interface';
import { IMPUESTOS } from '../../../../shared/enums/categorias.enum';
import { LucideAngularModule } from 'lucide-angular';
import { Package, Users } from 'lucide-angular';

interface LineaVenta {
  producto: Producto;
  cantidad: number;
}

@Component({
  selector: 'app-crear-venta',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LucideAngularModule],
  templateUrl: './crear-venta.html',
})
export class CrearVenta implements OnInit {
  private api = inject(ApiService);
  private ventaSvc = inject(VentaService);
  private router = inject(Router);

  icons: any = { products: Package, users: Users };

  clientes = signal<Cliente[]>([]);
  productos = signal<Producto[]>([]);
  loading = signal(false);

  clienteId = signal<number | null>(null);
  lineas = signal<LineaVenta[]>([]);
  productoSel = signal<number | null>(null);
  cantidadSel = signal(1);

  ngOnInit() {
    this.api.get<Cliente[]>('/clientes').subscribe(c => this.clientes.set(c));
    this.api.get<Producto[]>('/productos').subscribe(p => this.productos.set(p));
  }

  // Normaliza quitando tildes Y espacios, pasa a minúsculas
  // "Papeleria" → "papeleria", "Droguería" → "drogueria"
  private normalizar(texto: string): string {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quita tildes
      .trim();
  }

  tasa(nombreCategoria: string): number {
    const clave = this.normalizar(nombreCategoria ?? '');
    // IMPUESTOS importado del enum: { papeleria: 0.07, drogueria: 0.03, ... }
    return IMPUESTOS[clave] ?? 0;
  }

  tasaPorcentaje(nombreCategoria: string): string {
    return (this.tasa(nombreCategoria) * 100).toFixed(0) + '%';
  }


  agregarLinea() {
    const pid = this.productoSel();
    const qty = this.cantidadSel();
    if (!pid || qty < 1) return;

    const producto = this.productos().find(p => p.id === pid);
    if (!producto) return;

    if (qty > producto.cantidadAlmacenada) {
      alert(`No hay suficiente stock de "${producto.nombre}". Disponible: ${producto.cantidadAlmacenada} unid.`);
      return;
    }

    const existe = this.lineas().findIndex(l => l.producto.id === pid);
    if (existe >= 0) {
      const nuevaCantidad = this.lineas()[existe].cantidad + qty;
      // Validar que la suma no exceda el stock
      if (nuevaCantidad > producto.cantidadAlmacenada) {
        alert(`Stock insuficiente. Ya tienes ${this.lineas()[existe].cantidad} unidades agregadas.`);
        return;
      }
      this.lineas.update(ls =>
        ls.map((l, i) => i === existe ? { ...l, cantidad: nuevaCantidad } : l)
      );
    } else {
      this.lineas.update(ls => [...ls, { producto, cantidad: qty }]);
    }
    this.productoSel.set(null);
    this.cantidadSel.set(1);
  }

  confirmar() {
    if (!this.clienteId() || this.lineas().length === 0) return;

    const erroresStock: string[] = [];
    for (const l of this.lineas()) {
      if (l.cantidad > l.producto.cantidadAlmacenada) {
        erroresStock.push(`"${l.producto.nombre}" (Stock disp: ${l.producto.cantidadAlmacenada}, Pedido: ${l.cantidad})`);
      }
    }

    if (erroresStock.length > 0) {
      alert(`No se puede crear la venta. Stock insuficiente para:\n${erroresStock.join('\n')}`);
      return;
    }

    this.loading.set(true);

    const dto: CrearVentaDto = {
      clienteId: this.clienteId()!,
      productos: this.lineas().map(l => ({
        productoId: l.producto.id,
        cantidad: l.cantidad,
      })),
    };

    this.ventaSvc.crear(dto).subscribe({
      next: (res: any) => {
        this.loading.set(false);

        alert('Venta creada exitosamente.');

        this.router.navigate(['/ventas']);
      },
      error: (err) => {
        this.loading.set(false);
        console.error(err);
        alert('Ocurrió un error al crear la venta. Inténtalo de nuevo.');
      },
    });
  }

  quitarLinea(i: number) {
    this.lineas.update(ls => ls.filter((_, idx) => idx !== i));
  }

  subtotalLinea(l: LineaVenta): number {
    return l.cantidad * Number(l.producto.precioUnitario);
  }

  impuestoLinea(l: LineaVenta): number {
    return this.subtotalLinea(l) * this.tasa(l.producto.categoria?.nombre ?? '');
  }

  totalLinea(l: LineaVenta): number {
    return this.subtotalLinea(l) + this.impuestoLinea(l);
  }

  get subtotal(): number { return this.lineas().reduce((s, l) => s + this.subtotalLinea(l), 0); }
  get impuestos(): number { return this.lineas().reduce((s, l) => s + this.impuestoLinea(l), 0); }
  get total(): number { return this.subtotal + this.impuestos; }

  fmt(v: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}