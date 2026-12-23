import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

interface ItemTxRow {
  id: string;
  item: string;
  approvedState: string;
  bin: string;
  createdBy: string;
  createdTime: string;
  gatePass: string;
  invReservation: string;
}

@Component({
  selector: 'app-item-transaction-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './item-transaction-list.component.html',
  styleUrl: './item-transaction-list.component.scss'
})
export class ItemTransactionListComponent {
  searchQuery = '';
  pageSize = 50;
  movementFilter = 'Stock Movement';
  movementOptions = ['Stock Movement', 'Issue', 'Return', 'Addition', 'Adjustment'];

  getMovementLabelKey(opt: string): string {
    const map: Record<string, string> = {
      'Stock Movement': 'web.inventory.itemTransactions.optStockMovement',
      'Issue': 'web.inventory.itemTransactions.optIssue',
      'Return': 'web.inventory.itemTransactions.optReturn',
      'Addition': 'web.inventory.itemTransactions.optAddition',
      'Adjustment': 'web.inventory.itemTransactions.optAdjustment'
    };
    return map[opt] || opt;
  }

  readonly demoTotalRecords = 6291;
  readonly demoTotalPages = 126;

  rows: ItemTxRow[] = [
    {
      id: '188308',
      item: 'Jotun Fenomastic Smooth Silk Twilight',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Pritham',
      createdTime: '24-11-2026 14:22',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188291',
      item: 'PVC Pipe 20mm',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Ali Raza',
      createdTime: '24-11-2026 11:05',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188250',
      item: 'LED Downlight 12W',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Pritham',
      createdTime: '23-11-2026 16:40',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188214',
      item: 'Silicone Sealant White',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Jainul Aabuddin',
      createdTime: '23-11-2026 10:18',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188180',
      item: 'Copper Elbow 15mm',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Ali Raza',
      createdTime: '22-11-2026 15:02',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188155',
      item: 'Cable Tie Pack 100',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Pritham',
      createdTime: '22-11-2026 09:45',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188120',
      item: 'Water Heater Element 3kW',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Ali Raza',
      createdTime: '21-11-2026 13:30',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188098',
      item: 'AC Gas R410A',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Pritham',
      createdTime: '21-11-2026 08:12',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188060',
      item: 'Door Closer Hydraulic',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Jainul Aabuddin',
      createdTime: '20-11-2026 17:55',
      gatePass: 'N/A',
      invReservation: 'N/A'
    },
    {
      id: '188022',
      item: 'Paint Roller Set',
      approvedState: '3',
      bin: 'Virtual',
      createdBy: 'Ali Raza',
      createdTime: '20-11-2026 12:08',
      gatePass: 'N/A',
      invReservation: 'N/A'
    }
  ];

  get filteredRows(): ItemTxRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.item.toLowerCase().includes(q) ||
        row.createdBy.toLowerCase().includes(q) ||
        row.bin.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.demoTotalRecords);
  }
}
