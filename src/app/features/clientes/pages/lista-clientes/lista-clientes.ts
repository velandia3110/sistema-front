import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClienteService } from '../../services/cliente';
import { Cliente } from '../../../../shared/interfaces/cliente.interface';
import { Table }   from '../../../../shared/components/table/table';
import { Modal }   from '../../../../shared/components/modal/modal';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-lista-clientes',
  standalone: true,
  imports: [CommonModule, RouterLink, Table, Modal, ReactiveFormsModule],
  templateUrl: './lista-clientes.html',
})
export class ListaClientes implements OnInit {
  private svc = inject(ClienteService);
  private fb  = inject(FormBuilder);

  clientes    = signal<Cliente[]>([]);
  loading     = signal(true);
  search      = signal('');
  modalAbierto = signal(false);
  guardando   = signal(false);
  editandoId  = signal<number | null>(null);

  headers = ['Cédula', 'Nombre', 'Teléfono', 'Correo', ''];

  form = this.fb.group({
    cedula:   ['', Validators.required],
    nombre:   ['', Validators.required],
    apellido: ['', Validators.required],
    telefono: ['', Validators.required],
    correo:   ['', [Validators.required, Validators.email]],
  });

  ngOnInit() { this.cargar(); }

  cargar() {
    this.loading.set(true);
    this.svc.listar().subscribe({
      next: d => { this.clientes.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get filtrados(): Cliente[] {
    const q = this.search().toLowerCase();
    if (!q) return this.clientes();
    return this.clientes().filter(c =>
      c.nombre.toLowerCase().includes(q) ||
      c.apellido.toLowerCase().includes(q) ||
      c.cedula.includes(q)
    );
  }

  abrirCrear() {
    this.form.reset(); this.editandoId.set(null); this.modalAbierto.set(true);
  }

  abrirEditar(c: Cliente) {
    this.form.patchValue(c); this.editandoId.set(c.id); this.modalAbierto.set(true);
  }

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const id = this.editandoId();
    const op = id
      ? this.svc.actualizar(id, this.form.value as any)
      : this.svc.crear(this.form.value as any);

    op.subscribe({
      next: () => { this.modalAbierto.set(false); this.guardando.set(false); this.cargar(); },
      error: () => this.guardando.set(false),
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar cliente?')) return;
    this.svc.eliminar(id).subscribe({ next: () => this.cargar() });
  }

  err(f: string) {
    const c = this.form.get(f);
    return !!(c?.invalid && c.touched);
  }
}