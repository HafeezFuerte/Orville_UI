import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface StoreroomRow {
  id: string;
  storeName: string;
  description: string;
  location: string;
  storekeeper: string;
  approval: boolean;
  gatePass: boolean;
}

@Component({
  selector: 'app-storeroom-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './storeroom-list.component.html',
  styleUrl: './storeroom-list.component.scss'
})
export class StoreroomListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;

  rows: StoreroomRow[] = [
    {
      id: '563',
      storeName: 'Al Barsha Store',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    },
    {
      id: '561',
      storeName: 'Al Nahda Store',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    },
    {
      id: '529',
      storeName: 'Al Widad Store',
      description: 'N/A',
      location: 'Abu Hail',
      storekeeper: 'N/A',
      approval: true,
      gatePass: false
    },
    {
      id: '562',
      storeName: 'Bur Dubai Store',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    },
    {
      id: '560',
      storeName: 'GH Warehouse',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: true,
      gatePass: true
    },
    {
      id: '545',
      storeName: 'Main Store',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'Ali Raza',
      approval: true,
      gatePass: false
    },
    {
      id: '589',
      storeName: 'Nada Rigga Store',
      description: 'Nada Rigga Store',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    },
    {
      id: '590',
      storeName: 'Noor Talib Store',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    },
    {
      id: '591',
      storeName: 'Store Room A',
      description: 'N/A',
      location: 'N/A',
      storekeeper: 'N/A',
      approval: false,
      gatePass: false
    }
  ];

  get filteredRows(): StoreroomRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.storeName.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.location.toLowerCase().includes(q) ||
        row.storekeeper.toLowerCase().includes(q)
    );
  }

  get totalRecords(): number {
    return this.filteredRows.length;
  }

  get startRecord(): number {
    return this.totalRecords === 0 ? 0 : 1;
  }

  get endRecord(): number {
    return this.totalRecords;
  }

  get totalPages(): number {
    return 1;
  }

  get displayPage(): number {
    return 1;
  }

  chipClass(value: boolean): string {
    return value ? 'is-yes' : 'is-no';
  }

  chipLabel(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  createStoreroom(): void {
    void this.router.navigate(['/facility/inventory/storerooms/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/storerooms', id]);
  }
}