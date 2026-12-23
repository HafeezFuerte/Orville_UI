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
  selector: 'app-create-service',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './create-service.component.html',
  styleUrl: './create-service.component.scss'
})
export class CreateServiceComponent implements OnInit {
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
  durationHr = '';
  paymentType: string | null = null;
  buyingPrice = '';
  sellingPrice = '';
  saving = false;

  paymentTypeOptions = ['Fixed', 'Hourly', 'Variable'];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const code = params['code'] || params['editCode'] || '';
      if (code) {
        this.editCode = String(code);
        this.loadDetail(this.editCode);
      }
    });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 125,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const obj = res?.objResult;
          const row =
            obj?.table?.[0] ||
            obj?.service?.[0] ||
            obj?.services?.[0] ||
            (obj && typeof obj === 'object'
              ? (Object.values(obj).find((v: any) => Array.isArray(v) && v.length > 0) as any[] | undefined)?.[0]
              : null) ||
            null;
          if (!row) return;
          this.editCode = String(row.code || code);
          this.name = row.service_name || row.name || '';
          this.description = row.description || row.service_description || '';
          this.durationHr =
            row.duration_per_hour != null
              ? String(row.duration_per_hour)
              : row.duration_in_hour != null
                ? String(row.duration_in_hour)
                : row.duration != null
                  ? String(row.duration)
                  : row.duration_hr != null
                    ? String(row.duration_hr)
                    : '';
          this.paymentType = row.payment_type_name || row.payment_type || null;
          this.buyingPrice = row.buying_price != null ? String(row.buying_price) : '';
          this.sellingPrice = row.selling_price != null ? String(row.selling_price) : '';
        },
        error: () => {}
      });
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/services']);
  }

  save(): void {
    if (!this.name.trim()) {
      this.toastr.error(this.translate.instant('web.inventory.services.msgNameRequired'));
      return;
    }
    const durationNum = Number(this.durationHr);
    if (!durationNum || durationNum <= 0) {
      this.toastr.error(this.translate.instant('web.inventory.services.msgDurationRequired'));
      return;
    }
    if (this.saving) return;

    const user = this.commonService.getCurrentUser();
    const payload = {
      userid: user?.userId || 1,
      company_id: user?.companyId || 1,
      clientId: user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.editCode || '',
      service_name: this.name.trim(),
      service_description: this.description.trim() || this.name.trim(),
      payment_type: this.paymentType || '',
      duration_in_hour: durationNum,
      buying_price: Number(this.buyingPrice) || 0,
      selling_price: Number(this.sellingPrice) || 0
    };

    this.saving = true;
    this.facilityService.saveInventoryService(payload).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.translate.instant(
              this.editCode ? 'web.inventory.services.msgUpdated' : 'web.inventory.services.msgCreated'
            )
          );
          void this.router.navigate(['/facility/inventory/services']);
        } else {
          this.toastr.error(res?.message || this.translate.instant('web.inventory.services.msgSaveFailed'));
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }
}
