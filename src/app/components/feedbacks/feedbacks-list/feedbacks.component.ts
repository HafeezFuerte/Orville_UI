import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { ToastrService } from 'ngx-toastr';
import { SharedTableComponent } from '../../../shared/components/shared-table/shared-table.component';
import { FilterDrawerComponent } from '../../../shared/components/filter-drawer/filter-drawer.component';
import { FEEDBACK_ROWS, FeedbackRow } from '../feedbacks.data';
import { ExportService } from '../../../shared/services/export.service';
import { CommonService } from '../../../services/common.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { PagePermissionService } from '../../../shared/services/page-permission.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-feedbacks',
  standalone: true,
  imports: [CommonModule, FormsModule, SharedTableComponent,TranslateModule, FilterDrawerComponent],
  templateUrl: './feedbacks.component.html',
  styleUrls: ['./feedbacks.component.scss'],
})
export class FeedbacksComponent {
  searchQuery = '';
  showColumnDropdown = false;
  showFilterDrawer = false;
  openActionId: string | null = null;
  pageIndex = 0; 
  pageNo = 0;
  pageSize = 10; 
  totalPages = 0;
  totalRecords = 0;
  pageSizeOptions = [5, 10, 25, 50, 100];
  allRows:any[]=[];
  currentUser = this.commonservice.getCurrentUser();   

  private rows: FeedbackRow[] = [...FEEDBACK_ROWS];

  tableColumns = [
    { key: 'code', label: 'ID', visible: true, useTemplate: true },
    { key: 'submitted_date', label: 'Submitted at', visible: true },
    { key: 'role_name', label: 'Tenant', visible: true },
    { key: 'phone', label: 'Phone', visible: true },
    { key: 'site', label: 'Property/Unit', visible: true, useTemplate: true },
    { key: 'rating', label: 'Rating', visible: true, useTemplate: true },
    { key: 'message', label: 'Comment', visible: true, useTemplate: true },
    { key: 'action', label: '', visible: true, useTemplate: true, width: '48px' },
  ];
  constructor(private router:Router ,private toastr: ToastrService, private commontabservice: Common_TabsService,
    private commonservice: CommonService,private exportService: ExportService,public translate: TranslateService, public pagePermissionService: PagePermissionService) {}

  ngOnInit() {  
    this.loadFeedbacks();   
  } 

  get visibleColumns() {
    return this.tableColumns.filter((col) => col.visible !== false);
  }
  loadFeedbacks() {
    const filterList: any[] = []; 
     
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
      filter_by:   '',
      filter_list: JSON.stringify(filterList),
      featureid: "FEEDBACKS"
    };

    this.commontabservice.getCommonGrid(payload).subscribe({
      next: (response: any) => {  
        if (response && response.statusCode === "200" && response.objResult) { 
          this.allRows = response.objResult.feedbacks || []; 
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
  get allColumnsSelected(): boolean {
    return this.tableColumns
      .filter((col) => col.key !== 'action')
      .every((col) => col.visible !== false);
  }

  get filteredRows(): any {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.allRows.filter((row) => {
      const hay = [row.code, row.role_name, row.message, row.site, row.phone]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }
 

  get totalLabel(): string {
    return this.totalRecords.toLocaleString('en-US');
  }

  get pagedRows(): FeedbackRow[] {
    const start = this.pageNo * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }
 
  exportFeedbacks(): void {
    this.exportService.open({
      title: 'Feedbacks',
      fileName: 'feedbacks',
      rows: this.filteredRows,
      columns: this.tableColumns,
      searchKeyword: this.searchQuery,
    });
  }

  onExport(): void {
    this.exportFeedbacks();
  }

  toggleDrawer(show: boolean): void {
    this.showFilterDrawer = show;
  }

  toggleColumnDropdown(event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = !this.showColumnDropdown;
    this.openActionId = null;
  }

  toggleColumn(key: string): void {
    if (key === 'action') {
      return;
    }
    const col = this.tableColumns.find((item) => item.key === key);
    if (col) {
      col.visible = col.visible === false ? true : false;
    }
  }

  toggleAllColumns(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.tableColumns.forEach((col) => {
      if (col.key !== 'action') {
        col.visible = checked;
      }
    });
  }

  toggleActionMenu(id: string, event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = false;
    this.openActionId = this.openActionId === id ? null : id;
  }

  viewFeedback(row: FeedbackRow): void {
    this.openActionId = null;
    this.toastr.info(`Feedback #${row.id}`, row.tenant);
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
    this.loadFeedbacks();
    this.pageNo = 0;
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

  get paginatedRows(): any[] {
    const start = this.pageNo * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }
 

  onSearch(): void {
    this.pageNo = 0;
    this.loadFeedbacks();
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
    this.loadFeedbacks();
  }
  handleChildNotification(ev:any){ 
  }
  onPageSizeChange(event:any): void {
    this.pageNo = 0; 
    this.loadFeedbacks();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadFeedbacks();
    }
  }

  nextPage(): void {
    if (this.displayPage < this.totalPages) {
      this.pageNo++;
      this.loadFeedbacks();
    }
  }

  goToPage(page: number): void {
    if (page !== this.pageNo-1) {
      this.pageNo =  page-1;
      if(this.pageNo<0)
      this.pageNo=0;
      this.loadFeedbacks();
    }
 
  }


  responseClass(response: number | null): string {
    console.log(response);
    if (response == 5 || response == 4) {
      return 'fb-response fb-response--happy';
    }
    if (response == 3) {
      return 'fb-response fb-response--sad';
    }
    if (response == 2) {
      return 'fb-response fb-response--flat';
    }
    return 'fb-response fb-response--none';
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showColumnDropdown = false;
    this.openActionId = null;
  }
}
