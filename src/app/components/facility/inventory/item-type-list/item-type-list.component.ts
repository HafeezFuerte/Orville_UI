import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface ItemTypeRow {
  id: string;
  itemName: string;
  itemCode: string;
  uom: string;
  sellingPrice: string;
  minimumQty: string;
  category: string;
}

@Component({
  selector: 'app-item-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './item-type-list.component.html',
  styleUrl: './item-type-list.component.scss'
})
export class ItemTypeListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;

  /** Figma demo total */
  readonly demoTotalRecords = 6177;
  readonly demoTotalPages = 618;

  rows: ItemTypeRow[] = [
    {
      id: '76805',
      itemName: 'Water Heater Vertical 50Ltr Milano',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 240.00',
      minimumQty: 'N/A',
      category: 'Plumbing'
    },
    {
      id: '109236',
      itemName: 'PVC Gurmala',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'N/A',
      minimumQty: 'N/A',
      category: 'Civil'
    },
    {
      id: '80455',
      itemName: 'Knife Uken',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 5.00',
      minimumQty: 'N/A',
      category: 'Carpentry'
    },
    {
      id: '73944',
      itemName: 'Hexa Blade',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 3.00',
      minimumQty: 'N/A',
      category: 'Carpentry'
    },
    {
      id: '124938',
      itemName: 'UPVC Cross Tee 4"',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'N/A',
      minimumQty: 'N/A',
      category: 'Plumbing'
    },
    {
      id: '124939',
      itemName: 'File Triangle 8"',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'N/A',
      minimumQty: 'N/A',
      category: 'General'
    },
    {
      id: '74161',
      itemName: 'UPVC Socket 1-1/2',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 2.00',
      minimumQty: 'N/A',
      category: 'Plumbing'
    },
    {
      id: '88210',
      itemName: 'Ball Valve 1/2" Brass',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 18.00',
      minimumQty: 'N/A',
      category: 'Plumbing'
    },
    {
      id: '99102',
      itemName: 'Silicone Sealant Clear 280ml',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'AED 12.50',
      minimumQty: 'N/A',
      category: 'General'
    },
    {
      id: '77033',
      itemName: 'Gypsum Board 12mm',
      itemCode: 'N/A',
      uom: 'pcs',
      sellingPrice: 'N/A',
      minimumQty: 'N/A',
      category: 'Civil'
    }
  ];

  get filteredRows(): ItemTypeRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.itemName.toLowerCase().includes(q) ||
        row.itemCode.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return this.pageSize;
  }

  createItemType(): void {
    void this.router.navigate(['/facility/inventory/item-types/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/item-types', id]);
  }
}