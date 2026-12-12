import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-create-service',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-service.component.html',
  styleUrl: './create-service.component.scss'
})
export class CreateServiceComponent {
  private router = inject(Router);

  name = '';
  description = '';
  durationHr = '';
  paymentType: string | null = null;
  buyingPrice = '';
  sellingPrice = '';

  paymentTypeOptions = ['Fixed', 'Hourly', 'Variable'];

  goBack(): void {
    void this.router.navigate(['/facility/inventory/services']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/services']);
  }
}
