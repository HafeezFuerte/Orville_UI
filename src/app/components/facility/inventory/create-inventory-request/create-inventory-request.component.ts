import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';

interface LineItemDraft {
  kind: string;
  name: string;
  availableQty: number | null;
  qty: number;
  uom: string;
}

@Component({
  selector: 'app-create-inventory-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-inventory-request.component.html',
  styleUrl: './create-inventory-request.component.scss'
})
export class CreateInventoryRequestComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  kindOptions = ['Item', 'Tool'];
  uomOptions = ['pcs', 'm', 'kg', 'L', 'box'];
  requestedForOptions = ['Storeroom issue', 'Technician use', 'Procurement'];
  storeroomOptions = ['GH Warehouse', 'Main Storeroom', 'Site Store'];
  siteOptions = ['Test Site', 'Al Barsha 1', 'Hatan Tower'];
  workOrderOptions: Array<{ id: string; label: string }> = [];
  requestedByOptions = ['Prashanth', 'Karthik R', 'Ahmed Hassan'];
  itemCatalog = [
    'LED panel light 600×600, 40 W',
    'LED driver 40 W',
    'Step ladder 6 ft',
    'Run capacitor 45 µF'
  ];

  requestName = 'Inventory Request from Work Order #118830';
  description = '';
  requestedDate = '17-Nov-2026';
  requiredDate = '';
  requestedBy = 'Prashanth';
  requestedFor: string | null = null;

  site = 'Test Site';
  storeroom: string | null = null;
  workOrderId = '118830';
  workOrderLabel = 'Test work order';
  workorderCategory = 'Electrical (Only Sharing Flats)';

  linkedWo = {
    id: '118830',
    title: 'Test work order',
    status: 'On Hold',
    site: 'Test Site',
    asset: 'Heating Coil',
    category: 'Electrical (Only Sharing Flats)',
    subcategory: 'Lighting issues',
    technician: 'Prashanth',
    pauseComment: '"Testing"'
  };

  updateWoStatus = true;
  notifyStoreroom = true;
  urgentRequest = false;

  lines: LineItemDraft[] = [
    { kind: 'Item', name: 'LED panel light 600×600, 40 W', availableQty: 12, qty: 1, uom: 'pcs' },
    { kind: 'Item', name: 'LED driver 40 W', availableQty: 0, qty: 1, uom: 'pcs' },
    { kind: 'Tool', name: 'Step ladder 6 ft', availableQty: 3, qty: 1, uom: 'pcs' },
    { kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' }
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const woId = params['woId'] || params['workOrderId'] || params['id'];
      const woTitle = params['woTitle'] || params['title'];
      const site = params['site'];
      const status = params['status'];
      if (woId) {
        this.workOrderId = String(woId);
        this.linkedWo.id = String(woId);
        this.requestName = `Inventory Request from Work Order #${woId}`;
      }
      if (woTitle) {
        this.workOrderLabel = String(woTitle);
        this.linkedWo.title = String(woTitle);
      }
      if (site) {
        this.site = String(site);
        this.linkedWo.site = String(site);
      }
      if (status) {
        this.linkedWo.status = String(status);
      }
      this.workOrderOptions = [{ id: this.workOrderId, label: this.workOrderLabel }];
    });
  }

  goBack(): void {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    this.router.navigate(['/facility/inventory']);
  }

  addLine(): void {
    this.lines.push({ kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' });
  }

  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      this.lines[0] = { kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' };
      return;
    }
    this.lines.splice(index, 1);
  }

  trackByIndex(index: number): number {
    return index;
  }

  submit(): void {
    if (!this.requestName?.trim()) {
      this.toastr.warning('Name is required');
      return;
    }
    if (!this.requestedFor) {
      this.toastr.warning('Requested For is required');
      return;
    }
    if (!this.site) {
      this.toastr.warning('Site is required');
      return;
    }
    if (!this.storeroom) {
      this.toastr.warning('Storeroom is required');
      return;
    }
    this.toastr.success('Inventory request submitted (UI only)');
    this.goBack();
  }
}
