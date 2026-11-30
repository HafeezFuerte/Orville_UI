import { TranslateModule } from '@ngx-translate/core';
import { Component, HostListener, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { SharedModule } from '../../../../shared/shared.module';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedTableComponent } from '../../../../shared/components/shared-table/shared-table.component';
import { PropertiesService } from '../../services/properties.service';
import { Common_TabsService } from '../../services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';
import { AuthPayload } from '../../../common/store/login-auth-params/auth.models';
import { ToastrService } from 'ngx-toastr';
import { FilterDrawerComponent } from '../../../../shared/components/filter-drawer/filter-drawer.component';
import { portfolioStatusClass } from '../../portfolio-status.util';
import { DeleteConfirmationComponent } from '../../../../shared/components/delete-confirmation/delete-confirmation.component';
import { BulkImportModalComponent } from '../../../../shared/components/bulk-import-modal/bulk-import-modal.component';
import { ExportService } from '../../../../shared/services/export.service';

export interface Unit {
  id: number;
  name: string;
  category: string;
  beds: string;
  baths: string;
  area: string;
  floor: string;
  property: string;
  location: string;
  landlord: string;
  tags: string;
  unitType: string;
  managementFee: string;
  status: string;
  addedDate: string;
  imageUrl: string;
  rentStatus: string;
}

@Component({
  selector: 'app-units-list',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    DeleteConfirmationComponent,
    SharedTableComponent,
    NgSelectModule,
    SharedModule,
    RouterModule,
    FilterDrawerComponent,
    TranslateModule,
    BulkImportModalComponent,
  ],
  templateUrl: './units-list.component.html',
  styleUrl: './units-list.component.scss'
})
export class UnitsListComponent implements OnInit, OnDestroy {
  private exportService = inject(ExportService);
  exportUnits(): void {
    this.exportService.open({
      title: 'Units',
      fileName: 'units',
      featureId: 'Units',
      resultKey: 'units',
      rows: this.allUnitsData?.length ? this.allUnitsData : this.paginatedUnits,
      columns: this.tableColumns,
      searchKeyword: this.searchQuery
    });
  }
  readonly portfolioStatusClass = portfolioStatusClass;
  viewMode: 'list' | 'grid' = 'list';
  categoryFilter: 'All' | 'Residential' | 'Commercial' = 'All';
  searchQuery: string = '';
  isImportModalOpen = false;
 
  // Advanced Filters (Search Criteria Panel)
  selectedCategory: string | null = null;
  selectedStatus: string | null = null;
  selectedBeds: string | null = null;
  selectedRentStatus: string | null = null;
  selectedPropertyCode: string | null = null;
  // Drawer Visibility State
  isDrawerOpen: boolean = false;
  showColumnDropdown: boolean = false;
 
  // Drawer Custom Filters
  selectedTag: string | null = null;
  selectedArea: string | null = null;
  selectedId: number | null = null;
  selectedRefNo: string | null = null;
  selectedOffPlanStatus: string | null = null;
  selectedLandlord: string | null = null;
  selectedInternalStatus: string | null = null;
  pageSizeOptions = [5, 10, 25, 50, 100];
  // Dropdown lists
  categories: any[] = []; 
  statuses: any[] = []; 
  bedsOptions: any[] = [];
  propertiesList: any[] = [];
  rentStatuses: any[] = [
    { id: 1, name: 'For Rent' },
    { id: 2, name: 'For Sale' } 
  ];

  // Lists for drawer dropdowns
  tagsList: string[] = ['Premium', 'Best Seller', 'Compact', 'Luxury', 'Corporate', 'Prime Location'];
  landlordsList: string[] = ['Orville Real Estate', 'Emaar Properties', 'DIFC Investments', 'Emaar Malls'];
  offPlanStatuses: string[] = ['Ready', 'Off Plan'];
  internalStatuses: string[] = ['Active', 'Draft', 'Suspended'];

  // Pagination
  pageNo = 0;
  pageSize = 10;
  totalPages = 0;
  totalRecords = 0; 
  userChangedPageSize = false;
  edit_code:string='';
  deleteModal:boolean=false;
  // Metrics
  metrics = {
    total: 2955,
    vacant: 605,
    occupied: 2319,
    maintenance: 31
  };

  // Columns definition for the shared table component
  tableColumns = [
    { key: 'id', label: 'web.common.lblID', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'name', label: 'web.common.lblName', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'category', label: 'web.Unit.lblCategory', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'beds', label: 'web.Unit.lblBeds', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'property_Name', label: 'web.leases.lblProperty', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'land_lord', label: 'web.Unit.lblLandlord', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'tags', label: 'web.property.lblTags', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'unitType', label: 'web.Unit.lblUnitType', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'floor_no', label: 'web.Unit.lblFloorNumber', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'market_rent', label: 'web.Unit.lblMarketRent', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'management_fee', label: 'web.Unit.lblManagementFee', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'unit_status_name', label: 'web.Unit.lblStatus', headerClass: 'text-start', useTemplate: true, visible: true },
    { key: 'action', label: 'web.common.lblAction', headerClass: 'text-start', useTemplate: true, visible: true }
  ];

  private translateColumns(): void {
    // Labels are now standard translation keys handled by {{ col.label | translate }}
  }

  openActionCode: string | number | null = null;
  isActionMenuUpward: boolean = false;

  get visibleColumns() {
    return this.tableColumns.filter(col => col.visible !== false);
  }

  toggleColumn(colKey: string) {
    const col = this.tableColumns.find(c => c.key === colKey);
    if (col) {
      col.visible = !col.visible;
    }
  }

  toggleAllColumns(event: any) {
    const checked = event.target.checked;
    this.tableColumns.forEach(c => c.visible = checked);
  }

  get allColumnsSelected(): boolean {
    return this.tableColumns.every(c => c.visible !== false);
  }

  // Mock Units Data
  allUnits: any = [];
  selectedLang :any=localStorage.getItem("selectedLang");
  filteredUnits: any = [];
  paginatedUnits: any = [];
  currentUser: AuthPayload | null = null;
  private langSub: Subscription | null = null;

  constructor(public translate: TranslateService,private commontabservice:Common_TabsService,private toastr:ToastrService, private commonService: CommonService,public commonservice: Common_TabsService, private propertiesService: PropertiesService) {}

  getArabicLookupName(row: any, key: string): string {
    return row[localStorage.getItem("selectedLang") === "EN" ? key : key + '_ar'] || row[key] || '';
  }

  isCommercialCategory(row: any): boolean {
    const name = String(this.getArabicLookupName(row, 'category_name') || row.category || '').toLowerCase();
    return name.includes('commercial');
  }

  isResidentialCategory(row: any): boolean {
    const name = String(this.getArabicLookupName(row, 'category_name') || row.category || '').toLowerCase();
    return name.includes('residential');
  }

  ngOnInit(): void {
    this.currentUser = this.commonService.getCurrentUser();
    this.translateColumns();
    this.langSub = this.translate.onLangChange.subscribe(() => this.translateColumns());
    this.loadMetrics();
    this.loadMasterDataByType(2,4,"categories",'','');
    this.loadMasterDataByType(2,7,"statuses",'','');
    this.loadMasterDataByType(2,5,"bedsOptions",'','');
     this.loadMasterDataByType(11,0,"propertiesList",'',''); 
    this.loadUnits();
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

    loadMasterDataByType(
    typeId: number,
    filterId: number,
    target: 'categories' | 'statuses' | 'bedsOptions' | 'propertiesList',
    filtertext:string ='',
    filterText1:string ='', 
    callback?:()=>void
  ) {
    this.commonservice.getMasterByType({
      typeId: typeId,
      filterId,
      filterText: filtertext,
      filterText1: filterText1 
    }).subscribe({
      next: res => {
  
        if(res['statusCode'] == 200)
          this[target] = res.objResult.table;
          callback?.();
       
      },
      error: (err) => {
    console.log('Full Error:', err);
  }
    });
  }
  loadMetrics() { 
    this.commonservice.getMasterByType({
      typeId: 5,
      filterId:0,
      filterText: '',
      filterText1: '' 
    }).subscribe({
      next: res => {
  
        if(res['statusCode'] == 200){
        let  data = res.objResult.table[0]; 
          
        if (data) {
          this.metrics = {
            total: data.units ?? this.metrics.total,
            vacant: data.vacant  ?? this.metrics.vacant,
            occupied: data.occupied ?? this.metrics.occupied,
            maintenance: data.maintenance ?? this.metrics.maintenance
          };
        }
      }
      },
      error: (err) => {
    console.log('Full Error:', err);
  }
    }); 
    
  }

  loadUnits(append = false): void {

    var filterList=[];
     
    const catId = this.selectedCategory ||
      (this.categoryFilter !== 'All' ? this.categories?.find(c => String(c.name || c.lookup_name || '').toLowerCase().includes(this.categoryFilter.toLowerCase()))?.id : null);
    if (catId) {
      filterList.push({'key':'category','value': catId});
    }
    if (this.selectedStatus) {
      filterList.push({'key':'P.unit_status','value': this.selectedStatus});
    }
    if (this.selectedBeds) {
      filterList.push({'key':'P.beds','value': this.selectedBeds});
    }
    if (this.selectedPropertyCode) {
      filterList.push({'key':'P.property_code','value': this.selectedPropertyCode});
    } 

    const payload = {
      userid: this.currentUser?.userId,
      company_id: this.currentUser?.companyId,
      clientId: this.currentUser?.clientId,
      source: "web",
      languageid: 1,
      page_no: this.pageNo,
      seqno: 0, 
      search_keyword: this.searchQuery || "",
      pagecount: this.pageSize,
      filter_by: this.categoryFilter !== 'All' ? this.categoryFilter : "",
      filter_list: JSON.stringify(filterList),
      featureid: "Units"
    };

    this.propertiesService.getUnits(payload).subscribe({
      next: (response: any) => {
        if (response && response.statusCode === "200" && response.objResult) { 
          const nextBatch = response.objResult.units || [];
          this.allUnitsData = nextBatch;
          this.applyFilters(append);
          if(response.objResult.rows_info)
          {
            this.totalRecords=response.objResult.rows_info[0].totalrecords; 
            this.totalPages=response.objResult.rows_info[0].noofpages;
          }
        }
        else
          this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
      },
      error: err => {
        console.error(err);
      }
    });
  }

  allUnitsData: any[] = [];

  applyFilters(append = false): void {
    let result = this.allUnitsData || [];

    if (this.categoryFilter === 'Commercial') {
      result = result.filter(u => this.isCommercialCategory(u));
    } else if (this.categoryFilter === 'Residential') {
      result = result.filter(u => this.isResidentialCategory(u));
    }

    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter((u: any) =>
        (u.unit_code && u.unit_code.toLowerCase().includes(q)) ||
        (u.unit_no && u.unit_no.toLowerCase().includes(q)) ||
        (u.property_Name && u.property_Name.toLowerCase().includes(q)) ||
        (u.land_lord && u.land_lord.toLowerCase().includes(q)) ||
        (u.code && u.code.toString().toLowerCase().includes(q))
      );
    }

    this.paginatedUnits = append ? [...(this.paginatedUnits || []), ...result] : result;
  }

  applyLocalSearch(): void {
    if (!this.allUnitsData || this.allUnitsData.length === 0) {
      this.allUnitsData = [...(this.paginatedUnits || [])];
    }
    this.applyFilters(false);
  }

  setCategoryFilter(category: 'All' | 'Residential' | 'Commercial'): void {
    this.categoryFilter = category;
    this.pageNo = 0;
    this.loadUnits();
  }

  setViewMode(mode: 'list' | 'grid'): void {
    this.viewMode = mode;
    this.showColumnDropdown = false;
    this.openActionCode = null;
    this.pageNo = 0;
    this.loadUnits();
  }

  get canLoadMore(): boolean {
    return this.displayPage < (this.totalPages || 1);
  }

  loadMore(): void {
    if (!this.canLoadMore) return;
    this.pageNo++;
    this.loadUnits(true);
  }

  toggleViewMode(): void {
    this.setViewMode(this.viewMode === 'list' ? 'grid' : 'list');
  }

  toggleDrawer(open: boolean): void {
    this.isDrawerOpen = open;
  }

  onSearch(): void {
    this.pageNo = 0;
    this.loadUnits();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = null;
    this.selectedStatus = null;
    this.selectedBeds = null;
    this.selectedRentStatus = null;
    this.selectedTag = null;
    this.selectedArea = null;
    this.selectedId = null;
    this.selectedRefNo = null;
    this.selectedOffPlanStatus = null;
    this.selectedLandlord = null;
    this.selectedInternalStatus = null;
    this.selectedPropertyCode=null;
    this.categoryFilter = 'All';
    this.pageNo = 0;
    this.loadUnits();
  }

  trackByUnitId(index: number, unit: any): number {
    return unit.id;
  }
 
  handleChildNotification(ev:any){
    if(ev.action_name=="edit")
      window.location.href='/edit-unit/'+ev.code;
    else if (ev.action_name=="delete")
    {  
      this.deleteModal=!this.deleteModal;  
      this.edit_code=ev.code;
      //this.deleteUnit(ev.code);
    }
  }
  loadLookup(Typeid:number,filterId: number, targetProperty: string, filterText: string) {
    this.commontabservice.getMasterByType({
      typeId: Typeid,
      filterId: filterId,
      filterText: filterText,
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult.table) { 
          if(Typeid==71){ 
            if(res.objResult.table[0].error_code=="-300"){
              this.toastr.error(res.objResult.table[0].msg);
              return;
            }
            else{
              this.toastr.success(this.translate.instant('web.common.msgMarkedInactiveSuccess'));
              this.edit_code='';
              this.loadUnits();
              this.pageNo=0;
              setTimeout(() => {
                window.location.reload();
              }, 2000);
            }
          
        } 
        }
        else
        this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }
  deleterecord(){
    this.deleteModal=false;
    this.loadLookup(71,8, '', this.edit_code);
  }
  closeModal(){
    this.deleteModal=false;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openActionCode = null;
    this.isActionMenuUpward = false;
    this.showColumnDropdown = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.openActionCode = null;
    this.isActionMenuUpward = false;
    this.showColumnDropdown = false;
  }

  toggleColumnDropdown(event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = !this.showColumnDropdown;
  }

  toggleRowAction(code: string | number, event: Event): void {
    event.stopPropagation();
    if (this.openActionCode === code) {
      this.openActionCode = null;
      this.isActionMenuUpward = false;
      return;
    }
    this.openActionCode = code;

    const btn = (event.currentTarget || event.target) as HTMLElement | null;
    if (btn) {
      const rect = btn.getBoundingClientRect();
      const menuHeight = 140;

      const spaceBelowWindow = window.innerHeight - rect.bottom;
      let spaceBelowContainer = Infinity;
      let spaceAboveContainer = Infinity;
      const scrollParent = btn.closest('.table-responsive, .table-vertical-scroll, .box') as HTMLElement | null;
      if (scrollParent) {
        const parentRect = scrollParent.getBoundingClientRect();
        spaceBelowContainer = parentRect.bottom - rect.bottom;
        spaceAboveContainer = rect.top - parentRect.top;
      }

      const spaceBelow = Math.min(spaceBelowWindow, spaceBelowContainer);
      this.isActionMenuUpward = spaceBelow < menuHeight && (spaceAboveContainer > 80 || rect.top > menuHeight);
    } else {
      this.isActionMenuUpward = false;
    }
  }

  viewUnit(code: string | number): void {
    this.openActionCode = null;
    this.isActionMenuUpward = false;
    window.location.href = '/units/' + code;
  }

  editUnit(code: string | number): void {
    this.openActionCode = null;
    this.isActionMenuUpward = false;
    window.location.href = '/edit-unit/' + code;
  }

  get displayPage(): number {
    return this.pageNo + 1;
  }

  get pagerItems(): (number | string)[] {
    const total = this.totalPages || 1;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5, '...', total];
  }

  get startRecord(): number {
    if (this.totalRecords === 0) return 0;
    return (this.displayPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    const end = this.displayPage * this.pageSize;
    return end > this.totalRecords ? this.totalRecords : end;
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  onPageSizeChange(event:any): void {
    this.pageNo = 0;
    this.userChangedPageSize = true;
    this.loadUnits();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadUnits();
    }
  }

  nextPage(): void {
    if (this.displayPage < this.totalPages) {
      this.pageNo++;
      this.loadUnits();
    }
  }

  goToPage(page: number): void {
    if (page !== this.pageNo-1) {
      this.pageNo = page-1;
      if(this.pageNo<0)
      this.pageNo=0;
      this.loadUnits();
    }
  }
  onSharedTablePageChange(event: { pageIndex: number; pageSize: number }): void {
   
    if(event.pageIndex>this.pageNo){
      this.pageNo = this.pageNo + 1;
      }
      else{
        this.pageNo = this.pageNo - 1;
      }
      if(this.pageNo<0)
      this.pageNo=0;
      this.pageSize = event.pageSize;
      this.userChangedPageSize = true;
    this.loadUnits();
  } 

  openImportModal(): void {
    this.isImportModalOpen = true;
  }

  onImportCompleted(): void {
    this.loadUnits();
    this.loadMetrics();
  }
}
