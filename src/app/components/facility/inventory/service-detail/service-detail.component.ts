import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

type DetailTab = 'summary' | 'vendors';
type NotesTab = 'notes' | 'documents';

interface VendorLine {
  vendor: string | null;
  price: string;
}

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.scss'
})
export class ServiceDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  activeTab: DetailTab = 'summary';
  notesTab: NotesTab = 'notes';
  showAddVendors = false;

  serviceId = '2327';
  name = 'AC AMC Service';
  description = '-';
  durationHr = '1';
  status = '-';
  paymentType = 'Fixed';
  buyingPrice = '-';
  sellingPrice = 'AED 0.00';
  vendorCount = 0;
  created = '19-07-2026 15:27';
  createdBy = 'Prashanth';
  modified = '19-07-2026 15:27';
  modifiedBy = 'Prashanth';

  vendorOptions = [
    'CoolTech HVAC LLC',
    'Gulf Cooling Services',
    'Emirates Maintenance Co.',
    'Prime Facility Partners',
    'Al Noor Technical Works'
  ];

  vendorLines: VendorLine[] = [{ vendor: null, price: '' }];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.serviceId = id;
      }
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
    const saved = this.vendorLines.filter((line) => !!line.vendor);
    this.vendorCount = saved.length;
    this.showAddVendors = false;
    this.activeTab = 'vendors';
  }

  goBack(): void {
    void this.router.navigate(['/facility/inventory/services']);
  }

  goEdit(): void {
    void this.router.navigate(['/facility/inventory/services/create']);
  }
}
