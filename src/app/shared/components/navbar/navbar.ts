import { Component, output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular/src/icons';
import {
  Store
} from 'lucide';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  imports: [LucideAngularModule]
})
export class Navbar {
  toggleSidebar = output<void>();
  Shop: any = Store;
}