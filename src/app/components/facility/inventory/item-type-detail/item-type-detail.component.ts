import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';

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
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './item-type-detail.component.html',
  styleUrl: './item-type-detail.component.scss'
})
export class ItemTypeDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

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
        this.loadDetail(id);
      }
    });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 122,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const row = res?.objResult?.table?.[0] || res?.objResult?.item_type?.[0] || null;
          if (!row) return;
          this.itemTypeId = String(row.code || code);
          this.name = row.item_name || row.name || '-';
          this.description = row.item_description || row.description || '-';
          this.itemCode = row.item_code || '-';
          this.category = row.category_name || row.category || '-';
          this.uom = row.uom || '-';
          this.costType = row.cost_type || '-';
          this.sellingPrice =
            row.selling_price != null && row.selling_price !== '' ? `AED ${Number(row.selling_price).toFixed(2)}` : '-';
          this.minimumQty = row.min_qty != null && row.min_qty !== '' ? String(row.min_qty) : '-';
          this.quantityMinimum = this.minimumQty;
          this.availableQty = Number(row.available_qty ?? row.current_balance ?? 0) || 0;
          this.lastPurchasedPrice =
            row.last_purchased_price != null && row.last_purchased_price !== ''
              ? `AED ${Number(row.last_purchased_price).toFixed(2)}`
              : '-';
          this.lastIssued = row.last_issued || row.last_issued_date || '-';
          this.lastPurchased = row.last_purchased || row.last_purchased_date || '-';
          this.isRotating = Boolean(row.is_rotating);
          this.approvalNeeded = Boolean(row.is_approval_needed);
          this.isLotType = Boolean(row.is_lot_type);
          this.trackedIndividually = this.isRotating ? 'Yes' : 'No';
          this.created = row.created_date || '—';
          this.lastUpdated = row.updated_date || row.modified_date || '—';
          this.storeroomRows = Array.isArray(res?.objResult?.table1) ? res.objResult.table1 : [];
          this.storeroomTotalAll = this.storeroomRows.length;
          this.transactions = Array.isArray(res?.objResult?.table2) ? res.objResult.table2 : [];
          this.txTotalAll = this.transactions.length;
          if (row.item_image) {
            this.hasPhoto = true;
            this.photoLabel = String(row.item_image).split('/').pop() || 'photo';
          }
        },
        error: () => {}
      });
  }

  deleteItemType(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 71,
        filterId: 25,
        filterText: this.itemTypeId,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.toastr.success('Item type deleted successfully', 'Success');
            this.goBack();
          } else {
            this.toastr.error(res?.message || 'Failed to delete item type', 'Error');
          }
        },
        error: () => {}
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
    void this.router.navigate(['/facility/inventory/item-types/create'], {
      queryParams: { code: this.itemTypeId }
    });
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