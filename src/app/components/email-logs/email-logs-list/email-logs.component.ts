import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Router, RouterModule,ActivatedRoute } from '@angular/router';
import { SharedTableComponent } from '../../../shared/components/shared-table/shared-table.component';
import { FilterDrawerComponent } from '../../../shared/components/filter-drawer/filter-drawer.component';
import { EMAIL_LOG_ROWS, EmailLogRow, EmailLogTab } from '../email-logs.data';
import { CommonService } from '../../../services/common.service';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { OvPaginatorComponent } from '../../../shared/components/ov-paginator/ov-paginator.component';
@Component({
  selector: 'app-email-logs',
  standalone: true,
  imports: [CommonModule, FormsModule,OvPaginatorComponent, SharedTableComponent, FilterDrawerComponent],
  templateUrl: './email-logs.component.html',
  styleUrls: ['./email-logs.component.scss'],
})
export class EmailLogsComponent {
  tabs: { id: any; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: '0', label: 'Failed Emails' },
  ];
  currentUser = this.commonservice.getCurrentUser(); 
  activeTab: any = 'all';
  searchQuery = '';
  showDetailModal=false;
  selectedRow:any={};
  showColumnDropdown = false;
  showFilterDrawer = false;
  pageIndex = 0; 
  pageNo = 0;
  pageSize = 10; 
  totalPages = 0;
  totalRecords = 0;
  pageSizeOptions = [5, 10, 25, 50, 100];
  allRows:any[]=[];

  private rows: EmailLogRow[] = [...EMAIL_LOG_ROWS];

  tableColumns = [
    { key: 'code', label: 'Code', visible: true,useTemplate: true  },
    { key: 'created_date', label: 'Date', visible: true },
    { key: 'subject', label: 'Subject', visible: true, useTemplate: true }, 
    { key: 'entity', label: 'Entity', visible: true }, 
    { key: 'template_name', label: 'Template', visible: true },
    { key: 'to_address', label: 'To', visible: true },
    { key: 'status', label: 'Status', visible: true, useTemplate: true },
  ];
  constructor(private router:Router ,private toastr: ToastrService, private commontabservice: Common_TabsService,
    private commonservice: CommonService,public translate: TranslateService) {
      this.loadlogs();
    }
  get visibleColumns() {
    return this.tableColumns.filter((col:any) => col.visible !== false);
  }
  closeDetailModal(){
    this.showDetailModal=false;
  }
  get allColumnsSelected(): boolean {
    return this.tableColumns.every((col:any) => col.visible !== false);
  }
  loadlogs() {
    const filterList: any[] = [];
    if (this.activeTab && this.activeTab !== "all") {
      filterList.push({ 'key': 'P.is_sent', 'value': this.activeTab });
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
      filter_by:  '',
      filter_list: JSON.stringify(filterList),
      featureid: "EMAIL_LOGS"
    };

    this.commontabservice.getCommonGrid(payload).subscribe({
      next: (response: any) => {  
        if (response && response.statusCode === "200" && response.objResult) { 
          this.allRows = response.objResult.email_logs || []; 
          if (response.objResult.rows_info) {
            this.totalRecords = response.objResult.rows_info[0].totalrecords; 
            this.totalPages = response.objResult.rows_info[0].noofpages;
          }
        } else {
          this.allRows = []; 
          this.totalRecords = 0;
          this.totalPages = 0;
          this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
        }
      },
      error: (err: any) => {
        console.error('Error loading leases:', err);
        this.allRows = []; 
        this.totalRecords = 0;
        this.totalPages = 0;
      }
    });
  }
  get filteredRows(): EmailLogRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.rows.filter((row) => {
      const tabMatch = this.activeTab === 'all' || row.status === 'Failed';
      const searchMatch = !q || row.subject.toLowerCase().includes(q);
      return tabMatch && searchMatch;
    });
  }
  onPaginatorChange(event: PageEvent): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadlogs();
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
  applyFilters(): void {
    this.pageNo = 0; 
  }
  clearFilters(): void { 
    this.pageNo = 0;
  }
  get displayPage(): number {
    return this.pageNo + 1;
  }
  navigateToDetail(row:any){
    this.showDetailModal=true;
    this.selectedRow=row;
  }
  get startRecord(): number {
    return this.totalRecords ? this.pageNo * this.pageSize + 1 : 0;
  }
toggleColumn(key: string): void {
    const col = this.tableColumns.find((c:any) => c.key === key);
    if (col && key !== 'action') {
      col.visible = !col.visible;
    }
  }
  toggleColumnDropdown(event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = !this.showColumnDropdown;
  }
  get endRecord(): number {
    return Math.min((this.pageNo + 1) * this.pageSize, this.totalRecords);
  }

  get paginatedRows(): any[] {
    const start = this.pageNo * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  setTab(tab: any): void {
    this.activeTab = tab;
    this.pageNo = 0;
    this.loadlogs();
  }

  onSearch(): void {
    this.pageNo = 0;
    this.loadlogs();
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
    this.loadlogs();
  }
  handleChildNotification(ev:any){ 
  }
  onPageSizeChange(event:any): void {
    this.pageNo = 0; 
    this.loadlogs();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadlogs();
    }
  }

  nextPage(): void {
    if (this.displayPage < this.totalPages) {
      this.pageNo++;
      this.loadlogs();
    }
  }

  goToPage(page: number): void {
    if (page !== this.pageNo-1) {
      this.pageNo =  page-1;
      if(this.pageNo<0)
      this.pageNo=0;
      this.loadlogs();
    }
 
  }

  toggleAllColumns(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.tableColumns.forEach((col:any) => (col.visible = checked));
  }
 
  statusClass(status: string): string {
    return status === 'Failed' ? 'email-logs-status email-logs-status--failed' : 'email-logs-status';
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showColumnDropdown = false;
  }
}
