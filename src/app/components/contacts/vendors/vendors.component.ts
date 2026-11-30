import { Component, HostListener, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedTableComponent } from '../../../shared/components/shared-table/shared-table.component';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PropertiesService } from '../../portfolio/services/properties.service';
import { Router } from '@angular/router';
import { AuthPayload } from '../../common/store/login-auth-params/auth.models';
import { CommonService } from '../../../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { FilterDrawerComponent } from '../../../shared/components/filter-drawer/filter-drawer.component';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { DeleteConfirmationComponent } from '../../../shared/components/delete-confirmation/delete-confirmation.component';
import { BulkImportModalComponent } from '../../../shared/components/bulk-import-modal/bulk-import-modal.component';
import { ExportService } from '../../../shared/services/export.service';
export interface Vendor {
  id: number;
  code: string;
  company: string;
  email: string;
  contact: string;
  phoneNumber: string;
  location: string;
  categories: number;
  tag: string;
  status: string;
  image_path: string;
}

@Component({
  selector: 'app-vendors',
  standalone: true,
  imports: [CommonModule, FilterDrawerComponent, DeleteConfirmationComponent, FormsModule, SharedTableComponent, RouterModule, NgSelectModule, TranslateModule, BulkImportModalComponent],
  templateUrl: './vendors.component.html',
  styleUrl: './vendors.component.scss'
})
export class VendorsComponent implements OnInit, OnDestroy {
  private propertiesService = inject(PropertiesService);
  private router = inject(Router);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  private commontabservice = inject(Common_TabsService);
  private translate = inject(TranslateService);
  private exportService = inject(ExportService);
  exportVendors(): void {
    this.exportService.open({
      title: 'Vendors',
      fileName: 'vendors',
      featureId: 'VENDORS',
      resultKey: 'vendors',
      rows: this.paginatedVendors,
      columns: this.tableColumns,
      searchKeyword: this.searchQuery
    });
  }
  searchQuery: string = '';
  showColumnDropdown: boolean = false;
  openActionCode: string | number | null = null;
  statusFilter: 'All' | 'Active' | 'Blocked' = 'All';
  isLoading: boolean = false;
  currentUser: AuthPayload | null = null;
  isDrawerOpen = false;
  edit_code:string='';
  deleteModal:boolean=false;
  isImportModalOpen = false;

  openImportModal(): void {
    this.isImportModalOpen = true;
  }

  onImportCompleted(summary: any): void {
    if (summary && summary.imported > 0) {
      this.loadVendors();
    }
  }

  // Filter criteria
  filterName: string = '';
  filterEmail: string = '';
  filterStatus: string | null = null;

  statusOptions = ['Active', 'Inactive', 'Blocked'];

  ngOnDestroy() {
    this.isDrawerOpen = false;
  }

  toggleDrawer(open: boolean): void { this.isDrawerOpen = open; }

  clearFilters(): void {
    this.searchQuery = '';
    this.filterName = '';
    this.filterEmail = '';
    this.filterStatus = null;
    this.pageNo = 1;
    this.loadVendors();
  }

  // Pagination
  pageNo = 0;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0;
  tableColumns = [
    { key: 'id', label: 'web.contacts.lblID', visible: true, useTemplate: true },
    { key: 'company', label: 'web.contacts.lblCompany', visible: true, useTemplate: true },
    { key: 'email', label: 'web.contacts.lblEmail', visible: true, useTemplate: true },
    { key: 'contact', label: 'web.contacts.lblContact', visible: true, useTemplate: true },
    { key: 'phoneNumber', label: 'web.contacts.lblPhoneNumber', visible: true, useTemplate: true },
    { key: 'location', label: 'web.contacts.lblLocation', visible: true, useTemplate: true },
    { key: 'VendorType', label: 'web.contacts.lblVendorType', visible: true, useTemplate: true },
    { key: 'categories', label: 'web.contacts.lblCategories', visible: true, useTemplate: true },
    { key: 'tag', label: 'web.contacts.lblTag', visible: true, useTemplate: true },
    { key: 'status', label: 'web.contacts.lblStatus', visible: true, useTemplate: true },
    { key: 'autoAssign', label: 'web.contacts.lblAutoAssign', visible: true, useTemplate: true },
    { key: 'created', label: 'web.contacts.lblCreated', visible: true, useTemplate: true },
    { key: 'action', label: 'web.contacts.lblAction', visible: true, useTemplate: true, headerClass: 'text-center', cellClass: 'text-center' }
  ];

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

  vendors: Vendor[] = [];
  paginatedVendors: Vendor[] = [];

  getArabicLookupName(row: any, key: string): string {
    return row[localStorage.getItem("selectedLang") === "EN" ? key : key + '_ar'] || row[key] || '';
  }

  statusLabel(row: any): string {
    return this.getArabicLookupName(row, 'status') || row?.status || '-';
  }

  isActiveStatus(row: any): boolean {
    return (this.statusLabel(row) || '').toLowerCase() === 'active';
  }

  isBlockedStatus(row: any): boolean {
    const value = (this.statusLabel(row) || '').toLowerCase();
    return value === 'blocked' || value === 'inactive';
  }

  isAutoAssignYes(row: any): boolean {
    const value = row?.auto_assign_assignment ?? row?.auto_assign ?? row?.autoAssign;
    if (typeof value === 'boolean') return value;
    const text = (value ?? '').toString().toLowerCase();
    return text === 'yes' || text === 'true' || text === '1';
  }

  createdDate(row: any): string {
    const raw = row?.created_at || row?.created || row?.createdAt || row?.created_date || '';
    if (!raw) return '-';
    const text = String(raw);
    if (text.includes('T')) return text.split('T')[0].split('-').reverse().join('-');
    return text;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openActionCode = null;
    this.showColumnDropdown = false;
  }

  toggleColumnDropdown(event: Event): void {
    event.stopPropagation();
    this.openActionCode = null;
    this.showColumnDropdown = !this.showColumnDropdown;
  }

  toggleRowAction(code: string | number, event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = false;
    this.openActionCode = this.openActionCode === code ? null : code;
  }

  editVendor(code: string | number): void {
    this.openActionCode = null;
    this.router.navigate(['/contacts/vendors/edit-vendor', code]);
  }

  ngOnInit(): void {
    this.currentUser = this.commonService.getCurrentUser();
    this.loadVendors();
  }

  loadVendors() {
    this.isLoading = true;
    const payload = {
      userid: this.currentUser?.userId,
      company_id: this.currentUser?.companyId,
      clientId: this.currentUser?.clientId,
      source: 'web',
      languageid: 1,
      page_no: this.pageNo,
      seqno: 0,
      search_keyword: this.searchQuery || '',
      pagecount: this.pageSize,
      filter_by: this.statusFilter !== 'All' ? this.statusFilter : '',
      filter_list: '',
      featureid: 'VENDORS'
    };

    this.propertiesService.getTenants(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false; 
        if (response && response.statusCode === "200" && response.objResult) { 
          this.allVendorsData = response.objResult.vendors || [];
          this.paginatedVendors = response.objResult.vendors || [];
          if(response.objResult.rows_info)
          {
            this.totalRecords=response.objResult.rows_info[0].totalrecords; 
            this.totalPages=response.objResult.rows_info[0].noofpages;
          }
        }
        else
          this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound')); 
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error fetching vendors:', err);
      }
    });
  }

  allVendorsData: any[] = [];

  applyLocalSearch(): void {
    if (!this.allVendorsData || this.allVendorsData.length === 0) {
      this.allVendorsData = [...(this.paginatedVendors || [])];
    }
    let temp = [...(this.allVendorsData || [])];
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      temp = temp.filter((t: any) =>
        (t.company_name && t.company_name.toLowerCase().includes(q)) ||
        (t.company && t.company.toLowerCase().includes(q)) ||
        (t.contact_name && t.contact_name.toLowerCase().includes(q)) ||
        (t.contact && t.contact.toLowerCase().includes(q)) ||
        (t.email_address && t.email_address.toLowerCase().includes(q)) ||
        (t.email && t.email.toLowerCase().includes(q)) ||
        (t.phone_number && t.phone_number.toLowerCase().includes(q)) ||
        (t.phoneNumber && t.phoneNumber.toLowerCase().includes(q)) ||
        (t.code && t.code.toString().toLowerCase().includes(q))
      );
    }
    this.paginatedVendors = temp;
  }

  onSearch() {
    this.pageNo = 0;
    this.loadVendors();
  }

  setStatusFilter(status: 'All' | 'Active' | 'Blocked') {
    this.statusFilter = status;
    this.pageNo = 0;
    this.loadVendors();
  }

  onSharedTablePageChange(event: any) {
    if(event.pageIndex>this.pageNo){
      this.pageNo = this.pageNo + 1;
      }
      else{
        this.pageNo = this.pageNo - 1;
      }
      if(this.pageNo<0)
      this.pageNo=0;
      this.pageSize = event.pageSize;  
    this.loadVendors();
  }

  handleEditAction(row: any) {
    if (row.action_name === 'edit') {
      this.router.navigate(['/contacts/vendors/edit-vendor', row.code]);
    } else if (row.action_name === 'delete') {
      this.deleteModal=!this.deleteModal;  
      this.edit_code=row.code;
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
    this.loadLookup(71,13, '', this.edit_code);
  }
  closeModal(){
    this.deleteModal=false;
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

  onPageSizeChange(): void {
    this.pageNo = 0;
    this.loadVendors();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadVendors();
    }
  }

  nextPage(): void {
    if (this.displayPage < (this.totalPages || 1)) {
      this.pageNo++;
      this.loadVendors();
    }
  }

  getInitials(name: string): string {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    return parts[0].charAt(0) + (parts.length > 1 ? parts[1].charAt(0) : '');
  }
}
