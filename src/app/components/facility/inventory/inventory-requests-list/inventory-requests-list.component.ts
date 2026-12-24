import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonService } from '../../../../services/common.service';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { OvPaginatorComponent } from '../../../../shared/components/ov-paginator/ov-paginator.component';
import { PageEvent } from '@angular/material/paginator';
import { NgSelectModule } from '@ng-select/ng-select';
type RequestStatus =
  | 'Draft'
  | 'Submitted'
  | 'Approved'
  | 'Partially Issued'
  | 'Issued'
  | 'Rejected'
  | 'Cancelled';

interface InventoryRequestRow {
  id: string;
  name: string;
  subtitle: string;
  workOrder: string;
  storeroom: string;
  requestedBy: string;
  initials: string;
  requestedOn: string;
  neededOn: string;
  neededUrgent?: boolean;
  itemsLabel: string;
  status: RequestStatus;
}

@Component({
  selector: 'app-inventory-requests-list',
  standalone: true,
  imports: [CommonModule, FormsModule,NgSelectModule,OvPaginatorComponent,TranslateModule, RouterModule, TranslateModule],
  templateUrl: './inventory-requests-list.component.html',
  styleUrl: './inventory-requests-list.component.scss'
})
export class InventoryRequestsListComponent {
  private router = inject(Router);
  private commonService = inject(CommonService);
  private commontabService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  public translate = inject(TranslateService); 
  currentUser = this.commonService.getCurrentUser();
  searchQuery: string = '';
  requestId:string='';
  pageSizeOptions = [5, 10, 25, 50, 100];
  pageNo = 0;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0; 
  activeTab: 'All' | RequestStatus = 'All';
  selectedIds = new Set<string>();
  selectedmaster:string='';
  masterType:string='';
  activeMenu: string = ''; 
  showmastersMenu=false;
  masters :any= [];

  kpis = [
    {
      label: 'web.inventory.requests.lblKpiAwaiting',
      value: '4',
      hint: 'web.inventory.requests.lblKpiAwaitingHint',
      icon: 'assets/images/inventory-request/kpi-clock.svg'
    },
    {
      label: 'web.inventory.requests.lblKpiApproved',
      value: '3',
      hint: 'web.inventory.requests.lblKpiApprovedHint',
      icon: 'assets/images/inventory-request/kpi-approve.svg'
    },
    {
      label: 'web.inventory.requests.lblKpiPartially',
      value: '2',
      hint: 'web.inventory.requests.lblKpiPartiallyHint',
      icon: 'assets/images/inventory-request/kpi-alert.svg'
    },
    {
      label: 'web.inventory.requests.lblKpiIssuedMonth',
      value: '18',
      hint: 'web.inventory.requests.lblKpiIssuedMonthHint',
      icon: 'assets/images/inventory-request/kpi-package.svg'
    }
  ];

  tabs: any=[];
  store_rooms: any=[];
  // Array<{ key: 'All' | RequestStatus; label: string; count: number }> = [
  //   { key: 'All', label: 'All', count: 24 },
  //   { key: 'Draft', label: 'Draft', count: 2 },
  //   { key: 'Submitted', label: 'Submitted', count: 4 },
  //   { key: 'Approved', label: 'Approved', count: 3 },
  //   { key: 'Partially Issued', label: 'Partially Issued', count: 2 },
  //   { key: 'Issued', label: 'Issued', count: 11 },
  //   { key: 'Rejected', label: 'Rejected', count: 1 },
  //   { key: 'Cancelled', label: 'Cancelled', count: 1 }
  // ];

  rows:any=[];
  allrows:any=[];
  // InventoryRequestRow[] = [
  //   {
  //     id: 'IR-2026-0052',
  //     name: 'Inventory Request from Work Order #118830',
  //     subtitle: 'Lighting issues · Test Site',
  //     workOrder: '#118830',
  //     storeroom: 'Main Store · Tower A',
  //     requestedBy: 'Prashanth',
  //     initials: 'P',
  //     requestedOn: '17 Nov 2026',
  //     neededOn: 'needed 18 Nov',
  //     itemsLabel: '3 items',
  //     status: 'Submitted'
  //   },
  //   {
  //     id: 'IR-2026-0045',
  //     name: 'AC capacitor & R-410A refrigerant',
  //     subtitle: 'HVAC · Unit 305',
  //     workOrder: 'WO-2026-00124',
  //     storeroom: 'Main Store · Tower A',
  //     requestedBy: 'Prashanth',
  //     initials: 'P',
  //     requestedOn: '17 Nov 2026',
  //     neededOn: 'needed 18 Nov',
  //     itemsLabel: '3 items',
  //     status: 'Submitted'
  //   },
  //   {
  //     id: 'IR-2026-0043',
  //     name: 'Plumbing spares – Unit 1204',
  //     subtitle: 'Leak under kitchen sink',
  //     workOrder: 'WO-2026-00118',
  //     storeroom: 'Site Store · B1',
  //     requestedBy: 'Karthik R',
  //     initials: 'KR',
  //     requestedOn: '16 Nov 2026',
  //     neededOn: 'needed 17 Nov',
  //     neededUrgent: true,
  //     itemsLabel: '5 items',
  //     status: 'Approved'
  //   },
  //   {
  //     id: 'IR-2026-0041',
  //     name: 'LED panels for corridor L3',
  //     subtitle: 'Electrical · Common area',
  //     workOrder: 'WO-2026-00110',
  //     storeroom: 'GH Warehouse',
  //     requestedBy: 'Ahmed Hassan',
  //     initials: 'AH',
  //     requestedOn: '15 Nov 2026',
  //     neededOn: 'needed 20 Nov',
  //     itemsLabel: '2 items',
  //     status: 'Partially Issued'
  //   },
  //   {
  //     id: 'IR-2026-0038',
  //     name: 'Door closer + hinges set',
  //     subtitle: 'Carpentry · Lobby',
  //     workOrder: 'WO-2026-00098',
  //     storeroom: 'Main Store · Tower A',
  //     requestedBy: 'Prashanth',
  //     initials: 'P',
  //     requestedOn: '14 Nov 2026',
  //     neededOn: 'needed 15 Nov',
  //     itemsLabel: '4 items',
  //     status: 'Issued'
  //   },
  //   {
  //     id: 'IR-2026-0036',
  //     name: 'Paint touch-up kit',
  //     subtitle: 'Unit 802 · Painting',
  //     workOrder: 'WO-2026-00091',
  //     storeroom: 'Site Store · B1',
  //     requestedBy: 'Sara Ali',
  //     initials: 'SA',
  //     requestedOn: '13 Nov 2026',
  //     neededOn: 'needed 14 Nov',
  //     itemsLabel: '1 item',
  //     status: 'Rejected'
  //   },
  //   {
  //     id: 'IR-2026-0033',
  //     name: 'Step ladder & tool kit',
  //     subtitle: 'Tools · Maintenance bay',
  //     workOrder: 'WO-2026-00084',
  //     storeroom: 'GH Warehouse',
  //     requestedBy: 'Prashanth',
  //     initials: 'P',
  //     requestedOn: '12 Nov 2026',
  //     neededOn: 'needed 12 Nov',
  //     itemsLabel: '2 items',
  //     status: 'Draft'
  //   },
  //   {
  //     id: 'IR-2026-0030',
  //     name: 'Smoke detector replacements',
  //     subtitle: 'Fire · Floor 7',
  //     workOrder: 'WO-2026-00077',
  //     storeroom: 'Main Store · Tower A',
  //     requestedBy: 'Karthik R',
  //     initials: 'KR',
  //     requestedOn: '11 Nov 2026',
  //     neededOn: 'needed 13 Nov',
  //     itemsLabel: '6 items',
  //     status: 'Issued'
  //   }
  // ];
  getInitials(name: string): string {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    return parts[0].charAt(0) + (parts.length > 1 ? parts[1].charAt(0) : '');
  }
  getArabicLookupName(row:any,key:string){
    return row[(localStorage.getItem("selectedLang")=="EN" ? key : key+'_ar')];
  } 
  searchData(selectedValue:string,masterType:string){
    this.selectedmaster=selectedValue;
    this.masterType=masterType;
    this.showmastersMenu=false;
    this.loadData();
  }
  loadMetrics() {
    const payload = {
      typeId: this.currentUser?.roleCode=="T" ? 118 : 39,
      filterId: 0,
      filterText: "",
      filterText1: "",
      userid: this.currentUser?.userId,
      company_id: this.currentUser?.companyId,
      clientId: this.currentUser?.clientId,
    };
    this.commontabService.getMasterByType(payload).subscribe({
      next: (res: any) => {
        if (res && res.objResult) {
          let  data = res.objResult.dashboard[0]; 
          if (data) {
            // this.kpis = {
            //   value: data.workorders,
            //   open: data.open ?? this.metrics.open,
            //   new: data.new  ?? this.metrics.new,
            //   inprogress:data.inprogress  ?? this.metrics.inprogress,
            //   resolved: data.resolved   ?? this.metrics.resolved
            // };
          }
        }
      },
      error: (err: any) => console.error("Error loading metrics:", err)
    });
  }
  ngOnInit() {
     
    this.loadData();
    //this.loadMetrics();
    this.loadLookup(128,0, 'tabs', 'lookup_name');
  }
  onSearch():void{ 
    if(!this.searchQuery){
      this.rows= this.allrows;
      return;
    }
    
    const q = this.searchQuery.trim().toLowerCase();
    this.rows= this.allrows.filter((row:any) => { 
      if (!q) {
        return true;
      }
      return (
        row.code.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.store_name.toLowerCase().includes(q) ||
        row.requestedby.toLowerCase().includes(q)
      );
    });
  }
  loadLookup(Typeid:number,filterId: number, targetProperty: string, filterText: string) {
    this.commontabService.getMasterByType({
      typeId: Typeid,
      filterId: filterId,
      filterText: filterText,
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult) {
          if(Typeid==71){
            this.toastr.success("Successfully marked as inactive");
            this.requestId='';
            this.loadData();
        }
        else{
          this.masters=res.objResult || [];
          this.tabs.push({"id":"All","name":"All"}); 
          this.tabs.push(...this.masters.status); 
          this.kpis=this.masters.metrics || [];
          this.store_rooms.push({"code":"All Storerooms","name":"All Storerooms"});  
          this.store_rooms.push(...this.masters.store_rooms); 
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

  onTabChange(tab: any) {
    this.activeTab = tab?.id;
    this.pageNo = 0;
    this.loadData();
  }
  loadData() { 
    var filterList=[];
     
    if (this.activeTab && this.activeTab!="All") {
      filterList.push({'key':'P.status','value': this.activeTab});
    }
    if(this.selectedmaster!="" && this.selectedmaster!=null){
      filterList.push({'key':this.masterType,'value':this.selectedmaster});
    }
    const payload = {
      userid: this.currentUser?.userId || 1,
      company_id: this.currentUser?.companyId || 1,
      clientId: this.currentUser?.clientId || "74BB6922",
      source: "web",
      languageid: 1,
      page_no: this.pageNo,
      seqno: 0,
      search_keyword: this.searchQuery,
      pagecount: this.pageSize,
      filter_by: this.activeTab !== 'All' ? 'status' : '',
      filter_list: JSON.stringify(filterList),
      featureid: "INVENTORY_REQUESTS"
    };

    this.commontabService.getCommonGrid(payload).subscribe({
      next: (res: any) => {
        
        if (res && res.objResult && res.objResult.inventory_requests) {
          this.rows =this.allrows= res.objResult.inventory_requests || []; 
          if(res.objResult.rows_info)
          {
            this.totalRecords=res.objResult.rows_info[0].totalrecords; 
            this.totalPages=res.objResult.rows_info[0].noofpages;
          }
           
        }else
        this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
      },
      error: (err) => { 
        console.error("Error loading inventory requests:", err);
      }
    });
  }
  get filteredRows(): any {
    const q = this.searchQuery.trim().toLowerCase();
    return this.rows.filter((row:any) => { 
      if (!q) {
        return true;
      }
      return (
        row.code.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.store_name.toLowerCase().includes(q) ||
        row.requestedby.toLowerCase().includes(q)
      );
    });
  }

  statusClass(status: RequestStatus): string {
    switch (status) {
      case 'Submitted':
        return 'is-info';
      case 'Approved':
      case 'Issued':
        return 'is-success';
      case 'Partially Issued':
        return 'is-warning';
      case 'Rejected':
        return 'is-error';
      case 'Draft':
      case 'Cancelled':
      default:
        return 'is-muted';
    }
  }
  get displayPage(): number {
    return this.pageNo + 1;
  }

  get startRecord(): number {
    return this.totalRecords ? this.pageNo * this.pageSize + 1 : 0;
  }

  get endRecord(): number {
    return Math.min((this.pageNo + 1) * this.pageSize, this.totalRecords);
  }

  get paginatedRows(): any {
    const start = this.pageNo * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }
  onPaginatorChange(event: PageEvent): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }
  get pagerItems(): (number | string)[] {
    const total = this.totalPages;
    const current = this.displayPage;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const items: (number | string)[] = [1];
    if (current > 3) {
      items.push('...');
    }
    for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
      items.push(p);
    }
    if (current < total - 2) {
      items.push('...');
    }
    items.push(total);
    return items;
  }
  get allSelected(): boolean {
    const rows = this.filteredRows;
    return rows.length > 0 && rows.every((row:any) => this.selectedIds.has(row.id));
  }

  get someSelected(): boolean {
    const rows = this.filteredRows;
    const count = rows.filter((row:any) => this.selectedIds.has(row.id)).length;
    return count > 0 && count < rows.length;
  }

  toggleAll(checked: boolean): void {
    if (checked) {
      this.filteredRows.forEach((row:any) => this.selectedIds.add(row.id));
      return;
    }
    this.filteredRows.forEach((row:any) => this.selectedIds.delete(row.id));
  }

  onSharedTablePageChange(event: any): void {
    
    if(event.pageIndex>this.pageNo){
    this.pageNo = this.pageNo + 1;
    }
    else{
      this.pageNo = this.pageNo - 1;
    }
    if(this.pageNo<0)
    this.pageNo=0;
    this.pageSize = event.pageSize; 
    this.loadData();
  }
  toggleRow(id: string): void {
    if (this.selectedIds.has(id)) {
      this.selectedIds.delete(id);
    } else {
      this.selectedIds.add(id);
    }
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  createRequest(): void {
    this.router.navigate(['/facility/inventory/requests/create']);
  }

  openDetail(id: string): void {
    this.router.navigate(['/facility/inventory/requests', id]);
  }
}
