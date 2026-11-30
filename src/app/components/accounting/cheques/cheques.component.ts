import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedTableComponent } from '../../../shared/components/shared-table/shared-table.component';
import { ColumnMenuComponent } from '../../../shared/components/column-menu/column-menu.component';
import {
  CHEQUE_KPIS,
  CHEQUE_ROWS,
  CHEQUE_STATUS_TABS,
  ChequeRow,
  ChequeStatus
} from './cheques.data';
import { CommonService } from '../../../services/common.service';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccountingService } from '../accounting.service';
import { ExportService } from '../../../shared/services/export.service';
@Component({
  selector: 'app-cheques',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SharedTableComponent, ColumnMenuComponent, TranslateModule],
  templateUrl: './cheques.component.html',
  styleUrl: './cheques.component.scss'
})
export class ChequesComponent {
  searchQuery = '';
  statusFilter: 'All' | any = 'All';
  statusTabs : any=[];
  kpis:any=[];
  showColumnDropdown = false;
  pageIndex = 0; 
  pageNo = 0;
  pageSize = 10; 
  totalPages = 0;
  totalRecords = 0;
  pageSizeOptions = [5, 10, 25, 50, 100];
  allRows: any[] = [];
  allRowsData: any[] = [];
  currentUser = this.commonservice.getCurrentUser();

  tableColumns = [
    { key: 'code', label: 'web.accounting.cheques.colID', visible: true, useTemplate: true },
    { key: 'invoice_no', label: 'web.accounting.cheques.colInvoiceID', visible: true },
    { key: 'cheque_no', label: 'web.accounting.cheques.colChequeNo', visible: true }, 
    { key: 'bank_name', label: 'web.accounting.cheques.colBankName', visible: true },
    { key: 'cheque_date', label: 'web.accounting.cheques.colChequeDate', visible: true },
    { key: 'held_by_name', label: 'web.accounting.cheques.colHeldBy', visible: true },
    { key: 'amt', label: 'web.accounting.cheques.colAmountCents', visible: true },
    { key: 'cheque_status', label: 'web.accounting.cheques.colStatus', visible: true, useTemplate: true },
    { key: 'created_date', label: 'web.accounting.cheques.colCreatedAt', visible: true },
    { key: 'cheque_in_hand', label: 'web.accounting.cheques.colInHand', visible: true, useTemplate: true },
    { key: 'returned', label: 'web.accounting.cheques.colReturned', visible: true, useTemplate: true },
    { key: 'returned_date', label: 'web.accounting.cheques.colReturnedDate', visible: true },
    { key: 'bounce_date', label: 'web.accounting.cheques.colBounceDate', visible: true },
    { key: 'bounce_reason', label: 'web.accounting.cheques.colBounceReason', visible: true },
    { key: 'withdrawal_reason', label: 'web.accounting.cheques.colWithdrawalReason', visible: true },
    { key: 'Tenant', label: 'web.accounting.cheques.colTenant', visible: true, useTemplate: true  }, 
    { key: 'unit_code', label: 'web.accounting.cheques.colUnit', visible: true, useTemplate: true  },
    { key: 'attachment_path', label: 'web.accounting.cheques.colAttachment', visible: true , useTemplate: true }
  ];
  constructor(private toastr: ToastrService, private commontabservice: Common_TabsService,
    private commonservice: CommonService,public translate: TranslateService,
    public accountingService:AccountingService,
    private exportService: ExportService) {}

  exportCheques(): void {
    this.exportService.open({
      title: 'Cheques',
      fileName: 'cheques',
      featureId: 'CHEQUES',
      resultKey: 'cheques',
      rows: this.allRows,
      columns: this.tableColumns,
      dateField: 'created_date',
      statusField: 'cheque_status',
      searchKeyword: this.searchQuery,
    });
  }
  get visibleColumns() {
    return this.tableColumns.filter((col) => col.visible !== false);
  }

  get allColumnsSelected(): boolean {
    return this.tableColumns.every((col) => col.visible !== false);
  }

  get filteredRows(): ChequeRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.allRows.filter((row:any) => {
      if (this.statusFilter !== 'All' && row.status !== this.statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        row.id.toLowerCase().includes(q) ||
        row.invoiceId.toLowerCase().includes(q) ||
        row.chequeNo.toLowerCase().includes(q) ||
        row.bankName.toLowerCase().includes(q) ||
        row.contactName.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
      );
    });
  }

  getArabicLookupName(row: any, key: string): string {
    const selectedLang = localStorage.getItem("selectedLang") || "EN";
    return row[(selectedLang === "EN" ? key : key + '_ar')] || row[key] || '';
  }

  ngOnInit() {
    
    this.loadCheques();  
    this.loadLookup(2,41, 'statusTabs', '');
  }
  loadLookup(Typeid:number,filterId: number, targetProperty: string, filterText: string) {
    this.commontabservice.getMasterByType({
      typeId: 68,
      filterId: filterId,
      filterText: filterText,
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult.table) { 
          this.statusTabs.push({"id":"All","name":"All"}); 
          this.statusTabs.push(...res.objResult.table1);  
          this.kpis=res.objResult.table;

        }
        else
        this.toastr.error(this.translate.instant('web.accounting.cheques.noRecordsFound'));
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }

  loadCheques() {
    const filterList: any[] = [];
    if (this.statusFilter && this.statusFilter !== "All") {
      filterList.push({ 'key': 'P.status', 'value': this.statusFilter });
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
      filter_by: this.statusFilter !== 'All' ? 'account_type' : '',
      filter_list: JSON.stringify(filterList),
      featureid: "CHEQUES"
    };

    this.commontabservice.getCommonGrid(payload).subscribe({
      next: (response: any) => { 
        if (response && response.statusCode === "200" && response.objResult) { 
          this.allRows = response.objResult.cheques || []; 
          this.allRowsData = [...this.allRows];
          if (response.objResult.rows_info) {
            this.totalRecords = response.objResult.rows_info[0].totalrecords; 
            this.totalPages = response.objResult.rows_info[0].noofpages;
          }
        } else {
          this.allRows = []; 
          this.allRowsData = [];
          this.totalRecords = 0;
          this.totalPages = 0;
          this.toastr.error(this.translate.instant('web.accounting.cheques.noRecordsFound'));
        }
      },
      error: (err: any) => {
        console.error('Error loading leases:', err);
        this.allRows = []; 
        this.allRowsData = [];
        this.totalRecords = 0;
        this.totalPages = 0;
      }
    });
  }

  applyLocalSearch(): void {
    if (!this.allRowsData || this.allRowsData.length === 0) {
      this.allRowsData = [...(this.allRows || [])];
    }
    let temp = [...(this.allRowsData || [])];
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      temp = temp.filter(item =>
        (item.code && item.code.toLowerCase().includes(q)) ||
        (item.cheque_no && item.cheque_no.toLowerCase().includes(q)) ||
        (item.invoice_no && item.invoice_no.toLowerCase().includes(q)) ||
        (item.bank_name && item.bank_name.toLowerCase().includes(q)) ||
        (item.cheque_status && item.cheque_status.toLowerCase().includes(q))
      );
    }
    this.allRows = temp;
  }
 
  get paginatedRows(): ChequeRow[] {
    const start = this.pageIndex * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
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

  get pagerItems(): (number | string)[] {
    const total = this.totalPages;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5, '...', total];
  }

  setStatusFilter(status: 'All' | ChequeStatus): void {
    this.statusFilter = status;
    this.pageNo = 0;
    this.loadCheques();
  }

  onSearch(): void {
    this.pageNo = 0;
    this.loadCheques();
  }

  statusClass(status: ChequeStatus): string {
    if (status === 'Cleared' || status === 'Deposited' || status === 'Redeposited') {
      return 'chq-pill chq-pill--navy';
    }
    if (status === 'Pending') {
      return 'chq-pill chq-pill--warn';
    }
    if (status === 'Bounced') {
      return 'chq-pill chq-pill--danger';
    }
    return 'chq-pill chq-pill--muted';
  }

  yesNoClass(value: 'Yes' | 'No'): string {
    return value === 'Yes' ? 'chq-pill chq-pill--navy' : 'chq-pill chq-pill--muted';
  }

  toggleColumnDropdown(event: Event): void {
    event.stopPropagation();
    this.showColumnDropdown = !this.showColumnDropdown;
  }

  toggleColumn(key: string): void {
    const col = this.tableColumns.find((item) => item.key === key);
    if (col) {
      col.visible = !col.visible;
    }
  }

  toggleAllColumns(checked: boolean): void {
    this.tableColumns.forEach((col) => (col.visible = checked));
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
    this.loadCheques();
  }
  handleChildNotification(ev:any){ 
  }
  onPageSizeChange(event:any): void {
    this.pageNo = 0; 
    this.loadCheques();
  }

  previousPage(): void {
    if (this.pageNo > 0) {
      this.pageNo--;
      this.loadCheques();
    }
  }

  nextPage(): void {
    if (this.displayPage < this.totalPages) {
      this.pageNo++;
      this.loadCheques();
    }
  }

  goToPage(page: number): void {
    if (page !== this.pageNo-1) {
      this.pageNo =  page-1;
      if(this.pageNo<0)
      this.pageNo=0;
      this.loadCheques();
    }
 
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showColumnDropdown = false;
  }
}
