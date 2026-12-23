import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

interface ToolTxRow {
  id: string;
  tool: string;
  storeroom: string;
  quantity: string;
  remainingQty: string;
  issuedTo: string;
  type: string;
  transactionTime: string;
}

@Component({
  selector: 'app-tool-transaction-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './tool-transaction-list.component.html',
  styleUrl: './tool-transaction-list.component.scss'
})
export class ToolTransactionListComponent {
  searchQuery = '';
  pageSize = 50;
  typeFilter = 'All Transactions';
  typeOptions = ['All Transactions', 'Use', 'Issue', 'Addition', 'Return'];

  getTypeLabelKey(opt: string): string {
    const map: Record<string, string> = {
      'All Transactions': 'web.inventory.toolTransactions.optAllTransactions',
      'Use': 'web.inventory.toolTransactions.optUse',
      'Issue': 'web.inventory.toolTransactions.optIssue',
      'Addition': 'web.inventory.toolTransactions.optAddition',
      'Return': 'web.inventory.toolTransactions.optReturn'
    };
    return map[opt] || opt;
  }

  readonly demoTotalRecords = 1525;
  readonly demoTotalPages = 31;

  rows: ToolTxRow[] = [
    {
      id: '30656',
      tool: 'Grinder Machine Makita',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: '1.00',
      issuedTo: 'Jainul Aabuddin Ansarai',
      type: 'Issue',
      transactionTime: '24-11-2026 13:10'
    },
    {
      id: '30640',
      tool: 'Adjustable Wrench 10"',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: '1.00',
      issuedTo: 'N/A',
      type: 'Addition',
      transactionTime: '24-11-2026 11:42'
    },
    {
      id: '30612',
      tool: 'Drill Machine Bosch',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      remainingQty: '0.00',
      issuedTo: 'Ali Raza',
      type: 'Use',
      transactionTime: '23-11-2026 16:05'
    },
    {
      id: '30598',
      tool: 'Hammer Claw 16oz',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: '1.00',
      issuedTo: 'Pritham',
      type: 'Issue',
      transactionTime: '23-11-2026 10:20'
    },
    {
      id: '30570',
      tool: 'Pipe Bender Machine',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: 'N/A',
      issuedTo: 'N/A',
      type: 'Addition',
      transactionTime: '22-11-2026 14:55'
    },
    {
      id: '30544',
      tool: 'Screwdriver Set',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      remainingQty: '2.00',
      issuedTo: 'Jainul Aabuddin Ansarai',
      type: 'Issue',
      transactionTime: '22-11-2026 09:30'
    },
    {
      id: '30520',
      tool: 'Spirit Level 24"',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: '1.00',
      issuedTo: 'Ali Raza',
      type: 'Use',
      transactionTime: '21-11-2026 15:18'
    },
    {
      id: '30495',
      tool: 'Tape Measure 5m',
      storeroom: 'Al Barsha Store',
      quantity: '2.00',
      remainingQty: '2.00',
      issuedTo: 'N/A',
      type: 'Addition',
      transactionTime: '21-11-2026 08:40'
    },
    {
      id: '30460',
      tool: 'Cutting Plier 6 inches',
      storeroom: 'Al Barsha Store',
      quantity: '1.00',
      remainingQty: '0.00',
      issuedTo: 'Pritham',
      type: 'Issue',
      transactionTime: '20-11-2026 17:02'
    },
    {
      id: '30422',
      tool: 'Spanner Set',
      storeroom: 'GH Warehouse',
      quantity: '1.00',
      remainingQty: '1.00',
      issuedTo: 'Ali Raza',
      type: 'Use',
      transactionTime: '20-11-2026 11:25'
    }
  ];

  get filteredRows(): ToolTxRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.rows.filter((row) => {
      const typeOk = this.typeFilter === 'All Transactions' || row.type === this.typeFilter;
      if (!typeOk) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        row.id.includes(q) ||
        row.tool.toLowerCase().includes(q) ||
        row.storeroom.toLowerCase().includes(q) ||
        row.issuedTo.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q)
      );
    });
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.demoTotalRecords);
  }
}
