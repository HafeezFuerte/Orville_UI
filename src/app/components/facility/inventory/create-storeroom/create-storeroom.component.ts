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

interface PropertyOption {
  code: string;
  name: string;
  area: string;
  managed_by: string;
}

interface UserOption {
  code: string;
  name: string;
}

interface ServingSiteItem {
  property_code: string;
  name: string;
  area: string;
  managed_by: string;
}

@Component({
  selector: 'app-create-storeroom',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './create-storeroom.component.html',
  styleUrl: './create-storeroom.component.scss'
})
export class CreateStoreroomComponent implements OnInit {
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
  saving = false;

  locatedSite: string | null = null;
  locatedSiteOptions: PropertyOption[] = [];

  storekeeper: string | null = null;
  storekeeperOptions: UserOption[] = [];

  servingSiteOptions: PropertyOption[] = [];
  servingSites: ServingSiteItem[] = [];
  servingSitePick: string | null = null;

  approvalNeeded = false;
  gatePassNeeded = false;

  ngOnInit(): void {
    this.loadProperties();
    this.loadStoreKeepers();
    this.route.queryParams.subscribe((params) => {
      const code = params['code'] || params['editCode'] || '';
      if (code) {
        this.editCode = String(code);
        this.loadDetail(this.editCode);
      }
    });
  }

  private loadProperties(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 11,
        filterId: 0,
        filterText: '',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table)) {
            const opts: PropertyOption[] = table
              .map((p: any) => ({
                code: String(p.code || p.property_code || p.id || '').trim(),
                name: String(p.name || p.property_name || p.code || '').trim(),
                area: String(p.community || p.area || p.address1 || '').trim(),
                managed_by: String(p.managed_by || p.manager_name || '').trim()
              }))
              .filter((p) => !!p.code);
            this.locatedSiteOptions = opts;
            this.servingSiteOptions = opts;
          }
        },
        error: () => {}
      });
  }

  private loadStoreKeepers(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 19,
        filterId: 0,
        filterText: 'S',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table)) {
            this.storekeeperOptions = table
              .map((u: any) => ({
                code: String(u.code || u.user_code || u.id || '').trim(),
                name: String(u.name || u.full_name || u.user_name || u.code || '').trim()
              }))
              .filter((u) => !!u.code);
          }
        },
        error: () => {}
      });
  }

  private loadDetail(code: string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 121,
        filterId: 0,
        filterText: code,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const row = res?.objResult?.table?.[0] || res?.objResult?.store_room?.[0] || null;
          if (!row) return;
          this.editCode = String(row.code || code);
          this.name = row.store_name || row.name || '';
          this.description = row.description || row.desc || '';
          this.locatedSite = row.property_code || row.located_site || null;
          this.storekeeper = row.storekeeper_code || row.store_keeper_code || null;
          this.approvalNeeded = Boolean(row.is_approval_needed ?? row.approval_needed);
          this.gatePassNeeded = Boolean(row.is_gatepass_needed ?? row.is_gate_pass_needed ?? row.gate_pass_needed);

          const rawSites = row.serving_Sites ?? row.serving_sites;
          if (Array.isArray(rawSites)) {
            this.servingSites = rawSites.map((s: any) => ({
              property_code: String(s.property_code || s.code || s),
              name: String(s.property_name || s.name || s.property_code || s),
              area: String(s.area || ''),
              managed_by: String(s.managed_by || '')
            }));
          } else if (typeof rawSites === 'string' && rawSites.trim()) {
            try {
              const parsed = JSON.parse(rawSites);
              if (Array.isArray(parsed)) {
                this.servingSites = parsed.map((s: any) => ({
                  property_code: String(s.property_code || s.code || ''),
                  name: String(s.property_name || s.name || s.property_code || ''),
                  area: String(s.area || ''),
                  managed_by: String(s.managed_by || '')
                }));
              }
            } catch {
              this.servingSites = rawSites
                .split(',')
                .map((s: string) => s.trim())
                .filter(Boolean)
                .map((s: string) => ({ property_code: s, name: s, area: '', managed_by: '' }));
            }
          }
        },
        error: () => {}
      });
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/storerooms']);
  }

  save(): void {
    if (!this.name.trim()) {
      this.toastr.error(this.translate.instant('web.inventory.storerooms.msgNameRequired'));
      return;
    }
    if (!this.locatedSite) {
      this.toastr.error(this.translate.instant('web.inventory.storerooms.msgSiteRequired'));
      return;
    }
    if (this.saving) return;

    if (this.servingSitePick) {
      this.addServingSite();
    }

    const user = this.commonService.getCurrentUser();
    const payload = {
      userid: user?.userId || 1,
      company_id: user?.companyId || 1,
      clientId: user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.editCode || '',
      property_code: this.locatedSite || '',
      storekeeper_code: this.storekeeper || '',
      store_name: this.name.trim(),
      description: this.description.trim(),
      is_approval_needed: this.approvalNeeded,
      is_gatepass_needed: this.gatePassNeeded,
      serving_Sites: this.servingSites.map((s) => ({
        property_code: s.property_code,
        area: s.area || '',
        managed_by: s.managed_by || ''
      }))
    };

    this.saving = true;
    this.facilityService.saveInventoryStoreRoom(payload).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.translate.instant(
              this.editCode ? 'web.inventory.storerooms.msgUpdated' : 'web.inventory.storerooms.msgCreated'
            )
          );
          void this.router.navigate(['/facility/inventory/storerooms']);
        } else {
          this.toastr.error(res?.message || this.translate.instant('web.inventory.storerooms.msgSaveFailed'));
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }

  removeServingSite(site: ServingSiteItem): void {
    this.servingSites = this.servingSites.filter((s) => s.property_code !== site.property_code);
  }

  addServingSite(): void {
    const code = this.servingSitePick?.trim();
    if (!code || this.servingSites.some((s) => s.property_code === code)) {
      return;
    }
    const matched = this.servingSiteOptions.find((p) => p.code === code);
    this.servingSites = [
      ...this.servingSites,
      {
        property_code: code,
        name: matched?.name || code,
        area: matched?.area || '',
        managed_by: matched?.managed_by || ''
      }
    ];
    this.servingSitePick = null;
  }
}
