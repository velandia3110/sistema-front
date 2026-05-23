import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar }  from '../../shared/components/navbar/navbar';
import { Sidebar } from '../../shared/components/sidebar/sidebar';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, Navbar, Sidebar],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  sidebarOpen = signal(true);
  toggle() { this.sidebarOpen.update(v => !v); }
}