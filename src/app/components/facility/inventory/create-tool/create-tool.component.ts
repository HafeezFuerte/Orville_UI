import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';

interface CodeNameOption {
  code: string;
  name: string;
}

@Component({
  selector: 'app-create-tool',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-tool.component.html',
  styleUrl: './create-tool.component.scss'
})
export class CreateToolComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);

  editCode = '';
  name = '';
  description = '';
  toolImage = '';
  selectedFile: File | null = null;
  selectedFilePreview: string | null = null;
  toolType: string | null = null;
  storeroom: string | null = null;
  ratePerHour = '';
  minimumQuantity = '';
  costType: string | null = null;
  saving = false;

  toolTypeOptions: CodeNameOption[] = [];
  storeroomOptions: CodeNameOption[] = [];
  costTypeOptions = ['FIFO', 'LIFO', 'Average'];

  individuallyTracked = false;

  ngOnInit(): void {
    this.loadStorerooms();
    this.loadToolTypes();
    this.route.queryParams.subscribe((params) => {
      const code = params['code'] || params['editCode'] || '';
      if (code) {
        this.editCode = String(code);
        this.loadDetail(this.editCode);
      }
    });
  }

  private loadStorerooms(): void {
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
            this.storeroomOptions = table
              .map((s: any) => ({
                code: String(s.code || s.store_code || s.id || '').trim(),
                name: String(s.name || s.store_name || s.code || '').trim()
              }))
              .filter((s) => !!s.code);
          }
        },
        error: () => {}
      });
  }

  private loadToolTypes(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 70,
        filterId: 12,
        filterText: '',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table) && table.length > 0) {
            this.toolTypeOptions = table
              .map((t: any) => ({
                code: String(t.code || t.tool_type_code || t.id || '').trim(),
                name: String(t.name || t.tool_name || t.code || '').trim()
              }))
              .filter((t) => !!t.code);
            return;
          }
          this.loadToolTypesFromGrid();
        },
        error: () => {
          this.loadToolTypesFromGrid();
        }
      });
  }

  private loadToolTypesFromGrid(): void {
    const user = this.commonService.getCurrentUser();
    this.commonTabsService
      .getCommonGrid({
        userid: user?.userId || 1,
        company_id: user?.companyId || 1,
        clientId: user?.clientId || '74BB6922',
        source: 'web',
        languageid: 1,
        page_no: 0,
        seqno: 0,
        search_keyword: '',
        pagecount: 200,
        filter_by: '',
        filter_list: '[]',
        featureid: 'INVENTORY_TOOL_TYPES'
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const list =
            obj?.inventory_tool_types ||
            obj?.tool_types ||
            obj?.table ||
            (obj && typeof obj === 'object'
              ? (Object.entries(obj).find(([k, v]) => k !== 'rows_info' && Array.isArray(v))?.[1] as any[])
              : []) ||
            [];
          this.toolTypeOptions = list
            .map((t: any) => ({
              code: String(t.code || t.id || '').trim(),
              name: String(t.tool_name || t.name || t.code || '').trim()
            }))
            .filter((t: CodeNameOption) => !!t.code);
        },
        error: () => {}
      });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 124,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const row =
            obj?.table?.[0] ||
            obj?.tool?.[0] ||
            obj?.tools?.[0] ||
            (obj && typeof obj === 'object'
              ? (Object.values(obj).find((v: any) => Array.isArray(v) && v.length > 0) as any[] | undefined)?.[0]
              : null) ||
            null;
          if (!row) return;
          this.editCode = String(row.code || code);
          this.name = row.tool_name || row.name || '';
          this.description = row.tool_description || row.description || '';
          this.toolImage = row.tool_image || '';
          this.toolType = row.tool_type ? String(row.tool_type) : null;
          this.storeroom = row.store_room_code ? String(row.store_room_code) : null;
          this.ratePerHour = row.rate_per_hour != null ? String(row.rate_per_hour) : '';
          this.minimumQuantity = row.min_qty != null ? String(row.min_qty) : '';
          this.costType = row.cost_type || null;
          this.individuallyTracked = Boolean(row.is_individually_tracked);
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
    void this.router.navigate(['/facility/inventory/tools']);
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
      tool_type: this.toolType || '',
      tool_image: this.toolImage || '',
      is_individually_tracked: this.individuallyTracked,
      rate_per_hour: Number(this.ratePerHour) || 0,
      cost_type: this.costType || '',
      min_qty: Math.round(Number(this.minimumQuantity) || 0),
      store_room_code: this.storeroom || ''
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(reqObject));
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.saving = true;
    this.commonTabsService.saveInventoryTool(formData).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.editCode ? 'Tool updated successfully' : 'Tool created successfully',
            'Success'
          );
          void this.router.navigate(['/facility/inventory/tools']);
        } else {
          this.toastr.error(res?.message || 'Failed to save tool', 'Error');
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }
}
