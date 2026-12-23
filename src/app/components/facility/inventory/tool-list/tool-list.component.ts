import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface ToolRow {
  id: string;
  code: string;
  toolName: string;
  storeroom: string;
  quantity: string;
  currentBalance: string;
  lastPurchased: string;
  lastPrice: string;
}

@Component({
  selector: 'app-tool-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './tool-list.component.html',
  styleUrl: './tool-list.component.scss'
})
export class ToolListComponent implements OnInit {
  private router = inject(Router);
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  searchQuery = '';
  pageSize = 10;
  pageIndex = 0;
  totalRecords = 0;
  loading = false;
  storeroomFilter = 'All Storerooms';
  storeroomOptions: string[] = ['All Storerooms'];
  rows: ToolRow[] = [];

  ngOnInit(): void {
    this.loadStoreroomOptions();
    this.loadTools();
  }

  private loadStoreroomOptions(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 70,
        filterId: 11,
        filterText: '',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table)) {
            const names = table
              .map((s: any) => String(s.name || s.store_name || s.code || '').trim())
              .filter(Boolean);
            this.storeroomOptions = ['All Storerooms', ...Array.from(new Set(names))];
          }
        },
        error: () => {}
      });
  }

  loadTools(): void {
    const user = this.commonService.getCurrentUser();
    this.loading = true;
    this.commonTabsService
      .getCommonGrid({
        userid: user?.userId || 1,
        company_id: user?.companyId || 1,
        clientId: user?.clientId || '74BB6922',
        source: 'web',
        languageid: 1,
        page_no: this.pageIndex,
        seqno: 0,
        search_keyword: this.searchQuery.trim(),
        pagecount: this.pageSize,
        filter_by: '',
        filter_list: '[]',
        featureid: 'INVENTORY_TOOLS'
      })
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          const list = this.extractList(res);
          this.rows = list.map((r: any) => this.mapRow(r));
          const rowsInfo = res?.objResult?.rows_info?.[0];
          this.totalRecords =
            Number(rowsInfo?.totalrecords ?? rowsInfo?.total_records ?? rowsInfo?.total ?? list.length) || list.length;
        },
        error: () => {
          this.loading = false;
          this.rows = [];
          this.totalRecords = 0;
        }
      });
  }

  private extractList(res: any): any[] {
    const obj = res?.objResult;
    if (!obj || typeof obj !== 'object') return [];
    if (Array.isArray(obj.inventory_tools)) return obj.inventory_tools;
    if (Array.isArray(obj.tools)) return obj.tools;
    if (Array.isArray(obj.table)) return obj.table;
    const first = Object.entries(obj)
      .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
      .map(([, v]) => v as any[])[0];
    return first || [];
  }

  private mapRow(r: any): ToolRow {
    const code = String(r.code ?? r.tool_code ?? r.id ?? '');
    const price = r.last_price ?? r.rate_per_hour ?? r.selling_price ?? r.price;
    return {
      id: code || String(r.id ?? ''),
      code,
      toolName: r.tool_name || r.name || 'N/A',
      storeroom: r.store_name || r.storeroom_name || r.storeroom || r.store_room_code || 'N/A',
      quantity: r.min_qty != null ? String(r.min_qty) : r.quantity != null ? String(r.quantity) : '0.00',
      currentBalance: r.current_balance != null ? String(r.current_balance) : r.current_qty != null ? String(r.current_qty) : '0.00',
      lastPurchased: r.last_purchased || r.last_purchased_date || 'N/A',
      lastPrice: price !== null && price !== undefined && price !== '' ? `AED ${Number(price).toFixed(2)}` : 'N/A'
    };
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadTools();
  }

  onPageSizeChange(): void {
    this.pageIndex = 0;
    this.loadTools();
  }

  prevPage(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadTools();
    }
  }

  nextPage(): void {
    if (this.pageIndex + 1 < this.totalPages) {
      this.pageIndex++;
      this.loadTools();
    }
  }

  get filteredRows(): ToolRow[] {
    if (this.storeroomFilter === 'All Storerooms') {
      return this.rows;
    }
    return this.rows.filter((r) => r.storeroom.toLowerCase() === this.storeroomFilter.toLowerCase());
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalRecords / this.pageSize));
  }

  get startRecord(): number {
    if (this.totalRecords === 0) return 0;
    return this.pageIndex * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(this.totalRecords, (this.pageIndex + 1) * this.pageSize);
  }

  createTool(): void {
    void this.router.navigate(['/facility/inventory/tools/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/tools', id]);
  }

  editTool(row: ToolRow, event: Event): void {
    event.stopPropagation();
    void this.router.navigate(['/facility/inventory/tools/create'], {
      queryParams: { code: row.code || row.id }
    });
  }

  deleteTool(row: ToolRow, event: Event): void {
    event.stopPropagation();
    void Swal.fire({
      title: this.translate.instant('web.inventory.tools.msgDeleteTitle'),
      text: `${this.translate.instant('web.inventory.storerooms.msgDeleteText')} "${row.toolName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('web.inventory.common.lblDelete'),
      cancelButtonText: this.translate.instant('web.inventory.common.lblCancel')
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.commonTabsService
        .getMasterByType({
          typeId: 71,
          filterId: 27,
          filterText: row.code || row.id,
          filterText1: ''
        })
        .subscribe({
          next: (res: any) => {
            if (res?.statusCode == 200 || res?.statusCode === '200') {
              this.toastr.success(this.translate.instant('web.inventory.tools.msgDeleted'));
              this.loadTools();
            } else {
              this.toastr.error(
                res?.message || this.translate.instant('web.inventory.tools.msgDeleteFailed')
              );
            }
          },
          error: () => {}
        });
    });
  }
}
