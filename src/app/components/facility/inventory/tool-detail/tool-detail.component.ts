import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';

type DetailTab = 'summary' | 'transactions';
type NotesTab = 'notes' | 'documents';

interface BinRow {
  name: string;
  quantity: string;
  status: string;
}

interface TransactionRow {
  time: string;
  storeroom: string;
  type: string;
  bin: string;
  qty: string;
  remarks: string;
}

interface Pager {
  search: string;
  pageIndex: number;
  pageSize: number;
}

@Component({
  selector: 'app-tool-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './tool-detail.component.html',
  styleUrl: './tool-detail.component.scss'
})
export class ToolDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  activeTab: DetailTab = 'summary';
  notesTab: NotesTab = 'notes';

  toolId = '194430';
  name = 'Adjustable Wrench 10"';
  toolType = 'Adjustable Wrench 10"';
  storeroom = 'GH Warehouse';
  status = '-';
  description = '-';
  currentBalance = 1;
  availableBalance = 1;
  minimumQty = '-';
  ratePerHour = 'AED 0.00';
  lastPurchasedPrice = 'AED 15.00';
  costType = 'FIFO';
  understocked = false;
  trackedIndividually = 'No';
  lastPurchased = '15-11-2026';
  created = '—';
  modified = '—';

  binRows: BinRow[] = [{ name: 'Virtual', quantity: '1', status: 'Default' }];
  binPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  binTotalAll = 1;

  transactions: TransactionRow[] = [
    {
      time: '15-11-2026 11:42',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      qty: '1',
      remarks: '-'
    },
    {
      time: '02-10-2026 09:15',
      storeroom: 'GH Warehouse',
      type: 'Use',
      bin: 'Virtual',
      qty: '1',
      remarks: 'WO #5011'
    },
    {
      time: '18-09-2026 14:05',
      storeroom: 'Al Barsha Store',
      type: 'Transfer',
      bin: 'Virtual',
      qty: '1',
      remarks: '-'
    }
  ];

  txPager: Pager = { search: '', pageIndex: 0, pageSize: 10 };
  txTotalAll = 12;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.toolId = id;
        this.loadDetail(id);
      }
    });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 124,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const row =
            obj?.table?.[0] ||
            obj?.tool?.[0] ||
            obj?.tools?.[0] ||
            (obj && typeof obj === 'object'
              ? (Object.values(obj).find((v: any) => Array.isArray(v) && v.length > 0) as any[] | undefined)?.[0]
              : null) ||
            null;
          if (!row) return;
          this.toolId = String(row.code || code);
          this.name = row.tool_name || row.name || '-';
          this.toolType = row.tool_type_name || row.tool_type || '-';
          this.storeroom = row.store_name || row.storeroom_name || row.store_room_code || '-';
          this.description = row.tool_description || row.description || '-';
          this.costType = row.cost_type || '-';
          this.minimumQty = row.min_qty != null && row.min_qty !== '' ? String(row.min_qty) : '-';
          this.ratePerHour =
            row.rate_per_hour != null && row.rate_per_hour !== ''
              ? `AED ${Number(row.rate_per_hour).toFixed(2)}`
              : '-';
          this.lastPurchasedPrice =
            row.last_purchased_price != null && row.last_purchased_price !== ''
              ? `AED ${Number(row.last_purchased_price).toFixed(2)}`
              : '-';
          this.currentBalance = Number(row.current_balance ?? row.current_qty ?? 0) || 0;
          this.availableBalance = Number(row.available_balance ?? row.available_qty ?? this.currentBalance) || 0;
          this.trackedIndividually = row.is_individually_tracked ? 'Yes' : 'No';
          this.lastPurchased = row.last_purchased || row.last_purchased_date || '-';
          this.created = row.created_date || '—';
          this.modified = row.updated_date || row.modified_date || '—';
          this.binRows = Array.isArray(obj?.table1) ? obj.table1 : [];
          this.binTotalAll = this.binRows.length;
          this.transactions = Array.isArray(obj?.table2) ? obj.table2 : [];
          this.txTotalAll = this.transactions.length;
        },
        error: () => {}
      });
  }

  deleteTool(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 71,
        filterId: 27,
        filterText: this.toolId,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.toastr.success('Tool deleted successfully', 'Success');
            this.goBack();
          } else {
            this.toastr.error(res?.message || 'Failed to delete tool', 'Error');
          }
        },
        error: () => {}
      });
  }

  get toolLabel(): string {
    return `Tool #${this.toolId}`;
  }

  setTab(tab: DetailTab): void {
    this.activeTab = tab;
  }

  setNotesTab(tab: NotesTab): void {
    this.notesTab = tab;
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/tools']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/tools/create'], {
      queryParams: { code: this.toolId }
    });
  }

  filteredBins(): BinRow[] {
    return this.filterByQuery(this.binRows, this.binPager.search, (row) =>
      `${row.name} ${row.status}`.toLowerCase()
    );
  }

  filteredTransactions(): TransactionRow[] {
    return this.filterByQuery(this.transactions, this.txPager.search, (row) =>
      `${row.storeroom} ${row.type} ${row.time}`.toLowerCase()
    );
  }

  paginatedBins(): BinRow[] {
    return this.paginate(this.filteredBins(), this.binPager);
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
      return 'tl-tx-pill tl-tx-pill--add';
    }
    if (type === 'Use') {
      return 'tl-tx-pill tl-tx-pill--use';
    }
    return 'tl-tx-pill';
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
