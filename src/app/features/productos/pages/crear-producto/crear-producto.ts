import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto';
import { ApiService }      from '../../../../core/services/api';
import { Categoria }       from '../../../../shared/interfaces/categoria.interface';
import { Proveedor }       from '../../../../shared/interfaces/proveedor.interface';
import { EMPAQUES }        from '../../../../shared/enums/empaques.enum';
import { LucideAngularModule } from 'lucide-angular';
import {
  RefreshCcw 
} from 'lucide-angular';


@Component({
  selector: 'app-crear-producto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  templateUrl: './crear-producto.html',
})
export class CrearProducto implements OnInit {
  private fb     = inject(FormBuilder);
  private svc    = inject(ProductoService);
  private api    = inject(ApiService);
  private router = inject(Router);

  icon = { regenerar: RefreshCcw };

  categorias  = signal<Categoria[]>([]);
  proveedores = signal<Proveedor[]>([]);
  loading     = signal(false);

  // Usa los valores correctos con tilde
  empaques = EMPAQUES;

  form = this.fb.group({
    codigo:             [{ value: '', disabled: true }],
    nombre:             ['', Validators.required],
    peso:               [null as number | null, [Validators.required, Validators.min(0.001)]],
    cantidadAlmacenada: [0,  [Validators.required, Validators.min(0)]],
    tipoEmpaque:        ['cartón', Validators.required],
    precioUnitario:     [null as number | null, [Validators.required, Validators.min(0)]],
    categoriaId:        [null as number | null, Validators.required],
    proveedorIds:       [[] as number[]],
  });

  ngOnInit() {
    this.api.get<Categoria[]>('/categorias').subscribe(c => this.categorias.set(c));
    this.api.get<Proveedor[]>('/proveedores').subscribe(p => this.proveedores.set(p));
    this.generarCodigo();
    this.form.get('categoriaId')?.valueChanges.subscribe(() => this.generarCodigo());
  }

  generarCodigoManual() { this.generarCodigo(); }

  private generarCodigo() {
    const catId   = this.form.get('categoriaId')?.value;
    const cat     = this.categorias().find(c => c.id === catId);
    const prefijo = cat ? cat.nombre.substring(0, 3).toUpperCase() : 'PRD';
    const sufijo  = Date.now().toString().slice(-5);
    this.form.get('codigo')?.setValue(`${prefijo}-${sufijo}`);
  }

  toggleProveedor(id: number) {
    const cur  = this.form.value.proveedorIds ?? [];
    const next = cur.includes(id) ? cur.filter((x: number) => x !== id) : [...cur, id];
    this.form.patchValue({ proveedorIds: next });
  }

  isSelected(id: number): boolean {
    return (this.form.value.proveedorIds ?? []).includes(id);
  }

  selectedFile = signal<File | null>(null);

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const payload = this.form.getRawValue();
    this.svc.crear(payload as any).subscribe({
      next: (prod: any) => {
        const file = this.selectedFile();
        if (file && prod.id) {
          this.svc.subirImagen(prod.id, file).subscribe({
            next: () => this.router.navigate(['/productos']),
            error: () => {
              alert('Producto creado pero hubo un error al subir la imagen.');
              this.loading.set(false);
            }
          });
        } else {
          this.router.navigate(['/productos']);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  err(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c.touched);
  }
}