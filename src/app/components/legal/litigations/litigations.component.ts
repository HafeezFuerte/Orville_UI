import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SharedTableComponent } from '../../../shared/components/shared-table/shared-table.component';
import { FilterDrawerComponent } from '../../../shared/components/filter-drawer/filter-drawer.component';
import { OvPaginatorComponent } from '../../../shared/components/ov-paginator/ov-paginator.component';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { AuthPayload } from '../../common/store/login-auth-params/auth.models';
import { CommonService } from '../../../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { ExportService } from '../../../shared/services/export.service';
export interface Litigation {
  id: string;
  name: string;
  details: string;
  legalFirm: string;
  caseDate: string;
  status: 'Open' | 'Closed' | 'Pending';
  escalationOption: number;
  property: string;
  unit: string;
  lease: string;
  unitBlocked: 'Yes' | 'No';
  tenantBlocked: 'Yes' | 'No';
  hearingsCount: number;
  attachmentsCount: number;
  notesCount: number;
  internalStatus: string;
}

@Component({
  selector: 'app-litigations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule, SharedTableComponent, FilterDrawerComponent, OvPaginatorComponent],
  templateUrl: './litigations.component.html',
  styleUrls: []
})
export class LitigationsComponent implements OnInit {
  private commonService =inject(CommonService);
  private commontabservice =inject(Common_TabsService);
  private toastr=inject(ToastrService);
  private translate = inject(TranslateService);
  private exportService = inject(ExportService);

  exportLitigations(): void {
    this.exportService.open({
      title: 'Litigations',
      fileName: 'litigations',
      featureId: 'LEGAL_CASES',
      resultKey: 'legal_cases',
      rows: this.litigationsData,
      columns: this.tableColumns,
      dateField: 'case_date',
      statusField: 'status_nm',
      searchKeyword: this.searchQuery,
    });
  }
  searchQuery: string = '';
  isLoading: boolean = false;
  activeStatusFilter: string = 'All';
  showColumnDropdown = false;
  isDrawerOpen: boolean = false;
  currentUser: AuthPayload | null = this.commonService.getCurrentUser();
  // Filter models
  filterLegalFirm: string | null = null;
  filterProperty: string | null = null;
  filterUnitBlocked: string | null = null;
  filterTenantBlocked: string | null = null;

  // Filter option lists
  legalFirmsList: string[] = ['Smith & Partners', 'Legal Associates LLC', 'Justice Legal Consultants', 'Elite Law Firm', 'Prime Legal Services'];
  propertiesList: string[] = ['Sunrise Apartments', 'Green Heights', 'Oak Residency', 'City Center Plaza', 'River View Towers'];
  blockedStatusList: string[] = ['Yes', 'No'];

  statusTabs = [
    { id: 'All', labelKey: 'web.legal.litigations.tabAll' },
    { id: 'Open', labelKey: 'web.legal.litigations.tabOpen' },
    { id: 'Pending', labelKey: 'web.legal.litigations.tabPending' },
    { id: 'Closed', labelKey: 'web.legal.litigations.tabClosed' }
  ];

  pageNo = 0;
  pageSize = 10;
  totalPages = 0;
  totalRecords = 0;
  pageSizeOptions = [5, 10, 25, 50, 100];
  
  tableColumns = [
    { key: 'code', label: 'web.legal.litigations.colId', visible: true, useTemplate: true },
    { key: 'case_name', label: 'web.legal.litigations.colName', visible: true },
    { key: 'details', label: 'web.legal.litigations.colDetails', visible: true },
    { key: 'legal_firm', label: 'web.legal.litigations.colLegalFirm', visible: true },
    { key: 'case_date', label: 'web.legal.litigations.colCaseDate', visible: true },
    { key: 'status_nm', label: 'web.legal.litigations.colStatus', visible: true, useTemplate: true },
    { key: 'escalation_option', label: 'web.legal.litigations.colEscalationOption', visible: true},
    { key: 'property', label: 'web.legal.litigations.colProperty', visible: true, useTemplate: true },
    { key: 'unit_no', label: 'web.legal.litigations.colUnit', visible: true, useTemplate: true },
    { key: 'active_lease', label: 'web.legal.litigations.colLease', visible: true, useTemplate: true },
    { key: 'tenant', label: 'web.legal.litigations.colTenant', visible: true, useTemplate: true },
    { key: 'unitBlocked', label: 'web.legal.litigations.colUnitBlocked', visible: true, useTemplate: true },
    { key: 'tenantBlocked', label: 'web.legal.litigations.colTenantBlocked', visible: true, useTemplate: true },
    { key: 'hearingsCount', label: 'web.legal.litigations.colHearingsCount', visible: true, useTemplate: true },
    { key: 'attachmentsCount', label: 'web.legal.litigations.colAttachmentsCount', visible: true, useTemplate: true },
    { key: 'notesCount', label: 'web.legal.litigations.colNotesCount', visible: true, useTemplate: true },
    { key: 'internalStatus', label: 'web.legal.litigations.colInternalStatuses', visible: true }
  ];

  litigationsData: any[] = [];
  allLitigationsData: any[] = [];

  ngOnInit() {
    this.loadlegalcases();
  }
  getArabicLookupName(row:any,key:string){ 
    return row[(localStorage.getItem("selectedLang")=="EN" ? key : key+'_ar')];
  } 
  loadlegalcases() {
    this.isLoading = true;
    const filterList: any[] = [];
    if (this.activeStatusFilter && this.activeStatusFilter !== "All") {
      filterList.push({ 'key': 'P.status', 'value': this.activeStatusFilter });
    }

    const payload = {
      userid: this.currentUser?.userId || 1,
      company_id: this.currentUser?.companyId || 1,
      clientId: this.currentUser?.clientId || "74BB6922",
      source: "web",
      languageid: 1,
      page_no: this.pageNo,
      seqno: 0,
      search_keyword: this.searchQuery || "",
      pagecount: this.pageSize,
      filter_by: this.activeStatusFilter !== 'All' ? 'status' : '',
      filter_list: JSON.stringify(filterList),
      featureid: "LEGAL_CASES"
    };

    this.commontabservice.getCommonGrid(payload).subscribe({
      next: (response: any) => { 
        this.isLoading = false;
        if (response && response.statusCode === "200" && response.objResult) {  
          this.litigationsData = response.objResult.legal_cases || []; 
          this.allLitigationsData = [...this.litigationsData];
          if (response.objResult.rows_info) {
            this.totalRecords = response.objResult.rows_info[0].totalrecords; 
            this.totalPages = response.objResult.rows_info[0].noofpages;
          }
        } else {
          this.litigationsData = []; 
          this.allLitigationsData = [];
          this.totalRecords = 0;
          this.totalPages = 0;
          this.toastr.error(this.translate.instant("web.common.noRecordsFound"));
        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.litigationsData = []; 
        this.allLitigationsData = [];
        this.totalRecords = 0;
        this.totalPages = 0;
      }
    });
  }

  applyLocalSearch(): void {
    if (!this.allLitigationsData || this.allLitigationsData.length === 0) {
      this.allLitigationsData = [...(this.litigationsData || [])];
    }
    let temp = [...(this.allLitigationsData || [])];
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      temp = temp.filter(item => 
        (item.case_name && item.case_name.toLowerCase().includes(q)) || 
        (item.code && item.code.toLowerCase().includes(q)) ||
        (item.legal_firm && item.legal_firm.toLowerCase().includes(q)) ||
        (item.property && item.property.toLowerCase().includes(q)) ||
        (item.details && item.details.toLowerCase().includes(q))
      );
    }
    this.litigationsData = temp;
  }

  onSearch(): void {
    this.pageNo = 0;
    this.loadlegalcases();
  }

  get visibleColumns() {
    return this.tableColumns.filter(c => c.visible);
  }

  get allColumnsSelected(): boolean {
    return this.tableColumns.every(c => c.visible);
  }

  toggleColumn(key: string) {
    const col = this.tableColumns.find(c => c.key === key);
    if (col) {
      col.visible = !col.visible;
    }
  }

  toggleAllColumns(event: any) {
    const checked = event.target.checked;
    this.tableColumns.forEach(c => c.visible = checked);
  }

  setStatusFilter(status: string) {
    this.activeStatusFilter = status;
    this.pageNo = 0;
    this.loadlegalcases();
  }

  applyFilters() {
    this.pageNo = 0;
    this.isDrawerOpen = false;
    this.loadlegalcases();
  }

  clearFilters() {
    this.searchQuery = '';
    this.filterLegalFirm = null;
    this.filterProperty = null;
    this.filterUnitBlocked = null;
    this.filterTenantBlocked = null;
    this.pageNo = 0;
    this.loadlegalcases();
  }

  get displayPage(): number {
    return this.pageNo + 1;
  }

  get startRecord(): number {
    if (this.totalRecords === 0) return 0;
    return this.pageNo * this.pageSize + 1;
  }

  get endRecord(): number {
    const end = (this.pageNo + 1) * this.pageSize;
    return end > this.totalRecords ? this.totalRecords : end;
  }

  get pagerItems(): (number | string)[] {
    const total = this.totalPages || 1;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5, '...', total];
  }

  onPageSizeChange(): void {
    this.pageNo = 0;
    this.loadlegalcases();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadlegalcases();
    }
  }

  nextPage(): void {
    if (this.displayPage < (this.totalPages || 1)) {
      this.pageNo++;
      this.loadlegalcases();
    }
  }

  goToPage(page: number): void {
    const target = page - 1;
    if (target >= 0 && target < (this.totalPages || 1) && target !== this.pageNo) {
      this.pageNo = target;
      this.loadlegalcases();
    }
  }

  onSharedTablePageChange(event: { pageIndex: number; pageSize: number }): void {
    if(event.pageIndex > this.pageNo) {
      this.pageNo = this.pageNo + 1;
    } else {
      this.pageNo = this.pageNo - 1;
    }
    if(this.pageNo < 0) this.pageNo = 0;
    this.pageSize = event.pageSize; 
    this.loadlegalcases();
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadlegalcases();
  }
}
