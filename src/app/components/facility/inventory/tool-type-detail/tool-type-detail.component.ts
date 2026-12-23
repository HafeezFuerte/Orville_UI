import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';

type DetailTab = 'summary' | 'transactions';
type NotesTab = 'notes' | 'documents';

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

interface Pager {
  search: string;
  pageIndex: number;
  pageSize: number;
}

@Component({
  selector: 'app-tool-type-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './tool-type-detail.component.html',
  styleUrl: './tool-type-detail.component.scss'
})
export class ToolTypeDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  activeTab: DetailTab = 'summary';
  notesTab: NotesTab = 'notes';

  toolTypeId = '13334';
  name = 'Adjustable Spanner 12 inches';
  description = 'Adjustable Spanner 12"';
  toolCode = '1500011111110075';
  category = '-';
  sellingPricePerHour = 'AED 35.00';
  minimumQty = '-';
  costType = 'FIFO';
  currentBalance = 9;
  availableQty = 16;
  lastIssued = '23-09-2026';
  lastPurchased = '23-09-2026';
  trackedIndividually = 'No';
  isRotating = false;
  approvalNeeded = false;
  created = '—';
  modified = '—';

  hasPhoto = true;
  photoLabel = 'adjustable-spanner.jpg';

  storeroomRows: StoreroomBalanceRow[] = [
    {
      storeRoom: 'GH Warehouse',
      description: '-',
      currentBalance: 16,
      costType: 'FIFO'
    }
  ];

  storeroomPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  storeroomTotalAll = 1;

  transactions: TransactionRow[] = [
    {
      time: '23-09-2026 14:20',
      storeroom: 'GH Warehouse',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: 'WO #5102'
    },
    {
      time: '12-08-2026 10:05',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '4',
      remarks: '-'
    },
    {
      time: '01-07-2026 09:40',
      storeroom: 'Main Store',
      type: 'Transfer',
      bin: 'Virtual',
      lot: '-',
      qty: '2',
      remarks: '-'
    },
    {
      time: '18-05-2026 16:12',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '8',
      remarks: '-'
    }
  ];

  txPager: Pager = { search: '', pageIndex: 0, pageSize: 10 };
  txTotalAll = 18;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.toolTypeId = id;
        this.loadDetail(id);
      }
    });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 123,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const row =
            obj?.table?.[0] ||
            obj?.tool_type?.[0] ||
            obj?.tool_types?.[0] ||
            obj?.inventory_tool_types?.[0] ||
            (obj && typeof obj === 'object'
              ? (Object.values(obj).find((v: any) => Array.isArray(v) && v.length > 0) as any[] | undefined)?.[0]
              : null) ||
            null;
          if (!row) return;
          this.toolTypeId = String(row.code || code);
          this.name = row.tool_name || row.name || '-';
          this.description = row.tool_description || row.description || '-';
          this.toolCode = row.tool_code || '-';
          this.category = row.category_name || row.category || '-';
          const price = row.selling_price_per_hour ?? row.selling_price;
          this.sellingPricePerHour =
            price != null && price !== '' ? `AED ${Number(price).toFixed(2)}` : '-';
          this.minimumQty = row.min_qty != null && row.min_qty !== '' ? String(row.min_qty) : '-';
          if (row.current_qty != null && row.current_qty !== '') {
            this.currentBalance = Number(row.current_qty) || 0;
          }
        },
        error: () => {}
      });
  }

  deleteToolType(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 71,
        filterId: 26,
        filterText: this.toolTypeId,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.toastr.success('Tool type deleted successfully', 'Success');
            this.goBack();
          } else {
            this.toastr.error(res?.message || 'Failed to delete tool type', 'Error');
          }
        },
        error: () => {}
      });
  }

  get toolTypeLabel(): string {
    return `Tool Type #${this.toolTypeId}`;
  }

  setTab(tab: DetailTab): void {
    this.activeTab = tab;
  }

  setNotesTab(tab: NotesTab): void {
    this.notesTab = tab;
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/tool-types']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/tool-types/create'], {
      queryParams: { code: this.toolTypeId }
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
      return 'tt-tx-pill tt-tx-pill--add';
    }
    if (type === 'Use') {
      return 'tt-tx-pill tt-tx-pill--use';
    }
    return 'tt-tx-pill';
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
