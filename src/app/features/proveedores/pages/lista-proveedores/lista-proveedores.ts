import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService }   from '../../../../core/services/api';
import { Proveedor }    from '../../../../shared/interfaces/proveedor.interface';
import { Table }        from '../../../../shared/components/table/table';
import { Modal }        from '../../../../shared/components/modal/modal';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-lista-proveedores',
  standalone: true,
  imports: [CommonModule, Table, Modal, ReactiveFormsModule],
  templateUrl: './lista-proveedores.html',
})
export class ListaProveedores implements OnInit {
  private api = inject(ApiService);
  private fb  = inject(FormBuilder);

  proveedores  = signal<Proveedor[]>([]);
  loading      = signal(true);
  modalAbierto = signal(false);
  guardando    = signal(false);
  editandoId   = signal<number | null>(null);

  // Proveedor expandido para ver sus productos
  detalleAbierto = signal<number | null>(null);

  headers = ['Nombre', 'Teléfono', 'Ciudad', 'Productos asociados', ''];

  form = this.fb.group({
    nombre:   ['', Validators.required],
    telefono: ['', Validators.required],
    ciudad:   ['', Validators.required],
  });

  ngOnInit() { this.cargar(); }

  cargar() {
    this.loading.set(true);
    this.api.get<Proveedor[]>('/proveedores').subscribe({
      next: d  => { this.proveedores.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  // Cantidad de productos reales desde la relación
  cantidadProductos(p: Proveedor): number {
    return p.productos?.length ?? 0;
  }

  toggleDetalle(id: number) {
    this.detalleAbierto.update(v => v === id ? null : id);
  }

  abrirCrear() {
    this.form.reset();
    this.editandoId.set(null);
    this.modalAbierto.set(true);
  }

  abrirEditar(p: Proveedor) {
    this.form.patchValue(p);
    this.editandoId.set(p.id);
    this.modalAbierto.set(true);
  }

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const id = this.editandoId();
    const op = id
      ? this.api.put<Proveedor>(`/proveedores/${id}`, this.form.value)
      : this.api.post<Proveedor>('/proveedores', this.form.value);

    op.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.guardando.set(false);
        this.cargar();
      },
      error: () => this.guardando.set(false),
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar proveedor?')) return;
    this.api.delete(`/proveedores/${id}`).subscribe({ next: () => this.cargar() });
  }

  err(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c.touched);
  }
}