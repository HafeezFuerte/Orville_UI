import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface ServiceRow {
  id: string;
  code: string;
  name: string;
  description: string;
  durationHr: string;
  paymentType: string;
  status: string;
}

@Component({
  selector: 'app-service-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './service-list.component.html',
  styleUrl: './service-list.component.scss'
})
export class ServiceListComponent implements OnInit {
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
  rows: ServiceRow[] = [];

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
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
        featureid: 'INVENTORY_SERVICES'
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
    if (Array.isArray(obj.inventory_services)) return obj.inventory_services;
    if (Array.isArray(obj.services)) return obj.services;
    if (Array.isArray(obj.table)) return obj.table;
    const first = Object.entries(obj)
      .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
      .map(([, v]) => v as any[])[0];
    return first || [];
  }

  private mapRow(r: any): ServiceRow {
    const code = String(r.code ?? r.service_code ?? r.id ?? '');
    return {
      id: code || String(r.id ?? ''),
      code,
      name: r.service_name || r.name || 'N/A',
      description: r.description || r.service_description || 'N/A',
      durationHr:
        String(
          r.duration_per_hour ??
            r.duration_in_hour ??
            r.duration_in_hours ??
            r.duration_hours ??
            r.duration_hrs ??
            r.duration ??
            r.duration_hr ??
            r.hours ??
            0
        ),
      paymentType: r.payment_type_name || r.payment_type || 'Fixed',
      status: r.status_name || r.status || (r.is_active === false ? 'Inactive' : r.is_active === true ? 'Active' : 'N/A')
    };
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadServices();
  }

  onPageSizeChange(): void {
    this.pageIndex = 0;
    this.loadServices();
  }

  prevPage(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadServices();
    }
  }

  nextPage(): void {
    if (this.pageIndex + 1 < this.totalPages) {
      this.pageIndex++;
      this.loadServices();
    }
  }

  get filteredRows(): ServiceRow[] {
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

  createService(): void {
    void this.router.navigate(['/facility/inventory/services/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/services', id]);
  }

  editService(row: ServiceRow, event: Event): void {
    event.stopPropagation();
    void this.router.navigate(['/facility/inventory/services/create'], {
      queryParams: { code: row.code || row.id }
    });
  }

  deleteService(row: ServiceRow, event: Event): void {
    event.stopPropagation();
    void Swal.fire({
      title: this.translate.instant('web.inventory.services.msgDeleteTitle'),
      text: `${this.translate.instant('web.inventory.storerooms.msgDeleteText')} "${row.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('web.inventory.common.lblDelete'),
      cancelButtonText: this.translate.instant('web.inventory.common.lblCancel')
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.commonTabsService
        .getMasterByType({
          typeId: 71,
          filterId: 28,
          filterText: row.code || row.id,
          filterText1: ''
        })
        .subscribe({
          next: (res: any) => {
            if (res?.statusCode == 200 || res?.statusCode === '200') {
              this.toastr.success(this.translate.instant('web.inventory.services.msgDeleted'));
              this.loadServices();
            } else {
              this.toastr.error(
                res?.message || this.translate.instant('web.inventory.services.msgDeleteFailed')
              );
            }
          },
          error: () => {}
        });
    });
  }
}
