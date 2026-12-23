import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { FacilityService } from '../../facility.service';
import { CommonService } from '../../../../services/common.service';

@Component({
  selector: 'app-create-item-type',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './create-item-type.component.html',
  styleUrl: './create-item-type.component.scss'
})
export class CreateItemTypeComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private facilityService = inject(FacilityService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  editCode = '';
  name = '';
  description = '';
  itemCode = '';
  itemImage = '';
  selectedFile: File | null = null;
  selectedFilePreview: string | null = null;
  uom: string | null = null;
  categoryId: number | null = null;
  sellingPrice = '';
  minimumQuantity = '';
  costType: string | null = null;
  saving = false;

  uomOptions = ['pcs', 'm', 'kg', 'L', 'box', 'BO'];
  categoryOptions: { id: number; name: string }[] = [];
  costTypeOptions = ['FIFO', 'LIFO', 'Average'];

  isRotating = false;
  approvalNeeded = false;
  isLotType = false;

  ngOnInit(): void {
    this.loadCategories();
    this.route.queryParams.subscribe((params) => {
      const code = params['code'] || params['editCode'] || '';
      if (code) {
        this.editCode = String(code);
        this.loadItemTypeDetail(this.editCode);
      }
    });
  }

  private loadCategories(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 2,
        filterId: 31,
        filterText: '',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table)) {
            this.categoryOptions = table.map((c: any) => ({
              id: Number(c.id),
              name: c.name || c.lookup_name || c.category_name || String(c.id)
            }));
          }
        },
        error: () => {}
      });
  }

  private loadItemTypeDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 122,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const row = res?.objResult?.table?.[0] || res?.objResult?.item_type?.[0] || null;
          if (!row) return;
          this.editCode = String(row.code || code);
          this.name = row.item_name || row.name || '';
          this.description = row.item_description || row.description || '';
          this.itemCode = row.item_code || '';
          this.itemImage = row.item_image || '';
          this.uom = row.uom || null;
          this.costType = row.cost_type || null;
          this.categoryId = row.category_id ? Number(row.category_id) : null;
          this.sellingPrice = row.selling_price != null ? String(row.selling_price) : '';
          this.minimumQuantity = row.min_qty != null ? String(row.min_qty) : '';
          this.isRotating = Boolean(row.is_rotating);
          this.approvalNeeded = Boolean(row.is_approval_needed);
          this.isLotType = Boolean(row.is_lot_type);
        },
        error: () => {}
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0] || null;
    this.selectedFile = file;
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        this.selectedFilePreview = typeof reader.result === 'string' ? reader.result : null;
      };
      reader.readAsDataURL(file);
    } else {
      this.selectedFilePreview = null;
    }
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/item-types']);
  }

  save(): void {
    if (!this.name.trim()) {
      this.toastr.error(this.translate.instant('web.inventory.itemTypes.msgNameRequired'));
      return;
    }
    if (this.saving) return;

    const user = this.commonService.getCurrentUser();
    const reqObject = {
      userid: user?.userId || 1,
      company_id: user?.companyId || 1,
      clientId: user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.editCode || '',
      item_name: this.name.trim(),
      item_description: this.description.trim(),
      item_code: this.itemCode.trim(),
      item_image: this.itemImage || '',
      uom: this.uom || '',
      cost_type: this.costType || '',
      is_approval_needed: this.approvalNeeded,
      is_rotating: this.isRotating,
      is_lot_type: this.isLotType,
      selling_price: Number(this.sellingPrice) || 0,
      min_qty: Number(this.minimumQuantity) || 0,
      category_id: Number(this.categoryId) || 0
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(reqObject));
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.saving = true;
    this.facilityService.saveInventoryItemType(formData).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.translate.instant(
              this.editCode ? 'web.inventory.itemTypes.msgUpdated' : 'web.inventory.itemTypes.msgCreated'
            )
          );
          void this.router.navigate(['/facility/inventory/item-types']);
        } else {
          this.toastr.error(res?.message || this.translate.instant('web.inventory.itemTypes.msgSaveFailed'));
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }
}
