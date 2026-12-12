import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface ItemRow {
  id: string;
  itemName: string;
  storeroom: string;
  availableQty: string;
  minimumQty: string;
  lastPurchased: string;
  lastPrice: string;
  vendor: string;
}

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './inventory-list.component.html',
  styleUrl: './inventory-list.component.scss'
})
export class InventoryListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;
  storeroomFilter = 'All Storerooms';
  storeroomOptions = ['All Storerooms', 'GH Warehouse', 'Bur Dubai Store', 'Al Barsha Store'];

  readonly demoTotalRecords = 4135;
  readonly demoTotalPages = 414;

  rows: ItemRow[] = [
    {
      id: '101587',
      itemName: 'Brass Reducer 1/2 inches x 1/4 inches',
      storeroom: 'GH Warehouse',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '21-11-2026',
      lastPrice: 'AED 15.00',
      vendor: 'N/A'
    },
    {
      id: '101698',
      itemName: 'Junction Box 4 Way 20MM',
      storeroom: 'GH Warehouse',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '23-11-2026',
      lastPrice: 'AED 3.50',
      vendor: 'N/A'
    },
    {
      id: '101612',
      itemName: 'Light Ceiling Surface 18W White',
      storeroom: 'Bur Dubai Store',
      availableQty: '10.00',
      minimumQty: 'N/A',
      lastPurchased: '20-11-2026',
      lastPrice: 'AED 45.00',
      vendor: 'N/A'
    },
    {
      id: '101550',
      itemName: 'PVC Pipe 20mm',
      storeroom: 'Al Barsha Store',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '19-11-2026',
      lastPrice: 'AED 8.00',
      vendor: 'N/A'
    },
    {
      id: '101540',
      itemName: 'LED Downlight 12W',
      storeroom: 'GH Warehouse',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '18-11-2026',
      lastPrice: 'AED 28.00',
      vendor: 'N/A'
    },
    {
      id: '101520',
      itemName: 'Silicone Sealant White',
      storeroom: 'Al Barsha Store',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '17-11-2026',
      lastPrice: 'AED 12.00',
      vendor: 'N/A'
    },
    {
      id: '101505',
      itemName: 'Copper Elbow 15mm',
      storeroom: 'Bur Dubai Store',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '16-11-2026',
      lastPrice: 'AED 6.50',
      vendor: 'N/A'
    },
    {
      id: '101490',
      itemName: 'Cable Tie Pack 100',
      storeroom: 'GH Warehouse',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '15-11-2026',
      lastPrice: 'AED 9.00',
      vendor: 'N/A'
    },
    {
      id: '101470',
      itemName: 'Water Heater Element 3kW',
      storeroom: 'Al Barsha Store',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '14-11-2026',
      lastPrice: 'AED 95.00',
      vendor: 'N/A'
    },
    {
      id: '101455',
      itemName: 'Door Closer Hydraulic',
      storeroom: 'GH Warehouse',
      availableQty: '0.00',
      minimumQty: 'N/A',
      lastPurchased: '13-11-2026',
      lastPrice: 'AED 120.00',
      vendor: 'N/A'
    }
  ];

  get filteredRows(): ItemRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.rows.filter((row) => {
      const roomOk =
        this.storeroomFilter === 'All Storerooms' || row.storeroom === this.storeroomFilter;
      if (!roomOk) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        row.id.includes(q) ||
        row.itemName.toLowerCase().includes(q) ||
        row.storeroom.toLowerCase().includes(q) ||
        row.vendor.toLowerCase().includes(q)
      );
    });
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.demoTotalRecords);
  }

  createItem(): void {
    void this.router.navigate(['/facility/inventory/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/items', id]);
  }
}
