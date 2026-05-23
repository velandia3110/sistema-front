import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table.html',
})
export class Table {
  headers  = input<string[]>([]);
  loading  = input(false);
  empty    = input(false);
  emptyMsg = input('Sin datos');
}