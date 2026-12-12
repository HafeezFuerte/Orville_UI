import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-create-tool-type',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-tool-type.component.html',
  styleUrl: './create-tool-type.component.scss'
})
export class CreateToolTypeComponent {
  private router = inject(Router);

  name = '';
  description = '';
  toolCode = '';
  category: string | null = null;
  sellingPricePerHour = '';
  minimumQuantity = '';

  categoryOptions = ['Plumbing', 'Civil', 'Carpentry', 'General'];

  isRotating = false;
  approvalNeeded = false;

  goBack(): void {
    void this.router.navigate(['/facility/inventory/tool-types']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/tool-types']);
  }
}
