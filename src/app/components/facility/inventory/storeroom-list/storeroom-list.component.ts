import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface StoreroomRow {
  id: string;
  code: string;
  storeName: string;
  description: string;
  location: string;
  storekeeper: string;
  approval: boolean;
  gatePass: boolean;
}

@Component({
  selector: 'app-storeroom-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './storeroom-list.component.html',
  styleUrl: './storeroom-list.component.scss'
})
export class StoreroomListComponent implements OnInit {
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
  rows: StoreroomRow[] = [];

  ngOnInit(): void {
    this.loadStorerooms();
  }

  loadStorerooms(): void {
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
        featureid: 'INVENTORY_STORE_ROOMS'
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
    if (Array.isArray(obj.inventory_store_rooms)) return obj.inventory_store_rooms;
    if (Array.isArray(obj.store_rooms)) return obj.store_rooms;
    if (Array.isArray(obj.storerooms)) return obj.storerooms;
    if (Array.isArray(obj.table)) return obj.table;
    const first = Object.entries(obj)
      .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
      .map(([, v]) => v as any[])[0];
    return first || [];
  }

  private mapRow(r: any): StoreroomRow {
    const code = String(r.code ?? r.store_code ?? r.id ?? '');
    return {
      id: code || String(r.id ?? ''),
      code,
      storeName: r.store_name || r.name || 'N/A',
      description: r.description || r.desc || 'N/A',
      location:
        r.location ||
        r.property_name ||
        r.property ||
        r.site_name ||
        r.site ||
        r.located_site ||
        r.located_property ||
        r.property_code ||
        'N/A',
      storekeeper: r.storekeeper_name || r.store_keeper_name || r.storekeeper || 'N/A',
      approval: Boolean(r.is_approval_needed ?? r.approval_needed ?? r.approval),
      gatePass: Boolean(r.is_gatepass_needed ?? r.is_gate_pass_needed ?? r.gate_pass_needed ?? r.gate_pass)
    };
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadStorerooms();
  }

  onPageSizeChange(): void {
    this.pageIndex = 0;
    this.loadStorerooms();
  }

  get filteredRows(): StoreroomRow[] {
    return this.rows;
  }

  get displayPage(): number {
    return this.pageIndex + 1;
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

  chipClass(value: boolean): string {
    return value ? 'sr-chip--yes' : 'sr-chip--no';
  }

  chipLabel(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  createStoreroom(): void {
    void this.router.navigate(['/facility/inventory/storerooms/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/storerooms', id]);
  }

  editStoreroom(row: StoreroomRow, event: Event): void {
    event.stopPropagation();
    void this.router.navigate(['/facility/inventory/storerooms/create'], {
      queryParams: { code: row.code || row.id }
    });
  }

  deleteStoreroom(row: StoreroomRow, event: Event): void {
    event.stopPropagation();
    void Swal.fire({
      title: this.translate.instant('web.inventory.storerooms.msgDeleteTitle'),
      text: `${this.translate.instant('web.inventory.storerooms.msgDeleteText')} "${row.storeName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('web.inventory.common.lblDelete'),
      cancelButtonText: this.translate.instant('web.inventory.common.lblCancel')
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.commonTabsService
        .getMasterByType({
          typeId: 71,
          filterId: 24,
          filterText: row.code || row.id,
          filterText1: ''
        })
        .subscribe({
          next: (res: any) => {
            if (res?.statusCode == 200 || res?.statusCode === '200') {
              this.toastr.success(this.translate.instant('web.inventory.storerooms.msgDeleted'));
              this.loadStorerooms();
            } else {
              this.toastr.error(
                res?.message || this.translate.instant('web.inventory.storerooms.msgDeleteFailed')
              );
            }
          },
          error: () => {}
        });
    });
  }
}
