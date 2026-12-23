import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../../services/common.service';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';

type DetailTab = 'summary' | 'transactions';
type NotesTab = 'notes' | 'documents';

interface ItemDetailDemo {
  id: string;
  itemName: string;
  itemType: string;
  storeroom: string;
  status: string;
  description: string;
  availableQty: number;
  currentQty: number;
  reserved: string;
  minimum: string;
  issuanceCost: string;
  lastPurchasedPrice: string;
  costType: string;
  understocked: boolean;
  individuallyTracked: boolean;
  lastPurchasedDate: string;
  created: string;
  modified: string;
}

interface BinRow {
  name: string;
  quantity: number;
  status: string;
}

interface PurchasedRow {
  qty: number;
  balance: number;
  unitPrice: string;
  date: string;
}

interface PurchaseOrderRow {
  id: string;
  name: string;
  description: string;
  status: string;
  totalCost: string;
  date: string;
}

interface TransactionRow {
  time: string;
  storeroom: string;
  type: string;
  bin: string;
  quantity: number;
  remarks: string;
}

interface TablePagerState {
  pageSize: number;
  pageIndex: number;
}

@Component({
  selector: 'app-inventory-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './inventory-detail.component.html',
  styleUrl: './inventory-detail.component.scss'
})
export class InventoryDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonService=inject(CommonService); 
  private commontabservice=inject(Common_TabsService);
  private translate = inject(TranslateService);
  activeTab: DetailTab = 'summary';
  notesTab: NotesTab = 'notes';
  showHeaderMenu = false;
  headerMenuStyle: Record<string, string> | null = null;

  item:any=[];// ItemDetailDemo = this.buildDemoItem('101698');
totalQty:number=0;
minQty:number=0;
totalCost:number=0;
  binSearch = '';
  purchasedSearch = '';
  poSearch = '';
  txnSearch = '';

  binPager: TablePagerState = { pageSize: 5, pageIndex: 0 };
  purchasedPager: TablePagerState = { pageSize: 5, pageIndex: 0 };
  poPager: TablePagerState = { pageSize: 5, pageIndex: 0 };
  txnPager: TablePagerState = { pageSize: 10, pageIndex: 0 };

  bins: BinRow[] = [{ name: 'Virtual', quantity: 0, status: 'Default' }];

  purchasedItems: PurchasedRow[] = [
    { qty: 20, balance: 0, unitPrice: 'AED 3.50', date: '23-11-2026 21:54' }
  ];
  isEdit = false;
  inventoryCode = '';
  purchaseOrders: PurchaseOrderRow[] = [
    {
      id: '91006',
      name: 'Inventory Request from IR',
      description: 'Buhaleeba Warehouse 8 - PO',
      status: 'PO Issued',
      totalCost: 'AED 297.69',
      date: '21-11-2026'
    }
  ];

  transactions: TransactionRow[] = [
    {
      time: '23-11-2026 21:54',
      storeroom: 'GH Warehouse',
      type: 'Use',
      bin: 'Virtual',
      quantity: 20,
      remarks: '-'
    },
    {
      time: '23-11-2026 21:54',
      storeroom: 'GH Warehouse',
      type: 'Addition',
      bin: 'Virtual',
      quantity: 20,
      remarks: '-'
    }
  ];

  readonly headerMenuItems = [
    { key: 'edit', labelKey: 'web.inventory.items.lblEditAction' },
    { key: 'goToItemType', labelKey: 'web.inventory.items.lblGoToItemType' },
    { key: 'issueItems', labelKey: 'web.inventory.items.lblIssueItems' },
    { key: 'returnItems', labelKey: 'web.inventory.items.lblReturnItems' },
    { key: 'adjustBalance', labelKey: 'web.inventory.items.lblAdjustBalance' }
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const code = params.get('code');
      if (code) {
        this.isEdit = true;
        this.inventoryCode = code;
        this.loadInventoryDetails();
      }
    });
  }
  loadInventoryDetails(): void {
    const currentUser = this.commonService.getCurrentUser();
    this.commontabservice.getMasterByType({
      typeId: 40,
      filterId: 0,
      filterText: this.inventoryCode,
      filterText1: '',
      userId: currentUser?.userId || 1,
      clientId: currentUser?.clientId || "74BB6922",
      companyId: currentUser?.companyId || 1
    }).subscribe({
      next: (res: any) => {
        if (res && (res.statusCode == 200 || res.statusCode === '200') && res.objResult) {
          const detail = res.objResult.table?.[0] || res.objResult.inventory_item?.[0] || res.objResult.inventory?.[0] || {};
           this.item=detail;
           if(this.item.line_items){
           this.totalQty=JSON.parse(this.item?.line_items).reduce(
            (sum:any, item:any) => sum + item.available_qty, 0 );
            this.minQty=JSON.parse(this.item?.line_items).reduce(
              (sum:any, item:any) => sum + item.min_qty, 0 );
              this.totalCost=JSON.parse(this.item?.line_items).reduce(
                (sum:any, item:any) => sum + item.cost, 0 );
              }
          if (detail.line_items) {
            const rawLines = detail.line_items || [];
           
 
          }
        }
      },
      error: (err) => console.error('Error loading inventory details:', err)
    });
  }
  private buildDemoItem(id: string): ItemDetailDemo {
    return {
      id,
      itemName: 'Junction Box 4 Way 20MM',
      itemType: 'Junction Box 4 Way 20MM',
      storeroom: 'GH Warehouse',
      status: '-',
      description: 'Junction Box 4 Way 20MM',
      availableQty: 0,
      currentQty: 0,
      reserved: '-',
      minimum: '-',
      issuanceCost: '-',
      lastPurchasedPrice: 'AED 3.50',
      costType: 'FIFO',
      understocked: false,
      individuallyTracked: false,
      lastPurchasedDate: '23-11-2026',
      created: '23-11-2026 21:54',
      modified: '23-11-2026 21:54'
    };
  }
   
  setTab(tab: DetailTab): void {
    this.activeTab = tab;
    this.closeHeaderMenu();
  }

  setNotesTab(tab: NotesTab): void {
    this.notesTab = tab;
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/items']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/items/edit',this.item.code ]);
  }

  toggleHeaderMenu(event: MouseEvent): void {
    event.stopPropagation();
    if (this.showHeaderMenu) {
      this.closeHeaderMenu();
      return;
    }
    const btn = event.currentTarget as HTMLElement;
    const rect = btn.getBoundingClientRect();
    const isRtl = document.documentElement.dir === 'rtl' || getComputedStyle(btn).direction === 'rtl';
    const leftPos = isRtl
      ? Math.min(window.innerWidth - 228, Math.max(8, rect.left))
      : Math.max(8, rect.right - 220);
    this.headerMenuStyle = {
      position: 'fixed',
      top: `${rect.bottom + 6}px`,
      left: `${leftPos}px`,
      zIndex: '1200'
    };
    this.showHeaderMenu = true;
  }

  closeHeaderMenu(): void {
    this.showHeaderMenu = false;
    this.headerMenuStyle = null;
  }

  onHeaderMenuAction(key: string): void {
    if (key === 'edit') {
      this.goEdit();
    }
    this.closeHeaderMenu();
  }

  filteredBins(): BinRow[] {
    return this.filterRows(this.bins, this.binSearch, (r) => r.name);
  }

  filteredPurchased(): PurchasedRow[] {
    return this.filterRows(this.purchasedItems, this.purchasedSearch, (r) => `${r.qty} ${r.unitPrice}`);
  }

  filteredPurchaseOrders(): PurchaseOrderRow[] {
    return this.filterRows(this.purchaseOrders, this.poSearch, (r) => `${r.id} ${r.name}`);
  }

  filteredTransactions(): TransactionRow[] {
    return this.filterRows(
      this.transactions,
      this.txnSearch,
      (r) => `${r.storeroom} ${r.type} ${r.bin}`
    );
  }

  private filterRows<T>(rows: T[], query: string, text: (row: T) => string): T[] {
    const q = query.trim().toLowerCase();
    if (!q) {
      return rows;
    }
    return rows.filter((row) => text(row).toLowerCase().includes(q));
  }

  pageSlice<T>(rows: T[], pager: TablePagerState): T[] {
    const start = pager.pageIndex * pager.pageSize;
    return rows.slice(start, start + pager.pageSize);
  }

  totalPages(total: number, pageSize: number): number {
    return Math.max(1, Math.ceil(total / pageSize));
  }

  startRecord(total: number, pager: TablePagerState): number {
    return total ? pager.pageIndex * pager.pageSize + 1 : 0;
  }

  endRecord(total: number, pager: TablePagerState): number {
    return Math.min((pager.pageIndex + 1) * pager.pageSize, total);
  }

  displayPage(pager: TablePagerState): number {
    return pager.pageIndex + 1;
  }

  resetPager(pager: TablePagerState): void {
    pager.pageIndex = 0;
  }

  previousPage(pager: TablePagerState, total: number): void {
    if (pager.pageIndex > 0) {
      pager.pageIndex -= 1;
    }
  }

  nextPage(pager: TablePagerState, total: number): void {
    const pages = this.totalPages(total, pager.pageSize);
    if (pager.pageIndex + 1 < pages) {
      pager.pageIndex += 1;
    }
  }

  onBinSearch(): void {
    this.resetPager(this.binPager);
  }

  onPurchasedSearch(): void {
    this.resetPager(this.purchasedPager);
  }

  onPoSearch(): void {
    this.resetPager(this.poPager);
  }

  onTxnSearch(): void {
    this.resetPager(this.txnPager);
  }

  onPageSizeChange(pager: TablePagerState): void {
    pager.pageIndex = 0;
  }

  yesNoPill(value: boolean): string {
    return this.translate.instant(value ? 'web.inventory.common.lblYes' : 'web.inventory.common.lblNo');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-idetail-header-menu]')) {
      return;
    }
    this.closeHeaderMenu();
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onViewportChange(): void {
    if (this.showHeaderMenu) {
      this.closeHeaderMenu();
    }
  }
}