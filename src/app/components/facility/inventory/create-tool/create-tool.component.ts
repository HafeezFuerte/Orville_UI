import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-create-tool',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-tool.component.html',
  styleUrl: './create-tool.component.scss'
})
export class CreateToolComponent {
  private router = inject(Router);

  name = '';
  description = '';
  toolType: string | null = null;
  storeroom: string | null = null;
  ratePerHour = '';
  minimumQuantity = '';
  costType: string | null = null;

  toolTypeOptions = [
    'Adjustable Wrench 10"',
    'Adjustable Spanner 12 inches',
    'Cutting Plier 6 inches',
    'Spanner Set'
  ];
  storeroomOptions = ['GH Warehouse', 'Al Barsha Store'];
  costTypeOptions = ['FIFO', 'LIFO', 'Average'];

  individuallyTracked = false;

  goBack(): void {
    void this.router.navigate(['/facility/inventory/tools']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/tools']);
  }
}
