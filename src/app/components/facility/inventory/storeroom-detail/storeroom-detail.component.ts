import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule,FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { AttachmentsComponent } from '../../../child-tables/attachments/attachments.component';
import { NotesComponent } from '../../../child-tables/notes/notes.component'; 
type DetailTab = 'summary' | 'inventory' | 'transactions' | 'related';
type NotesSubTab = 'notes' | 'documents';
interface ServingSiteRow {
  name: string;
  area: string;
  managedBy: string;
}

interface InventoryItemRow {
  name: string;
  availableQty: number;
  minimumQty: string;
  defaultBin: string;
  lastPurchased: string;
  lastPrice: string;
  lowStock?: boolean;
}

interface TransactionRow {
  time: string;
  name: string;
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

interface BulkAdjustLine {
  itemName: string;
  bin: string;
  lot: string;
  currentQty: string;
  newQty: string;
  cost: string;
  remarks: string;
}

interface BulkAddLine {
  itemName: string;
  bin: string;
  lot: string;
  quantity: string;
  unitPrice: string;
}

type StorePopup = 'bulkAdjust' | 'bulkAdd' | 'selectItem' | null;

@Component({
  selector: 'app-storeroom-detail',
  standalone: true,
  imports: [CommonModule,NotesComponent,AttachmentsComponent, FormsModule, RouterModule, TranslateModule],
  templateUrl: './storeroom-detail.component.html',
  styleUrl: './storeroom-detail.component.scss'
})
export class StoreroomDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  activeTab: DetailTab = 'summary';
  notesSubTab: NotesSubTab = 'notes';
  notesForm!: FormGroup;
  attachmentsForm!: FormGroup;
  noteData:any=[]; 
  attachmentData:any=[];
  storeroomId = '563';
  AttachmentTab={ 
    key: 'Attachments',
      label: 'Attachments',
      entity: 'STORE_ROOMS',
      entity_id: this.storeroomId,
      data: this.attachmentData || [],
      totalRecords: (this.attachmentData || []).length,
      loading: false,
      hasActions: true,
      addButtonText: 'Attachments',
      form: this.attachmentsForm,
      popupType: 'attachment'
  }
  NoteTab={ 
    key: 'Notes',
      label: 'Notes',
      entity: 'STORE_ROOMS',
      entity_id: this.storeroomId,
      data: this.noteData || [],
      totalRecords: (this.noteData || []).length,
      loading: false,
      hasActions: true,
      addButtonText: 'Notes',
      form: this.notesForm,
      popupType: 'notes'
  }
 
  name = 'Al Barsha Store';
  locatedSite = 'Al Barsha 1';
  storekeeper = '-';
  description = '-';
  itemTypesCount = 424;
  toolTypesCount = 4;
  servingSitesCount = 7;
  approvalNeeded = false;
  gatePassNeeded = false;
  created = '06-05-2026 13:11';
  lastUpdated = '-';

  servingSites: ServingSiteRow[] = [
    { name: 'Al Barsha 1', area: '-', managedBy: '-' },
    { name: 'Al Barsha 2', area: '-', managedBy: '-' },
    { name: 'Jabal Ali First', area: '-', managedBy: '-' },
    { name: 'Jumairah', area: '-', managedBy: '-' },
    { name: 'Al Nahda 1', area: '-', managedBy: '-' },
    { name: 'Al Qusais 1', area: '-', managedBy: '-' },
    { name: 'Al Warqa 3', area: '-', managedBy: '-' }
  ];

  inventoryItems: InventoryItemRow[] = [
    {
      name: 'Main Door Handle',
      availableQty: 10,
      minimumQty: '-',
      defaultBin: 'Virtual',
      lastPurchased: '19-11-2026 17:36',
      lastPrice: 'AED 70.00'
    },
    {
      name: 'Lamp Light Wall',
      availableQty: 40,
      minimumQty: '-',
      defaultBin: 'Virtual',
      lastPurchased: '18-11-2026 11:35',
      lastPrice: 'AED 46.00'
    },
    {
      name: 'PVC Dummy Cover 3x3',
      availableQty: 0,
      minimumQty: '-',
      defaultBin: 'Virtual',
      lastPurchased: '17-11-2026 18:58',
      lastPrice: 'AED 1.50',
      lowStock: true
    },
    {
      name: 'Shattaf Azzy Brass Milano',
      availableQty: 5,
      minimumQty: '-',
      defaultBin: 'Virtual',
      lastPurchased: '16-11-2026 09:12',
      lastPrice: 'AED 120.00'
    },
    {
      name: 'Light Ceiling Panel 18W Havells',
      availableQty: 22,
      minimumQty: '-',
      defaultBin: 'Virtual',
      lastPurchased: '15-11-2026 14:02',
      lastPrice: 'AED 38.00'
    }
  ];

  inventoryTools: InventoryItemRow[] = [
    {
      name: 'Adjustable Spanner 10"',
      availableQty: 1,
      minimumQty: '1',
      defaultBin: 'Virtual',
      lastPurchased: '30-10-2026 10:22',
      lastPrice: 'AED 35.00'
    },
    {
      name: 'Spanner Set',
      availableQty: 1,
      minimumQty: '1',
      defaultBin: 'Virtual',
      lastPurchased: '30-10-2026 10:22',
      lastPrice: 'AED 95.00'
    },
    {
      name: 'Cutting Plier 6 inches',
      availableQty: 1,
      minimumQty: '1',
      defaultBin: 'Virtual',
      lastPurchased: '28-10-2026 16:40',
      lastPrice: 'AED 28.00'
    },
    {
      name: 'Screw Driver Set',
      availableQty: 1,
      minimumQty: '1',
      defaultBin: 'Virtual',
      lastPurchased: '25-10-2026 08:15',
      lastPrice: 'AED 55.00'
    }
  ];

  itemTxTotalCount = 1563;
  toolTxTotalCount = 12;

  itemIssuanceOpen = false;
  toolIssuanceOpen = false;
  readonly issuanceOptions = [
    'web.inventory.storerooms.optIssueAvailableItem',
    'web.inventory.storerooms.optIssueReservedItem',
    'web.inventory.storerooms.optIssueToPerson',
    'web.inventory.storerooms.optReturnItems'
  ];

  itemTransactions: TransactionRow[] = [
    {
      time: '19-11-2026 17:36',
      name: 'Main Door Handle',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '10',
      remarks: '-'
    },
    {
      time: '18-11-2026 19:10',
      name: 'Shattaf Azzy Brass Milano',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '18-11-2026 19:07',
      name: 'Light Ceiling Panel 18W Havells',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '2',
      remarks: '-'
    },
    {
      time: '17-11-2026 18:58',
      name: 'PVC Dummy Cover 3x3',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '12',
      remarks: '-'
    },
    {
      time: '16-11-2026 11:02',
      name: 'Lamp Light Wall',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '3',
      remarks: '-'
    }
  ];

  toolTransactions: TransactionRow[] = [
    {
      time: '30-10-2026 10:22',
      name: 'Adjustable Spanner 10"',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '29-10-2026 15:18',
      name: 'Spanner Set',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '28-10-2026 16:40',
      name: 'Cutting Plier 6 inches',
      type: 'Addition',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '27-10-2026 11:05',
      name: 'Screw Driver Set',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    },
    {
      time: '26-10-2026 09:40',
      name: 'Adjustable Spanner 10"',
      type: 'Use',
      bin: 'Virtual',
      lot: '-',
      qty: '1',
      remarks: '-'
    }
  ];

  relatedRecords: RelatedRecordRow[] = [
    { title: 'Work Order Planned Items', count: 0, status: 'No records' },
    { title: 'Work Order Planned Tools', count: 0, status: 'No records' },
    { title: 'Service Inventory Reservation', count: 0, status: 'No records' },
    { title: 'Work Order Items', count: 0, status: 'No records' },
    { title: 'Work Order Tools', count: 0, status: 'No records' },
    { title: 'Service Plan Items', count: 0, status: 'No records' },
    { title: 'Service Plan Tools', count: 0, status: 'No records' }
  ];

  sitesPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  itemsPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  toolsPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  itemTxPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };
  toolTxPager: Pager = { search: '', pageIndex: 0, pageSize: 5 };

  activePopup: StorePopup = null;
  bulkAddKind: 'item' | 'tool' = 'item';
  selectKind: 'item' | 'tool' = 'item';
  selectedItemType = '';
  itemTypePickerOpen: number | null = null;
  itemTypeQuery = '';

  readonly binOptions = ['Virtual', 'Shelf A1', 'Shelf B2', 'Cage 1'];
  readonly lotOptions = ['LOT-2026-01', 'LOT-2026-02', 'LOT-2026-03'];

  bulkAdjustLines: BulkAdjustLine[] = [];
  bulkAddLines: BulkAddLine[] = [];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.storeroomId = id;
        this.loadDetail(id);
      }
    });
  }
  get selectedNotesTab(): any {
    return  this.NoteTab;
  }
  get selectedAttachmentTab(): any {
    return  this.AttachmentTab;
  }
  loadTabs(){
    this.notesSubTab="notes";
    this.selectedAttachmentTab.entity_id= this.storeroomId;
    this.selectedAttachmentTab.data= this.attachmentData;
    this.selectedNotesTab.entity_id= this.storeroomId;
    this.selectedNotesTab.data= this.noteData; 
  }
  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 121,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const row = res?.objResult?.table?.[0] || res?.objResult?.store_rooms?.[0] || null;
          if (!row) return;
          this.noteData=res.objResult.notes || [];
          this.attachmentData=res.objResult.documents || [];
          this.storeroomId = String(row.code || code);
          this.name = row.store_name || row.name || '-';
          this.description = row.description || row.desc || '-';
          this.locatedSite = row.property || row.property_name || row.located_site || row.location || '-';
          this.storekeeper = row.storekeeper_name || row.store_keeper_name || row.storekeeper || '-';
          this.approvalNeeded = Boolean(row.is_approval_needed ?? row.approval_needed);
          this.gatePassNeeded = Boolean(row.is_gate_pass_needed ?? row.gate_pass_needed);
          this.created = row.created_date || '-';
          this.lastUpdated = row.updated_date || row.modified_date || '-';

          const rawSites = row.serving_Sites ?? row.serving_sites;
          let parsedSites: ServingSiteRow[] = [];
          if (Array.isArray(rawSites)) {
            parsedSites = rawSites.map((s: any) => ({
              name: String(s.property_name || s.name || s.property_code || '-'),
              area: String(s.area || '-'),
              managedBy: String(s.managed_by || '-')
            }));
          } else if (typeof rawSites === 'string' && rawSites.trim()) {
            try {
              const arr = JSON.parse(rawSites);
              if (Array.isArray(arr)) {
                parsedSites = arr.map((s: any) => ({
                  name: String(s.property_name || s.name || s.property_code || '-'),
                  area: String(s.area || '-'),
                  managedBy: String(s.managed_by || '-')
                }));
              }
            } catch {
              parsedSites = rawSites
                .split(',')
                .map((s: string) => s.trim())
                .filter(Boolean)
                .map((s: string) => ({ name: s, area: '-', managedBy: '-' }));
            }
          }
          this.servingSites = parsedSites;
          this.servingSitesCount = parsedSites.length;
          this.itemTypesCount = Number(row.item_types_count ?? 0) || 0;
          this.toolTypesCount = Number(row.tool_types_count ?? 0) || 0; 
          this.loadTabs();
        },
        error: () => {}
      });
  }

  deleteStoreroom(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 71,
        filterId: 24,
        filterText: this.storeroomId,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.toastr.success('Store room deleted successfully', 'Success');
            this.goBack();
          } else {
            this.toastr.error(res?.message || 'Failed to delete store room', 'Error');
          }
        },
        error: () => {}
      });
  }

  get storeRoomLabel(): string {
    return `Store Room #${this.storeroomId}`;
  }

  setTab(tab: DetailTab): void {
    this.activeTab = tab;
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/storerooms']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/storerooms/create'], {
      queryParams: { code: this.storeroomId }
    });
  }

  toggleIssuance(kind: 'item' | 'tool'): void {
    if (kind === 'item') {
      this.itemIssuanceOpen = !this.itemIssuanceOpen;
      this.toolIssuanceOpen = false;
      return;
    }
    this.toolIssuanceOpen = !this.toolIssuanceOpen;
    this.itemIssuanceOpen = false;
  }

  pickIssuance(_kind: 'item' | 'tool'): void {
    this.itemIssuanceOpen = false;
    this.toolIssuanceOpen = false;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.itemIssuanceOpen = false;
    this.toolIssuanceOpen = false;
    this.itemTypePickerOpen = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePopups();
  }

  openBulkAdjust(): void {
    this.bulkAdjustLines = this.inventoryItems.slice(0, 5).map((row) => ({
      itemName: row.name,
      bin: row.defaultBin || 'Virtual',
      lot: '',
      currentQty: row.availableQty > 0 ? String(row.availableQty) : '-',
      newQty: '',
      cost: '',
      remarks: ''
    }));
    this.itemTypePickerOpen = null;
    this.activePopup = 'bulkAdjust';
  }

  openBulkAdd(kind: 'item' | 'tool' = 'item'): void {
    this.bulkAddKind = kind;
    this.bulkAddLines = [
      { itemName: '', bin: '', lot: '', quantity: '', unitPrice: '' }
    ];
    this.itemTypePickerOpen = null;
    this.activePopup = 'bulkAdd';
  }

  openSelectItem(kind: 'item' | 'tool' = 'item'): void {
    this.selectKind = kind;
    this.selectedItemType = '';
    this.activePopup = 'selectItem';
  }

  closePopups(): void {
    this.activePopup = null;
    this.itemTypePickerOpen = null;
    this.itemTypeQuery = '';
  }

  saveBulkAdjust(): void {
    this.closePopups();
  }

  saveBulkAdd(): void {
    this.closePopups();
  }

  saveSelectItem(): void {
    if (!this.selectedItemType.trim()) {
      return;
    }
    this.closePopups();
  }

  addBulkAdjustLine(): void {
    this.bulkAdjustLines = [
      ...this.bulkAdjustLines,
      { itemName: '', bin: 'Virtual', lot: '', currentQty: '-', newQty: '', cost: '', remarks: '' }
    ];
  }

  removeBulkAdjustLine(index: number): void {
    if (this.bulkAdjustLines.length <= 1) {
      this.bulkAdjustLines[0] = {
        itemName: '',
        bin: 'Virtual',
        lot: '',
        currentQty: '-',
        newQty: '',
        cost: '',
        remarks: ''
      };
      return;
    }
    this.bulkAdjustLines = this.bulkAdjustLines.filter((_, i) => i !== index);
  }

  addBulkAddLine(): void {
    this.bulkAddLines = [
      ...this.bulkAddLines,
      { itemName: '', bin: '', lot: '', quantity: '', unitPrice: '' }
    ];
  }

  removeBulkAddLine(index: number): void {
    if (this.bulkAddLines.length <= 1) {
      this.bulkAddLines[0] = { itemName: '', bin: '', lot: '', quantity: '', unitPrice: '' };
      return;
    }
    this.bulkAddLines = this.bulkAddLines.filter((_, i) => i !== index);
  }

  bulkAddLineCost(line: BulkAddLine): number {
    const qty = Number(line.quantity) || 0;
    const price = Number(line.unitPrice) || 0;
    return qty * price;
  }

  get bulkAddTotalCost(): number {
    return this.bulkAddLines.reduce((sum, line) => sum + this.bulkAddLineCost(line), 0);
  }

  catalogNames(kind: 'item' | 'tool' = 'item'): string[] {
    const rows = kind === 'tool' ? this.inventoryTools : this.inventoryItems;
    return rows.map((row) => row.name);
  }

  filteredCatalog(kind: 'item' | 'tool' = 'item'): string[] {
    const q = this.itemTypeQuery.trim().toLowerCase();
    const names = this.catalogNames(kind);
    if (!q) {
      return names;
    }
    return names.filter((name) => name.toLowerCase().includes(q));
  }

  toggleItemTypePicker(index: number, event: Event): void {
    event.stopPropagation();
    this.itemTypeQuery = '';
    this.itemTypePickerOpen = this.itemTypePickerOpen === index ? null : index;
  }

  pickItemType(index: number, name: string, mode: 'adjust' | 'add'): void {
    if (mode === 'adjust') {
      const row = this.inventoryItems.find((item) => item.name === name);
      this.bulkAdjustLines[index] = {
        ...this.bulkAdjustLines[index],
        itemName: name,
        bin: row?.defaultBin || this.bulkAdjustLines[index].bin || 'Virtual',
        currentQty: row ? (row.availableQty > 0 ? String(row.availableQty) : '-') : '-'
      };
    } else {
      this.bulkAddLines[index] = { ...this.bulkAddLines[index], itemName: name };
    }
    this.itemTypePickerOpen = null;
    this.itemTypeQuery = '';
  }

  filteredServingSites(): ServingSiteRow[] {
    return this.filterByQuery(this.servingSites, this.sitesPager.search, (row) => row.name);
  }

  filteredInventoryItems(): InventoryItemRow[] {
    return this.filterByQuery(this.inventoryItems, this.itemsPager.search, (row) => row.name);
  }

  filteredInventoryTools(): InventoryItemRow[] {
    return this.filterByQuery(this.inventoryTools, this.toolsPager.search, (row) => row.name);
  }

  filteredItemTransactions(): TransactionRow[] {
    return this.filterByQuery(this.itemTransactions, this.itemTxPager.search, (row) =>
      `${row.name} ${row.type} ${row.time}`.toLowerCase()
    );
  }

  filteredToolTransactions(): TransactionRow[] {
    return this.filterByQuery(this.toolTransactions, this.toolTxPager.search, (row) =>
      `${row.name} ${row.type} ${row.time}`.toLowerCase()
    );
  }

  paginatedServingSites(): ServingSiteRow[] {
    return this.slicePage(this.filteredServingSites(), this.sitesPager);
  }

  paginatedInventoryItems(): InventoryItemRow[] {
    return this.slicePage(this.filteredInventoryItems(), this.itemsPager);
  }

  paginatedInventoryTools(): InventoryItemRow[] {
    return this.slicePage(this.filteredInventoryTools(), this.toolsPager);
  }

  paginatedItemTransactions(): TransactionRow[] {
    return this.slicePage(this.filteredItemTransactions(), this.itemTxPager);
  }

  paginatedToolTransactions(): TransactionRow[] {
    return this.slicePage(this.filteredToolTransactions(), this.toolTxPager);
  }

  totalServingSites(): number {
    return this.filteredServingSites().length;
  }

  totalInventoryItems(): number {
    return this.filteredInventoryItems().length;
  }

  totalInventoryTools(): number {
    return this.filteredInventoryTools().length;
  }

  totalItemTransactions(): number {
    return this.filteredItemTransactions().length;
  }

  totalToolTransactions(): number {
    return this.filteredToolTransactions().length;
  }

  totalPages(pager: Pager, total: number): number {
    return Math.max(1, Math.ceil(total / pager.pageSize));
  }

  displayPage(pager: Pager): number {
    return pager.pageIndex + 1;
  }

  startRecord(pager: Pager, total: number): number {
    return total ? pager.pageIndex * pager.pageSize + 1 : 0;
  }

  endRecord(pager: Pager, total: number): number {
    return Math.min((pager.pageIndex + 1) * pager.pageSize, total);
  }

  onPagerSearch(pager: Pager): void {
    pager.pageIndex = 0;
  }

  onPageSizeChange(pager: Pager): void {
    pager.pageIndex = 0;
  }

  previousPage(pager: Pager, total: number): void {
    if (pager.pageIndex > 0) {
      pager.pageIndex -= 1;
    }
  }

  nextPage(pager: Pager, total: number): void {
    if (this.displayPage(pager) < this.totalPages(pager, total)) {
      pager.pageIndex += 1;
    }
  }

  goPage(pager: Pager, page: number, total: number): void {
    pager.pageIndex = Math.max(0, Math.min(page - 1, this.totalPages(pager, total) - 1));
  }

  txTypeClass(type: string): string {
    if (type === 'Addition') {
      return 'sr-tx-pill sr-tx-pill--add';
    }
    if (type === 'Use') {
      return 'sr-tx-pill sr-tx-pill--use';
    }
    return 'sr-tx-pill';
  }

  private filterByQuery<T>(rows: T[], query: string, text: (row: T) => string): T[] {
    const q = query.trim().toLowerCase();
    if (!q) {
      return rows;
    }
    return rows.filter((row) => text(row).toLowerCase().includes(q));
  }

  private slicePage<T>(rows: T[], pager: Pager): T[] {
    const start = pager.pageIndex * pager.pageSize;
    return rows.slice(start, start + pager.pageSize);
  }
}