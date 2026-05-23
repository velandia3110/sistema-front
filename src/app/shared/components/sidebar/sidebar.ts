import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  children?: { label: string; path: string }[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  open = input(true);

  nav: NavItem[] = [
    { label: 'Dashboard',   path: '/dashboard',   icon: '📊' },
    { label: 'Productos',   path: '/productos',   icon: '📦' },
    { label: 'Clientes',    path: '/clientes',    icon: '👥' },
    { label: 'Proveedores', path: '/proveedores', icon: '🏭' },
    { label: 'Ventas',      path: '/ventas/crear', icon: '🛒' },
    {
      label: 'Reportes', path: '', icon: '📈',
      children: [
        { label: 'Clientes frecuentes', path: '/reportes/clientes-frecuentes' },
      ]
    },
  ];

  expanded: Record<string, boolean> = {};

  toggle(label: string) {
    this.expanded[label] = !this.expanded[label];
  }
}