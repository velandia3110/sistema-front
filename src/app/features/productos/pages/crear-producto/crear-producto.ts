import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto';
import { ApiService }      from '../../../../core/services/api';
import { Categoria }       from '../../../../shared/interfaces/categoria.interface';
import { Proveedor }       from '../../../../shared/interfaces/proveedor.interface';

@Component({
  selector: 'app-crear-producto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './crear-producto.html',
})
export class CrearProducto implements OnInit {
  private fb     = inject(FormBuilder);
  private svc    = inject(ProductoService);
  private api    = inject(ApiService);
  private router = inject(Router);

  categorias  = signal<Categoria[]>([]);
  proveedores = signal<Proveedor[]>([]);
  loading     = signal(false);
  empaques    = ['carton', 'plastico', 'otro'];

  form = this.fb.group({
    codigo:         ['', Validators.required],
    nombre:         ['', Validators.required],
    peso:           [null as number | null, [Validators.required, Validators.min(0.001)]],
    cantidad:       [0,  [Validators.required, Validators.min(0)]],
    tipoEmpaque:    ['carton', Validators.required],
    precioUnitario: [null as number | null, [Validators.required, Validators.min(0)]],
    categoriaId:    [null as number | null, Validators.required],
    proveedorIds:   [[] as number[]],
  });

  ngOnInit() {
    this.api.get<Categoria[]>('/categorias').subscribe(c => this.categorias.set(c));
    this.api.get<Proveedor[]>('/proveedores').subscribe(p => this.proveedores.set(p));
  }

  toggleProveedor(id: number) {
    const cur  = this.form.value.proveedorIds ?? [];
    const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
    this.form.patchValue({ proveedorIds: next });
  }

  isSelected(id: number) {
    return (this.form.value.proveedorIds ?? []).includes(id);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.svc.crear(this.form.value as any).subscribe({
      next: () => this.router.navigate(['/productos']),
      error: () => this.loading.set(false),
    });
  }

  err(f: string) {
    const c = this.form.get(f);
    return !!(c?.invalid && c.touched);
  }
}