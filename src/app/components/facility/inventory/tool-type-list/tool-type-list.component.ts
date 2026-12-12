import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface ToolTypeRow {
  id: string;
  toolName: string;
  toolCode: string;
  sellingPrice: string;
  category: string;
  currentQty: string;
  lastIssued: string;
}

@Component({
  selector: 'app-tool-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './tool-type-list.component.html',
  styleUrl: './tool-type-list.component.scss'
})
export class ToolTypeListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;

  readonly demoTotalRecords = 375;
  readonly demoTotalPages = 38;

  rows: ToolTypeRow[] = [
    {
      id: '13494',
      toolName: 'Adjustable Spanner 10"',
      toolCode: 'N/A',
      sellingPrice: 'N/A',
      category: 'N/A',
      currentQty: '0.00',
      lastIssued: '30-10-2026'
    },
    {
      id: '13480',
      toolName: 'Adjustable Spanner 10 Inches',
      toolCode: '4000666666011',
      sellingPrice: 'AED 28.00',
      category: 'Carpentry',
      currentQty: '1.00',
      lastIssued: '04-09-2026'
    },
    {
      id: '13334',
      toolName: 'Adjustable Spanner 12 inches',
      toolCode: '1500011111110075',
      sellingPrice: 'AED 35.00',
      category: 'N/A',
      currentQty: '9.00',
      lastIssued: '23-09-2026'
    },
    {
      id: '13310',
      toolName: 'Adjustable Spanner 18 inches Emerald',
      toolCode: 'N/A',
      sellingPrice: 'N/A',
      category: 'N/A',
      currentQty: '0.00',
      lastIssued: 'N/A'
    },
    {
      id: '13290',
      toolName: 'Adjustable Spanner 6 inches',
      toolCode: 'N/A',
      sellingPrice: 'AED 18.00',
      category: 'Plumbing',
      currentQty: '2.00',
      lastIssued: '12-08-2026'
    },
    {
      id: '13255',
      toolName: 'Adjustable Spanner 8 inches',
      toolCode: 'N/A',
      sellingPrice: 'N/A',
      category: 'Carpentry',
      currentQty: '1.00',
      lastIssued: '01-07-2026'
    },
    {
      id: '15152',
      toolName: 'Adjustable Wrench 10" Taparia',
      toolCode: 'N/A',
      sellingPrice: 'N/A',
      category: 'Plumbing',
      currentQty: '0.00',
      lastIssued: '04-09-2026'
    },
    {
      id: '13429',
      toolName: 'Air Blower',
      toolCode: '150004444440014',
      sellingPrice: 'AED 125.00',
      category: 'N/A',
      currentQty: '2.00',
      lastIssued: '24-06-2026'
    },
    {
      id: '13218',
      toolName: 'Air Compressor 100Ltrs 2.5HP Value Max',
      toolCode: '4000666666050',
      sellingPrice: 'AED 1,190.00',
      category: 'N/A',
      currentQty: '1.00',
      lastIssued: 'N/A'
    },
    {
      id: '13101',
      toolName: 'Allen Key Set',
      toolCode: 'N/A',
      sellingPrice: 'AED 45.00',
      category: 'General',
      currentQty: '3.00',
      lastIssued: '15-05-2026'
    }
  ];

  get filteredRows(): ToolTypeRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.toolName.toLowerCase().includes(q) ||
        row.toolCode.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return this.pageSize;
  }

  createToolType(): void {
    void this.router.navigate(['/facility/inventory/tool-types/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/tool-types', id]);
  }
}
