import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface StockTransferRow {
  id: string;
  subject: string;
  expectedCompletion: string;
  createdBy: string;
  createdTime: string;
  fromStore: string;
  initiatedOn: string;
  transferredBy: string;
  toStore: string;
}

@Component({
  selector: 'app-stock-transfer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './stock-transfer-list.component.html',
  styleUrl: './stock-transfer-list.component.scss'
})
export class StockTransferListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;
  statusFilter = 'All Transfer Requests';
  statusOptions = ['All Transfer Requests', 'Draft', 'Submitted', 'In Transit', 'Completed'];

  readonly demoTotalRecords = 12;
  readonly demoTotalPages = 2;

  rows: StockTransferRow[] = [
    {
      id: '1201',
      subject: 'Stock Transfer Ashkar mistakenly issued',
      expectedCompletion: '28-11-2026',
      createdBy: 'Prashanth',
      createdTime: '24-11-2026 09:15',
      fromStore: 'GH Warehouse',
      initiatedOn: '24-11-2026',
      transferredBy: 'Prashanth',
      toStore: 'Al Barsha Store'
    },
    {
      id: '1198',
      subject: 'Tools transfer – grinder & drill',
      expectedCompletion: '26-11-2026',
      createdBy: 'Ali Raza',
      createdTime: '23-11-2026 14:40',
      fromStore: 'Al Barsha Store',
      initiatedOn: '23-11-2026',
      transferredBy: 'Ali Raza',
      toStore: 'GH Warehouse'
    },
    {
      id: '1192',
      subject: 'Filters for FAHU AMC',
      expectedCompletion: '30-11-2026',
      createdBy: 'Pritham',
      createdTime: '22-11-2026 11:05',
      fromStore: 'GH Warehouse',
      initiatedOn: '22-11-2026',
      transferredBy: 'Pritham',
      toStore: 'Al Barsha Store'
    },
    {
      id: '1185',
      subject: 'Paint stock rebalance – Tower A',
      expectedCompletion: '25-11-2026',
      createdBy: 'Jainul Aabuddin',
      createdTime: '21-11-2026 16:22',
      fromStore: 'Al Barsha Store',
      initiatedOn: '21-11-2026',
      transferredBy: 'Jainul Aabuddin',
      toStore: 'GH Warehouse'
    },
    {
      id: '1179',
      subject: 'Electrical consumables restock',
      expectedCompletion: '27-11-2026',
      createdBy: 'Prashanth',
      createdTime: '20-11-2026 10:48',
      fromStore: 'GH Warehouse',
      initiatedOn: '20-11-2026',
      transferredBy: 'Prashanth',
      toStore: 'Al Barsha Store'
    },
    {
      id: '1170',
      subject: 'Plumbing fittings transfer',
      expectedCompletion: '24-11-2026',
      createdBy: 'Ali Raza',
      createdTime: '19-11-2026 13:30',
      fromStore: 'GH Warehouse',
      initiatedOn: '19-11-2026',
      transferredBy: 'Ali Raza',
      toStore: 'Al Barsha Store'
    },
    {
      id: '1164',
      subject: 'Spare motors relocation',
      expectedCompletion: '29-11-2026',
      createdBy: 'Pritham',
      createdTime: '18-11-2026 09:00',
      fromStore: 'Al Barsha Store',
      initiatedOn: '18-11-2026',
      transferredBy: 'Pritham',
      toStore: 'GH Warehouse'
    },
    {
      id: '1158',
      subject: 'Safety PPE bulk move',
      expectedCompletion: '22-11-2026',
      createdBy: 'Prashanth',
      createdTime: '17-11-2026 15:12',
      fromStore: 'GH Warehouse',
      initiatedOn: '17-11-2026',
      transferredBy: 'Prashanth',
      toStore: 'Al Barsha Store'
    },
    {
      id: '1151',
      subject: 'Lighting fixtures swap',
      expectedCompletion: '21-11-2026',
      createdBy: 'Ali Raza',
      createdTime: '16-11-2026 11:45',
      fromStore: 'Al Barsha Store',
      initiatedOn: '16-11-2026',
      transferredBy: 'Ali Raza',
      toStore: 'GH Warehouse'
    },
    {
      id: '1144',
      subject: 'AC gas cylinders transfer',
      expectedCompletion: '20-11-2026',
      createdBy: 'Jainul Aabuddin',
      createdTime: '15-11-2026 08:20',
      fromStore: 'GH Warehouse',
      initiatedOn: '15-11-2026',
      transferredBy: 'Jainul Aabuddin',
      toStore: 'Al Barsha Store'
    }
  ];

  get filteredRows(): StockTransferRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.subject.toLowerCase().includes(q) ||
        row.fromStore.toLowerCase().includes(q) ||
        row.toStore.toLowerCase().includes(q) ||
        row.createdBy.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.filteredRows.length);
  }

  createTransfer(): void {
    void this.router.navigate(['/facility/inventory/stock-transfer/create']);
  }
}
