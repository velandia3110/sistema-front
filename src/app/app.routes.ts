import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/home/home').then(m => m.Home)
      },

      // Productos
      {
        path: 'productos',
        loadComponent: () =>
          import('./features/productos/pages/lista-productos/lista-productos').then(m => m.ListaProductos)
      },
      {
        path: 'productos/crear',
        loadComponent: () =>
          import('./features/productos/pages/crear-producto/crear-producto').then(m => m.CrearProducto)
      },

      // Clientes
      {
        path: 'clientes',
        loadComponent: () =>
          import('./features/clientes/pages/lista-clientes/lista-clientes').then(m => m.ListaClientes)
      },

      // Proveedores
      {
        path: 'proveedores',
        loadComponent: () =>
          import('./features/proveedores/pages/lista-proveedores/lista-proveedores').then(m => m.ListaProveedores)
      },

      // Compras
      {
        path: 'compras',
        loadComponent: () =>
          import('./features/compras/pages/lista-compras/lista-compras').then(m => m.ListaCompras)
      },
      {
        path: 'compras/crear',
        loadComponent: () =>
          import('./features/compras/pages/crear-compra/crear-compra').then(m => m.CrearCompra)
      },

      // Ventas
      {
        path: 'ventas/crear',
        loadComponent: () =>
          import('./features/ventas/pages/crear-venta/crear-venta').then(m => m.CrearVenta)
      },
      {
        path: 'ventas/:id/resumen',
        loadComponent: () =>
          import('./features/ventas/pages/resumen-venta/resumen-venta').then(m => m.ResumenVenta)
      },

      // Reportes
      {
        path: 'reportes/clientes-frecuentes',
        loadComponent: () =>
          import('./features/reportes/pages/clientes-frecuentes/clientes-frecuentes').then(m => m.ClientesFrecuentes)
      },

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];