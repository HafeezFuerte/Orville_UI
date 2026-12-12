import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface ToolRow {
  id: string;
  toolName: string;
  storeroom: string;
  quantity: string;
  currentBalance: string;
  lastPurchased: string;
  lastPrice: string;
}

@Component({
  selector: 'app-tool-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './tool-list.component.html',
  styleUrl: './tool-list.component.scss'
})
export class ToolListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;
  storeroomFilter = 'All Storerooms';
  storeroomOptions = ['All Storerooms', 'GH Warehouse', 'Al Barsha Store'];

  readonly demoTotalRecords = 309;
  readonly demoTotalPages = 31;

  rows: ToolRow[] = [
    {
      id: '194430',
      toolName: 'Adjustable Wrench 10"',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      currentBalance: '1.00',
      lastPurchased: '15-11-2026',
      lastPrice: 'AED 15.00'
    },
    {
      id: '193208',
      toolName: 'Adjustable Spaner 10"',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      currentBalance: '0.00',
      lastPurchased: '30-10-2026',
      lastPrice: 'AED 35.00'
    },
    {
      id: '193207',
      toolName: 'Cutting Plier 6 inches',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      currentBalance: '0.00',
      lastPurchased: '30-10-2026',
      lastPrice: 'AED 15.00'
    },
    {
      id: '193206',
      toolName: 'Spanner Set',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      currentBalance: '0.00',
      lastPurchased: '30-10-2026',
      lastPrice: 'AED 95.00'
    },
    {
      id: '192880',
      toolName: 'Hammer Claw 16oz',
      storeroom: 'GH Warehouse',
      quantity: '2.00',
      currentBalance: '2.00',
      lastPurchased: '12-10-2026',
      lastPrice: 'AED 45.00'
    },
    {
      id: '192150',
      toolName: 'Drill Machine Bosch',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      currentBalance: '1.00',
      lastPurchased: '08-10-2026',
      lastPrice: 'AED 320.00'
    },
    {
      id: '191900',
      toolName: 'Screwdriver Set',
      storeroom: 'Al Barsha Store',
      quantity: '3.00',
      currentBalance: '2.00',
      lastPurchased: '07-10-2026',
      lastPrice: 'AED 55.00'
    },
    {
      id: '191524',
      toolName: 'Pipe Bender Machine',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      currentBalance: '1.00',
      lastPurchased: '07-10-2026',
      lastPrice: 'AED 510.00'
    },
    {
      id: '191100',
      toolName: 'Spirit Level 24"',
      storeroom: 'GH Warehouse',
      quantity: '2.00',
      currentBalance: '2.00',
      lastPurchased: '01-10-2026',
      lastPrice: 'AED 28.00'
    },
    {
      id: '190850',
      toolName: 'Tape Measure 5m',
      storeroom: 'Al Barsha Store',
      quantity: '4.00',
      currentBalance: '4.00',
      lastPurchased: '28-09-2026',
      lastPrice: 'AED 12.00'
    }
  ];

  get filteredRows(): ToolRow[] {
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
        row.toolName.toLowerCase().includes(q) ||
        row.storeroom.toLowerCase().includes(q)
      );
    });
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return this.pageSize;
  }

  createTool(): void {
    void this.router.navigate(['/facility/inventory/tools/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/tools', id]);
  }
}
