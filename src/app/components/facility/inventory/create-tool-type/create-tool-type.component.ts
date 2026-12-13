import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

@Component({
  selector: 'app-create-tool-type',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-tool-type.component.html',
  styleUrl: './create-tool-type.component.scss'
})
export class CreateToolTypeComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);

  editCode = '';
  name = '';
  description = '';
  toolCode = '';
  toolImage = '';
  selectedFile: File | null = null;
  selectedFilePreview: string | null = null;
  categoryId: number | null = null;
  sellingPricePerHour = '';
  minimumQuantity = '';
  saving = false;

  categoryOptions: { id: number; name: string }[] = [];

  isRotating = false;
  approvalNeeded = false;

  ngOnInit(): void {
    this.loadCategories();
    this.route.queryParams.subscribe((params) => {
      const code = params['code'] || params['editCode'] || '';
      if (code) {
        this.editCode = String(code);
        this.loadDetail(this.editCode);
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

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 123,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const row =
            obj?.table?.[0] ||
            obj?.tool_type?.[0] ||
            obj?.tool_types?.[0] ||
            obj?.inventory_tool_types?.[0] ||
            (obj && typeof obj === 'object'
              ? (Object.values(obj).find((v: any) => Array.isArray(v) && v.length > 0) as any[] | undefined)?.[0]
              : null) ||
            null;
          if (!row) return;
          this.editCode = String(row.code || code);
          this.name = row.tool_name || row.name || '';
          this.description = row.tool_description || row.description || '';
          this.toolCode = row.tool_code || '';
          this.toolImage = row.tool_image || '';
          this.categoryId = row.category_id ? Number(row.category_id) : null;
          this.sellingPricePerHour =
            row.selling_price_per_hour != null
              ? String(row.selling_price_per_hour)
              : row.selling_price != null
                ? String(row.selling_price)
                : '';
          this.minimumQuantity = row.min_qty != null ? String(row.min_qty) : '';
          this.isRotating = Boolean(row.is_rotating);
          this.approvalNeeded = Boolean(row.is_approval_needed);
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
    void this.router.navigate(['/facility/inventory/tool-types']);
  }

  save(): void {
    if (!this.name.trim()) {
      this.toastr.error('Tool Name is required', 'Validation');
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
      tool_name: this.name.trim(),
      tool_description: this.description.trim(),
      tool_code: this.toolCode.trim(),
      tool_image: this.toolImage || '',
      is_approval_needed: this.approvalNeeded,
      is_rotating: this.isRotating,
      selling_price_per_hour: Number(this.sellingPricePerHour) || 0,
      min_qty: Number(this.minimumQuantity) || 0,
      category_id: Number(this.categoryId) || 0
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(reqObject));
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.saving = true;
    this.commonTabsService.saveInventoryToolType(formData).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.editCode ? 'Tool type updated successfully' : 'Tool type created successfully',
            'Success'
          );
          void this.router.navigate(['/facility/inventory/tool-types']);
        } else {
          this.toastr.error(res?.message || 'Failed to save tool type', 'Error');
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }
}
