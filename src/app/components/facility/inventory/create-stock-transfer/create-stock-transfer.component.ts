import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

interface TransferLine {
  type: string | null;
  name: string | null;
  qty: string;
}

@Component({
  selector: 'app-create-stock-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-stock-transfer.component.html',
  styleUrl: './create-stock-transfer.component.scss'
})
export class CreateStockTransferComponent {
  private router = inject(Router);

  subject = '';
  description = '';
  fromStore: string | null = null;
  toStore: string | null = null;
  transferDate = '';
  expectedArrival = '';
  transferredBy: string | null = null;

  storeOptions = ['GH Warehouse', 'Al Barsha Store'];
  transferredByOptions = ['Prashanth', 'Ali Raza', 'Pritham', 'Jainul Aabuddin'];
  typeOptions = ['Item', 'Tool'];
  itemOptions = [
    'Jotun Fenomastic Smooth Silk Twilight',
    'PVC Pipe 20mm',
    'LED Downlight 12W',
    'Silicone Sealant White'
  ];
  toolOptions = [
    'Grinder Machine Makita',
    'Adjustable Wrench 10"',
    'Drill Machine Bosch',
    'Hammer Claw 16oz'
  ];

  lines: TransferLine[] = [{ type: 'Item', name: null, qty: '' }];

  goBack(): void {
    void this.router.navigate(['/facility/inventory/stock-transfer']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/stock-transfer']);
  }

  addLine(): void {
    this.lines = [...this.lines, { type: 'Item', name: null, qty: '' }];
  }

  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      this.lines = [{ type: 'Item', name: null, qty: '' }];
      return;
    }
    this.lines = this.lines.filter((_, i) => i !== index);
  }

  nameOptionsFor(type: string | null): string[] {
    return type === 'Tool' ? this.toolOptions : this.itemOptions;
  }

  namePlaceholder(type: string | null): string {
    return type === 'Tool' ? 'Select tool' : 'Select item';
  }

  onTypeChange(line: TransferLine): void {
    line.name = null;
  }
}
