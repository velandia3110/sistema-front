import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto';
import { Producto } from '../../../../shared/interfaces/producto.interface';
import { Loading } from '../../../../shared/components/loading/loading';
import { Table }   from '../../../../shared/components/table/table';

@Component({
  selector: 'app-lista-productos',
  standalone: true,
  imports: [CommonModule, RouterLink, Loading, Table],
  templateUrl: './lista-productos.html',
})
export class ListaProductos implements OnInit {
  private svc = inject(ProductoService);

  productos = signal<Producto[]>([]);
  loading   = signal(true);
  search    = signal('');

  headers = ['Código', 'Nombre', 'Categoría', 'Precio', 'Stock', 'Empaque', ''];

  ngOnInit() { this.cargar(); }

  cargar() {
    this.loading.set(true);
    this.svc.listar().subscribe({
      next: d => { this.productos.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get filtrados(): Producto[] {
    const q = this.search().toLowerCase();
    if (!q) return this.productos();
    return this.productos().filter(p =>
      p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)
    );
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;
    this.svc.eliminar(id).subscribe({ next: () => this.cargar() });
  }

  fmt(v: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}