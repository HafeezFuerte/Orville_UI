import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';

type DetailTab = 'summary' | 'vendors';
type NotesTab = 'notes' | 'documents';

interface VendorLine {
  vendor: string | null;
  price: string;
}

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.scss'
})
export class ServiceDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  activeTab: DetailTab = 'summary';
  notesTab: NotesTab = 'notes';
  showAddVendors = false;
  savingVendors = false;

  serviceId = '';
  name = '-';
  description = '-';
  durationHr = '0';
  status = '-';
  paymentType = '-';
  buyingPrice = '-';
  sellingPrice = '-';
  vendorCount = 0;
  created = '-';
  createdBy = '-';
  modified = '-';
  modifiedBy = '-';

  vendorOptions: string[] = [];
  vendorLines: VendorLine[] = [{ vendor: null, price: '' }];

  ngOnInit(): void {
    this.loadVendorOptions();
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.serviceId = id;
        this.loadDetail(id);
      }
    });
  }

  private loadVendorOptions(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 70,
        filterId: 5,
        filterText: '',
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          const table = res?.objResult?.table || [];
          if ((res?.statusCode == 200 || res?.statusCode === '200') && Array.isArray(table)) {
            this.vendorOptions = table
              .map((v: any) => String(v.name || v.company_name || v.contact_name || v.code || '').trim())
              .filter(Boolean);
          }
        },
        error: () => {}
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
          this.serviceId = String(row.code || code);
          this.name = row.service_name || row.name || '-';
          this.description = row.description || row.service_description || '-';
          this.durationHr =
            row.duration_per_hour != null
              ? String(row.duration_per_hour)
              : row.duration_in_hour != null
                ? String(row.duration_in_hour)
                : row.duration != null
                  ? String(row.duration)
                  : row.duration_hr != null
                    ? String(row.duration_hr)
                    : '0';
          this.status = row.status_name || row.status || (row.is_active === false ? 'Inactive' : row.is_active === true ? 'Active' : '-');
          this.paymentType = row.payment_type_name || row.payment_type || '-';
          this.buyingPrice =
            row.buying_price != null && row.buying_price !== '' ? `AED ${Number(row.buying_price).toFixed(2)}` : '-';
          this.sellingPrice =
            row.selling_price != null && row.selling_price !== '' ? `AED ${Number(row.selling_price).toFixed(2)}` : '-';
          this.created = row.created_date || '-';
          this.createdBy = row.createdby || row.created_by || '-';
          this.modified = row.updated_date || row.modified_date || '-';
          this.modifiedBy = row.modifiedby || row.modified_by || '-';

          const rawVendors = row.vendors ?? row.vendor_list ?? obj?.table1;
          let parsedVendors: VendorLine[] = [];
          if (Array.isArray(rawVendors)) {
            parsedVendors = rawVendors.map((v: any) => ({
              vendor: v.vendor || v.vendor_name || v.name || null,
              price: v.price != null ? String(v.price) : ''
            }));
          } else if (typeof rawVendors === 'string' && rawVendors.trim()) {
            try {
              const arr = JSON.parse(rawVendors);
              if (Array.isArray(arr)) {
                parsedVendors = arr.map((v: any) => ({
                  vendor: v.vendor || v.vendor_name || v.name || null,
                  price: v.price != null ? String(v.price) : ''
                }));
              }
            } catch {
              // ignore non-json string
            }
          }
          if (parsedVendors.length > 0) {
            this.vendorLines = parsedVendors;
            this.vendorCount = parsedVendors.filter((v) => !!v.vendor).length;
          }
        },
        error: () => {}
      });
  }

  deleteService(): void {
    this.commonTabsService
      .getMasterByType({
        typeId: 71,
        filterId: 28,
        filterText: this.serviceId,
        filterText1: ''
      })
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.toastr.success('Service deleted successfully', 'Success');
            this.goBack();
          } else {
            this.toastr.error(res?.message || 'Failed to delete service', 'Error');
          }
        },
        error: () => {}
      });
  }

  get serviceLabel(): string {
    return `Service #${this.serviceId}`;
  }

  get vendorsLabel(): string {
    return `${this.vendorCount} Vendors`;
  }

  get addVendorsSubtitle(): string {
    return `${this.name} · link vendors who provide this service and their price.`;
  }

  setTab(tab: DetailTab): void {
    this.activeTab = tab;
  }

  setNotesTab(tab: NotesTab): void {
    this.notesTab = tab;
  }

  openAddVendors(): void {
    if (!this.vendorLines.length) {
      this.vendorLines = [{ vendor: null, price: '' }];
    }
    this.showAddVendors = true;
  }

  closeAddVendors(): void {
    this.showAddVendors = false;
  }

  addVendorLine(): void {
    this.vendorLines = [...this.vendorLines, { vendor: null, price: '' }];
  }

  removeVendorLine(index: number): void {
    if (this.vendorLines.length <= 1) {
      this.vendorLines = [{ vendor: null, price: '' }];
      return;
    }
    this.vendorLines = this.vendorLines.filter((_, i) => i !== index);
  }

  saveVendors(): void {
    if (this.savingVendors) return;
    const saved = this.vendorLines
      .filter((line) => !!line.vendor)
      .map((line) => ({
        vendor: line.vendor,
        price: Number(line.price) || 0
      }));

    this.savingVendors = true;
    this.commonTabsService
      .getMasterByType({
        typeId: 126,
        filterId: 0,
        filterText: this.serviceId,
        filterText1: JSON.stringify(saved)
      })
      .subscribe({
        next: (res: any) => {
          this.savingVendors = false;
          if (res?.statusCode == 200 || res?.statusCode === '200') {
            this.vendorCount = saved.length;
            this.showAddVendors = false;
            this.activeTab = 'vendors';
            this.toastr.success('Vendors updated successfully', 'Success');
          } else {
            this.toastr.error(res?.message || 'Failed to update vendors', 'Error');
          }
        },
        error: () => {
          this.savingVendors = false;
        }
      });
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/services']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/services/create'], {
      queryParams: { code: this.serviceId }
    });
  }
}
