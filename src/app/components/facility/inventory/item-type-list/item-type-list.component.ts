import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface ItemTypeRow {
  id: string;
  code: string;
  itemName: string;
  itemCode: string;
  uom: string;
  sellingPrice: string;
  minimumQty: string;
  category: string;
}

@Component({
  selector: 'app-item-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './item-type-list.component.html',
  styleUrl: './item-type-list.component.scss'
})
export class ItemTypeListComponent implements OnInit {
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
  rows: ItemTypeRow[] = [];

  ngOnInit(): void {
    this.loadItemTypes();
  }

  loadItemTypes(): void {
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
        featureid: 'INVENTORY_ITEM_TYPES'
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
    if (Array.isArray(obj.inventory_item_types)) return obj.inventory_item_types;
    if (Array.isArray(obj.item_types)) return obj.item_types;
    if (Array.isArray(obj.table)) return obj.table;
    const first = Object.entries(obj)
      .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
      .map(([, v]) => v as any[])[0];
    return first || [];
  }

  private mapRow(r: any): ItemTypeRow {
    const code = String(r.code ?? r.item_code ?? r.id ?? '');
    const price = r.selling_price ?? r.price;
    return {
      id: code || String(r.id ?? ''),
      code,
      itemName: r.item_name || r.name || 'N/A',
      itemCode: r.item_code || 'N/A',
      uom: r.uom || r.UOM || r.uoM || r.uom_name || r.unit_of_measure || r.unit_measure || 'N/A',
      sellingPrice: price !== null && price !== undefined && price !== '' ? `AED ${Number(price).toFixed(2)}` : 'N/A',
      minimumQty: r.min_qty !== null && r.min_qty !== undefined && r.min_qty !== '' ? String(r.min_qty) : 'N/A',
      category: r.category_name || r.category || 'N/A'
    };
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadItemTypes();
  }

  onPageSizeChange(): void {
    this.pageIndex = 0;
    this.loadItemTypes();
  }

  prevPage(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadItemTypes();
    }
  }

  nextPage(): void {
    if (this.pageIndex + 1 < this.totalPages) {
      this.pageIndex++;
      this.loadItemTypes();
    }
  }

  get filteredRows(): ItemTypeRow[] {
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

  createItemType(): void {
    void this.router.navigate(['/facility/inventory/item-types/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/item-types', id]);
  }

  editItemType(row: ItemTypeRow, event: Event): void {
    event.stopPropagation();
    void this.router.navigate(['/facility/inventory/item-types/create'], {
      queryParams: { code: row.code || row.id }
    });
  }

  deleteItemType(row: ItemTypeRow, event: Event): void {
    event.stopPropagation();
    void Swal.fire({
      title: this.translate.instant('web.inventory.itemTypes.msgDeleteTitle'),
      text: `${this.translate.instant('web.inventory.storerooms.msgDeleteText')} "${row.itemName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('web.inventory.common.lblDelete'),
      cancelButtonText: this.translate.instant('web.inventory.common.lblCancel')
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.commonTabsService
        .getMasterByType({
          typeId: 71,
          filterId: 25,
          filterText: row.code || row.id,
          filterText1: ''
        })
        .subscribe({
          next: (res: any) => {
            if (res?.statusCode == 200 || res?.statusCode === '200') {
              this.toastr.success(this.translate.instant('web.inventory.itemTypes.msgDeleted'));
              this.loadItemTypes();
            } else {
              this.toastr.error(
                res?.message || this.translate.instant('web.inventory.itemTypes.msgDeleteFailed')
              );
            }
          },
          error: () => {}
        });
    });
  }
}
