import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CompraService } from '../../services/compra';
import { Compra } from '../../../../shared/interfaces/compra.interface';

@Component({
  selector: 'app-lista-compras',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lista-compras.html',
})
export class ListaCompras implements OnInit {
  private compraSvc = inject(CompraService);

  compras  = signal<Compra[]>([]);
  loading  = signal(true);

  ngOnInit() {
    this.compraSvc.listar().subscribe({
      next: d  => { this.compras.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  fmt(v: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0,
    }).format(v);
  }

  fmtFecha(fecha: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(fecha));
  }

  get totalGastos(): number {
    return this.compras().reduce((s, c) => s + Number(c.total), 0);
  }
}
