import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule } from '@ngx-translate/core';

interface StockTransferRow {
  id: string;
  subject: string;
  expectedCompletion: string;
  createdBy: string;
  createdTime: string;
  fromStore: string;
  initiatedOn: string;
  transferredBy: string;
  toStore: string;
}

@Component({
  selector: 'app-stock-transfer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './stock-transfer-list.component.html',
  styleUrl: './stock-transfer-list.component.scss'
})
export class StockTransferListComponent {
  private router = inject(Router);
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  user = this.commonService.getCurrentUser();
  searchQuery = '';
  pageSize = 10;
  pageIndex = 0;
  totalRecords = 0;
  totalRecordsCount = 0;
  totalPagesCount = 0;
  loading = false;
  statusFilter = 0;
  statusOptions :any =[];//= ['All Transfer Requests', 'Draft', 'Submitted', 'In Transit', 'Completed'];

    demoTotalRecords = 12;
    demoTotalPages = 2;

  rows:any=[];
  //  StockTransferRow[] = [
  //   {
  //     id: '1201',
  //     subject: 'Stock Transfer Ashkar mistakenly issued',
  //     expectedCompletion: '28-11-2026',
  //     createdBy: 'Prashanth',
  //     createdTime: '24-11-2026 09:15',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '24-11-2026',
  //     transferredBy: 'Prashanth',
  //     toStore: 'Al Barsha Store'
  //   },
  //   {
  //     id: '1198',
  //     subject: 'Tools transfer – grinder & drill',
  //     expectedCompletion: '26-11-2026',
  //     createdBy: 'Ali Raza',
  //     createdTime: '23-11-2026 14:40',
  //     fromStore: 'Al Barsha Store',
  //     initiatedOn: '23-11-2026',
  //     transferredBy: 'Ali Raza',
  //     toStore: 'GH Warehouse'
  //   },
  //   {
  //     id: '1192',
  //     subject: 'Filters for FAHU AMC',
  //     expectedCompletion: '30-11-2026',
  //     createdBy: 'Pritham',
  //     createdTime: '22-11-2026 11:05',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '22-11-2026',
  //     transferredBy: 'Pritham',
  //     toStore: 'Al Barsha Store'
  //   },
  //   {
  //     id: '1185',
  //     subject: 'Paint stock rebalance – Tower A',
  //     expectedCompletion: '25-11-2026',
  //     createdBy: 'Jainul Aabuddin',
  //     createdTime: '21-11-2026 16:22',
  //     fromStore: 'Al Barsha Store',
  //     initiatedOn: '21-11-2026',
  //     transferredBy: 'Jainul Aabuddin',
  //     toStore: 'GH Warehouse'
  //   },
  //   {
  //     id: '1179',
  //     subject: 'Electrical consumables restock',
  //     expectedCompletion: '27-11-2026',
  //     createdBy: 'Prashanth',
  //     createdTime: '20-11-2026 10:48',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '20-11-2026',
  //     transferredBy: 'Prashanth',
  //     toStore: 'Al Barsha Store'
  //   },
  //   {
  //     id: '1170',
  //     subject: 'Plumbing fittings transfer',
  //     expectedCompletion: '24-11-2026',
  //     createdBy: 'Ali Raza',
  //     createdTime: '19-11-2026 13:30',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '19-11-2026',
  //     transferredBy: 'Ali Raza',
  //     toStore: 'Al Barsha Store'
  //   },
  //   {
  //     id: '1164',
  //     subject: 'Spare motors relocation',
  //     expectedCompletion: '29-11-2026',
  //     createdBy: 'Pritham',
  //     createdTime: '18-11-2026 09:00',
  //     fromStore: 'Al Barsha Store',
  //     initiatedOn: '18-11-2026',
  //     transferredBy: 'Pritham',
  //     toStore: 'GH Warehouse'
  //   },
  //   {
  //     id: '1158',
  //     subject: 'Safety PPE bulk move',
  //     expectedCompletion: '22-11-2026',
  //     createdBy: 'Prashanth',
  //     createdTime: '17-11-2026 15:12',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '17-11-2026',
  //     transferredBy: 'Prashanth',
  //     toStore: 'Al Barsha Store'
  //   },
  //   {
  //     id: '1151',
  //     subject: 'Lighting fixtures swap',
  //     expectedCompletion: '21-11-2026',
  //     createdBy: 'Ali Raza',
  //     createdTime: '16-11-2026 11:45',
  //     fromStore: 'Al Barsha Store',
  //     initiatedOn: '16-11-2026',
  //     transferredBy: 'Ali Raza',
  //     toStore: 'GH Warehouse'
  //   },
  //   {
  //     id: '1144',
  //     subject: 'AC gas cylinders transfer',
  //     expectedCompletion: '20-11-2026',
  //     createdBy: 'Jainul Aabuddin',
  //     createdTime: '15-11-2026 08:20',
  //     fromStore: 'GH Warehouse',
  //     initiatedOn: '15-11-2026',
  //     transferredBy: 'Jainul Aabuddin',
  //     toStore: 'Al Barsha Store'
  //   }
  // ];
  ngOnInit(): void { 
    this.loadStockTransfers();
    this.loadLookup(2,61,'','');
  }
  private loadLookup(typeid:number,filterid:number,filterText:string,filterText1:string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: typeid,
        filterId: filterid,
        filterText: filterText,
        filterText1: filterText1
      })
      .subscribe({
        next: (res: any) => { 
          if ((res?.statusCode == 200 || res?.statusCode === '200') && res?.objResult?.table) {
            const table = res?.objResult?.table || [];
            this.statusOptions = table;
            this.statusOptions = [
              { id: 0, name: 'All requests' },
              ...table
            ];
          }
        },
        error: () => {}
      });
  }
  filterStatus(){
    if(this.statusFilter!=0)
      this.loadStockTransfers();
  }
  loadStockTransfers(): void {
    var filterList=[];
     
    if (this.statusFilter && this.statusFilter!=0) {
      filterList.push({'key':'P.status','value': this.statusFilter});
    }
    this.loading = true;
    this.commonTabsService
      .getCommonGrid({
        userid: this.user?.userId || 1,
        company_id: this.user?.companyId || 1,
        clientId: this.user?.clientId || '74BB6922',
        source: 'web',
        languageid: 1,
        page_no: this.pageIndex,
        seqno: 0,
        search_keyword: this.searchQuery.trim(),
        pagecount: this.pageSize,
        filter_by: this.statusFilter !== 0 ? 'status' : '',
        filter_list: JSON.stringify(filterList),
        featureid: 'INVENTORY_STOCK_TRANSFERS'
      })
      .subscribe({
        next: (res: any) => { 
        if (res && (res.statusCode === "200" || res.statusCode == 200) && res.objResult) { 
          this.rows =  res.objResult.inventory_stock_transfers
          if (res.objResult.rows_info && res.objResult.rows_info[0]) {
            this.totalRecordsCount =this.demoTotalRecords= res.objResult.rows_info[0].totalrecords;
            this.totalPagesCount =this.demoTotalPages= res.objResult.rows_info[0].noofpages;
          } else {
            this.totalRecordsCount =this.demoTotalRecords= this.rows.length;
            this.totalPagesCount =this.demoTotalPages= Math.max(1, Math.ceil(this.totalRecordsCount / this.pageSize));
          }
        } else {
          this.rows = [];
          this.totalRecordsCount = 0;
          this.totalPagesCount = 0;
        }
        },
        error: () => {
          this.loading = false;
          this.rows = [];
          this.totalRecords = 0;
        }
      });
  }

  statusClass(priority?: string): string {
    const value = (priority || '').toLowerCase();
    if (value === 'draft') {
      return 'ov-status--soft';
    }
    if (value === 'submitted') {
      return 'ov-status--warning';
    }
    if (value === 'completed') {
      return 'ov-status--success';
    }
    if (value === 'in-transit') {
      return 'ov-status--success';
    }
    return 'ov-status--soft';
  }
  get filteredRows():any {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row:any) =>
        row.id.includes(q) ||
        row.request_subject.toLowerCase().includes(q) ||
        row.transfer_from.toLowerCase().includes(q) ||
        row.transfer_to.toLowerCase().includes(q) ||
        row.created_by.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.filteredRows.length);
  }

  createTransfer(): void {
    void this.router.navigate(['/facility/inventory/stock-transfer/create']);
  }
}
