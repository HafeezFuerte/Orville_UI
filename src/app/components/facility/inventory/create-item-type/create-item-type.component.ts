import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-create-item-type',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-item-type.component.html',
  styleUrl: './create-item-type.component.scss'
})
export class CreateItemTypeComponent {
  private router = inject(Router);

  name = '';
  description = '';
  itemCode = '';
  uom: string | null = null;
  category: string | null = null;
  sellingPrice = '';
  minimumQuantity = '';
  costType: string | null = null;

  uomOptions = ['pcs', 'm', 'kg', 'L', 'box'];
  categoryOptions = ['Plumbing', 'Civil', 'Carpentry', 'General'];
  costTypeOptions = ['FIFO', 'LIFO', 'Average'];

  isRotating = false;
  approvalNeeded = false;
  isLotType = false;

  goBack(): void {
    void this.router.navigate(['/facility/inventory/item-types']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/item-types']);
  }
}