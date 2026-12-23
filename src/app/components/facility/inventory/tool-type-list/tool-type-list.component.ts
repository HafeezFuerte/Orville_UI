import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface ToolTypeRow {
  id: string;
  code: string;
  toolName: string;
  toolCode: string;
  sellingPrice: string;
  category: string;
  currentQty: string;
  lastIssued: string;
}

@Component({
  selector: 'app-tool-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './tool-type-list.component.html',
  styleUrl: './tool-type-list.component.scss'
})
export class ToolTypeListComponent implements OnInit {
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
  rows: ToolTypeRow[] = [];

  ngOnInit(): void {
    this.loadToolTypes();
  }

  loadToolTypes(): void {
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
        featureid: 'INVENTORY_TOOL_TYPES'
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
    if (Array.isArray(obj.inventory_tool_types)) return obj.inventory_tool_types;
    if (Array.isArray(obj.tool_types)) return obj.tool_types;
    if (Array.isArray(obj.table)) return obj.table;
    const first = Object.entries(obj)
      .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
      .map(([, v]) => v as any[])[0];
    return first || [];
  }

  private mapRow(r: any): ToolTypeRow {
    const code = String(r.code ?? r.tool_code ?? r.id ?? '');
    const price = r.selling_price_per_hour ?? r.selling_price ?? r.price;
    return {
      id: code || String(r.id ?? ''),
      code,
      toolName: r.tool_name || r.name || 'N/A',
      toolCode: r.tool_code || 'N/A',
      sellingPrice: price !== null && price !== undefined && price !== '' ? `AED ${Number(price).toFixed(2)}` : 'N/A',
      category: r.category_name || r.category || 'N/A',
      currentQty: r.current_qty != null && r.current_qty !== '' ? String(r.current_qty) : '0.00',
      lastIssued: r.last_issued || r.last_issued_date || r.lastIssued || 'N/A'
    };
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadToolTypes();
  }

  onPageSizeChange(): void {
    this.pageIndex = 0;
    this.loadToolTypes();
  }

  prevPage(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadToolTypes();
    }
  }

  nextPage(): void {
    if (this.pageIndex + 1 < this.totalPages) {
      this.pageIndex++;
      this.loadToolTypes();
    }
  }

  get filteredRows(): ToolTypeRow[] {
    return this.rows;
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

  createToolType(): void {
    void this.router.navigate(['/facility/inventory/tool-types/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/tool-types', id]);
  }

  editToolType(row: ToolTypeRow, event: Event): void {
    event.stopPropagation();
    void this.router.navigate(['/facility/inventory/tool-types/create'], {
      queryParams: { code: row.code || row.id }
    });
  }

  deleteToolType(row: ToolTypeRow, event: Event): void {
    event.stopPropagation();
    void Swal.fire({
      title: this.translate.instant('web.inventory.toolTypes.msgDeleteTitle'),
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
          filterId: 26,
          filterText: row.code || row.id,
          filterText1: ''
        })
        .subscribe({
          next: (res: any) => {
            if (res?.statusCode == 200 || res?.statusCode === '200') {
              this.toastr.success(this.translate.instant('web.inventory.toolTypes.msgDeleted'));
              this.loadToolTypes();
            } else {
              this.toastr.error(
                res?.message || this.translate.instant('web.inventory.toolTypes.msgDeleteFailed')
              );
            }
          },
          error: () => {}
        });
    });
  }
}
