import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

type DetailTab = 'summary' | 'transactions' | 'related';

interface StoreroomBalanceRow {
  storeRoom: string;
  description: string;
  currentBalance: number;
  costType: string;
}

interface TransactionRow {
  time: string;
  storeroom: string;
  type: string;
  bin: string;
  lot: string;
  qty: string;
  remarks: string;
}

interface RelatedRecordRow {
  title: string;
  count: number;
  status: string;
}

interface Pager {
  search: string;
  pageIndex: number;
  pageSize: number;
}

@Component({
  selector: 'app-item-type-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './item-type-detail.component.html',
  styleUrl: './item-type-detail.component.scss'
})
export class ItemTypeDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  activeTab: DetailTab = 'summary';

  itemTypeId = '76805';
  name = 'Water Heater Vertical 50Ltr Milano';
  description = 'Water Heater Vertical 50Ltr Milano';
  itemCode = '-';
  category = 'Plumbing';
  uom = 'pcs';
  sellingPrice = 'AED 240.00';
  minimumQty = '-';
  costType = 'FIFO';
  lastPurchasedPrice = 'AED 320.00';
  availableQty = 0;
  quantityMinimum = '-';
  lastIssued = '20-11-2026';
  lastPurchased = '20-11-2026';
  trackedIndividually = 'No';
  isRotating = false;
  approvalNeeded = false;
  isLotType = false;
  created = '—';
  lastUpdated = '—';

  hasPhoto = true;
  photoLabel = 'water-heater.jpg';

  storeroomRows: StoreroomBalanceRow[] = [
    {
      storeRoom: 'GH Warehouse',
      description: '-',
      currentBalance: 0,
      costType: 'FIFO'
    }
  ];

  storeroomPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  storeroomTotalAll = 1;

  transactions: TransactionRow[] = [
    {
      time: '19-11-2026 17:36',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '2',
      remarks: '-'
    },
    {
      time: '15-10-2026 11:20',
      storeroom: 'GH Warehouse',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: 'WO #4821'
    },
    {
      time: '02-09-2026 09:05',
      storeroom: 'Main Store',
      type: 'Transfer',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '20-08-2026 16:44',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '3',
      remarks: '-'
    },
    {
      time: '11-07-2026 08:30',
      storeroom: 'GH Warehouse',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '2',
      remarks: '-'
    }
  ];

  txPager: Pager = { search: '', pageIndex: 0, pageSize: 10 };
  txTotalAll = 42;

  relatedRecords: RelatedRecordRow[] = [
    { title: 'Work Order Planned Items', count: 0, status: 'No records' },
    { title: 'Work Order Items', count: 2, status: 'Active' },
    { title: 'Service Inventory Reservation', count: 0, status: 'No records' },
    { title: 'Inventory Items', count: 1, status: 'Active' },
    { title: 'Purchase Order Lines', count: 0, status: 'No records' },
    { title: 'Item Transactions', count: 42, status: 'Active' }
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.itemTypeId = id;
      }
    });
  }

  get itemTypeLabel(): string {
    return `Item Type #${this.itemTypeId}`;
  }

  setTab(tab: DetailTab): void {
    this.activeTab = tab;
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/item-types']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/item-types/create']);
  }

  removePhoto(): void {
    this.hasPhoto = false;
  }

  filteredStoreroomRows(): StoreroomBalanceRow[] {
    return this.filterByQuery(this.storeroomRows, this.storeroomPager.search, (row) =>
      `${row.storeRoom} ${row.description}`.toLowerCase()
    );
  }

  filteredTransactions(): TransactionRow[] {
    return this.filterByQuery(this.transactions, this.txPager.search, (row) =>
      `${row.storeroom} ${row.type} ${row.time}`.toLowerCase()
    );
  }

  paginatedStorerooms(): StoreroomBalanceRow[] {
    return this.paginate(this.filteredStoreroomRows(), this.storeroomPager);
  }

  paginatedTransactions(): TransactionRow[] {
    return this.paginate(this.filteredTransactions(), this.txPager);
  }

  onPagerSearch(pager: Pager): void {
    pager.pageIndex = 0;
  }

  onPageSizeChange(pager: Pager): void {
    pager.pageIndex = 0;
  }

  startRecord(pager: Pager, total: number): number {
    if (total === 0) {
      return 0;
    }
    return pager.pageIndex * pager.pageSize + 1;
  }

  endRecord(pager: Pager, total: number): number {
    if (total === 0) {
      return 0;
    }
    return Math.min((pager.pageIndex + 1) * pager.pageSize, total);
  }

  displayPage(pager: Pager): number {
    return pager.pageIndex + 1;
  }

  totalPages(pager: Pager, total: number): number {
    return Math.max(1, Math.ceil(total / pager.pageSize));
  }

  previousPage(pager: Pager, total: number): void {
    if (pager.pageIndex > 0) {
      pager.pageIndex -= 1;
    }
  }

  nextPage(pager: Pager, total: number): void {
    if (pager.pageIndex < this.totalPages(pager, total) - 1) {
      pager.pageIndex += 1;
    }
  }

  goPage(pager: Pager, page: number, total: number): void {
    const idx = page - 1;
    if (idx >= 0 && idx < this.totalPages(pager, total)) {
      pager.pageIndex = idx;
    }
  }

  txTypeClass(type: string): string {
    if (type === 'Addition') {
      return 'it-tx-pill it-tx-pill--add';
    }
    if (type === 'Use') {
      return 'it-tx-pill it-tx-pill--use';
    }
    return 'it-tx-pill';
  }

  private filterByQuery<T>(rows: T[], query: string, pick: (row: T) => string): T[] {
    const q = query.trim().toLowerCase();
    if (!q) {
      return rows;
    }
    return rows.filter((row) => pick(row).includes(q));
  }

  private paginate<T>(rows: T[], pager: Pager): T[] {
    const start = pager.pageIndex * pager.pageSize;
    return rows.slice(start, start + pager.pageSize);
  }
}