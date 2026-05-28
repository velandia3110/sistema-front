import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductoService } from '../../services/producto';
import { ApiService }      from '../../../../core/services/api';
import { Producto }        from '../../../../shared/interfaces/producto.interface';
import { Categoria }       from '../../../../shared/interfaces/categoria.interface';
import { Loading }         from '../../../../shared/components/loading/loading';
import { Table }           from '../../../../shared/components/table/table';
import { Modal }           from '../../../../shared/components/modal/modal';
import { EMPAQUES }        from '../../../../shared/enums/empaques.enum';

@Component({
  selector: 'app-lista-productos',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, Loading, Table, Modal],
  templateUrl: './lista-productos.html',
})
export class ListaProductos implements OnInit {
  private svc = inject(ProductoService);
  private api = inject(ApiService);
  private fb  = inject(FormBuilder);

  productos    = signal<Producto[]>([]);
  categorias   = signal<Categoria[]>([]);
  loading      = signal(true);
  search       = signal('');
  modalAbierto = signal(false);
  guardando    = signal(false);
  editandoId   = signal<number | null>(null);

  empaques = EMPAQUES;
  headers  = ['Código', 'Nombre', 'Categoría', 'Precio', 'Stock', ''];

  formEditar = this.fb.group({
    codigo:             [{ value: '', disabled: true }],
    nombre:             ['', Validators.required],
    peso:               [null as number | null, [Validators.required, Validators.min(0.001)]],
    cantidadAlmacenada: [0,  [Validators.required, Validators.min(0)]],
    tipoEmpaque:        ['cartón', Validators.required],
    precioUnitario:     [null as number | null, [Validators.required, Validators.min(0)]],
    categoriaId:        [null as number | null, Validators.required],
  });

  ngOnInit() {
    // Carga categorías y productos en paralelo
    this.api.get<Categoria[]>('/categorias').subscribe({
      next: c => this.categorias.set(c),
    });
    this.cargar();
  }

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

  baseUrl = 'http://localhost:3000';
  selectedFile = signal<File | null>(null);

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  abrirEditar(p: Producto) {
    this.editandoId.set(p.id);
    this.selectedFile.set(null); // Resetear archivo

    const catId = p.categoriaId
      ? Number(p.categoriaId)
      : p.categoria?.id
        ? Number(p.categoria.id)
        : null;

    this.formEditar.reset();

    setTimeout(() => {
      this.formEditar.patchValue({
        codigo:             p.codigo,
        nombre:             p.nombre,
        peso:               Number(p.peso),
        cantidadAlmacenada: Number(p.cantidadAlmacenada),
        tipoEmpaque:        p.tipoEmpaque,
        precioUnitario:     Number(p.precioUnitario),
        categoriaId:        catId,
      });
    }, 0);

    this.modalAbierto.set(true);
  }
  
  compararNumeros(a: any, b: any): boolean {
    return Number(a) === Number(b);
  }

  guardarEdicion() {
    if (this.formEditar.invalid) { this.formEditar.markAllAsTouched(); return; }
    const id = this.editandoId();
    if (!id) return;
    this.guardando.set(true);

    const { codigo, ...resto } = this.formEditar.getRawValue();

    this.svc.actualizar(id, resto as any).subscribe({
      next: () => {
        const file = this.selectedFile();
        if (file) {
          this.svc.subirImagen(id, file).subscribe({
            next: () => {
              this.modalAbierto.set(false);
              this.guardando.set(false);
              this.cargar();
            },
            error: () => {
              alert('Actualizado pero falló al subir la imagen.');
              this.guardando.set(false);
              this.cargar();
            }
          });
        } else {
          this.modalAbierto.set(false);
          this.guardando.set(false);
          this.cargar();
        }
      },
      error: () => this.guardando.set(false),
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;
    this.svc.eliminar(id).subscribe({ next: () => this.cargar() });
  }

  errE(f: string): boolean {
    const c = this.formEditar.get(f);
    return !!(c?.invalid && c.touched);
  }

  fmt(v: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', minimumFractionDigits: 0
    }).format(v);
  }
}