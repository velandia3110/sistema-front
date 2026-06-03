import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular/src/icons';
import {
  LayoutDashboard,
  Package,
  Users,
  Factory,
  ShoppingCart,
  LineChart,
  ShoppingBag,
} from 'lucide';


interface NavItem {
  label: string;
  path: string;
  icon?: any;
  children?: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, LucideAngularModule],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  open = input(true);

  nav: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Productos', path: '/productos', icon: Package },
    { label: 'Clientes', path: '/clientes', icon: Users },
    { label: 'Proveedores', path: '/proveedores', icon: Factory },
    { label: 'Ventas', path: '/ventas/crear', icon: ShoppingCart },
    { label: 'Compras', path: '/compras', icon: ShoppingBag },
    {
      label: 'Reportes', path: '', icon: LineChart,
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