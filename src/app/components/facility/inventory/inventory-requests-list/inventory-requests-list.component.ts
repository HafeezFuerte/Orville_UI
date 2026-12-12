import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

type RequestStatus =
  | 'Draft'
  | 'Submitted'
  | 'Approved'
  | 'Partially Issued'
  | 'Issued'
  | 'Rejected'
  | 'Cancelled';

interface InventoryRequestRow {
  id: string;
  name: string;
  subtitle: string;
  workOrder: string;
  storeroom: string;
  requestedBy: string;
  initials: string;
  requestedOn: string;
  neededOn: string;
  neededUrgent?: boolean;
  itemsLabel: string;
  status: RequestStatus;
}

@Component({
  selector: 'app-inventory-requests-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './inventory-requests-list.component.html',
  styleUrl: './inventory-requests-list.component.scss'
})
export class InventoryRequestsListComponent {
  private router = inject(Router);

  searchQuery = '';
  activeTab: 'All' | RequestStatus = 'All';
  selectedIds = new Set<string>();

  kpis = [
    {
      label: 'Awaiting approval',
      value: '4',
      hint: 'Submitted · oldest 2 days',
      icon: 'assets/images/inventory-request/kpi-clock.svg'
    },
    {
      label: 'Approved · to issue',
      value: '3',
      hint: 'Waiting at storeroom',
      icon: 'assets/images/inventory-request/kpi-approve.svg'
    },
    {
      label: 'Partially issued',
      value: '2',
      hint: 'Out-of-stock items to procure',
      icon: 'assets/images/inventory-request/kpi-alert.svg'
    },
    {
      label: 'Issued this month',
      value: '18',
      hint: 'AED 6,420 of stock issued',
      icon: 'assets/images/inventory-request/kpi-package.svg'
    }
  ];

  tabs: Array<{ key: 'All' | RequestStatus; label: string; count: number }> = [
    { key: 'All', label: 'All', count: 24 },
    { key: 'Draft', label: 'Draft', count: 2 },
    { key: 'Submitted', label: 'Submitted', count: 4 },
    { key: 'Approved', label: 'Approved', count: 3 },
    { key: 'Partially Issued', label: 'Partially Issued', count: 2 },
    { key: 'Issued', label: 'Issued', count: 11 },
    { key: 'Rejected', label: 'Rejected', count: 1 },
    { key: 'Cancelled', label: 'Cancelled', count: 1 }
  ];

  rows: InventoryRequestRow[] = [
    {
      id: 'IR-2026-0052',
      name: 'Inventory Request from Work Order #118830',
      subtitle: 'Lighting issues · Test Site',
      workOrder: '#118830',
      storeroom: 'Main Store · Tower A',
      requestedBy: 'Prashanth',
      initials: 'P',
      requestedOn: '17 Nov 2026',
      neededOn: 'needed 18 Nov',
      itemsLabel: '3 items',
      status: 'Submitted'
    },
    {
      id: 'IR-2026-0045',
      name: 'AC capacitor & R-410A refrigerant',
      subtitle: 'HVAC · Unit 305',
      workOrder: 'WO-2026-00124',
      storeroom: 'Main Store · Tower A',
      requestedBy: 'Prashanth',
      initials: 'P',
      requestedOn: '17 Nov 2026',
      neededOn: 'needed 18 Nov',
      itemsLabel: '3 items',
      status: 'Submitted'
    },
    {
      id: 'IR-2026-0043',
      name: 'Plumbing spares – Unit 1204',
      subtitle: 'Leak under kitchen sink',
      workOrder: 'WO-2026-00118',
      storeroom: 'Site Store · B1',
      requestedBy: 'Karthik R',
      initials: 'KR',
      requestedOn: '16 Nov 2026',
      neededOn: 'needed 17 Nov',
      neededUrgent: true,
      itemsLabel: '5 items',
      status: 'Approved'
    },
    {
      id: 'IR-2026-0041',
      name: 'LED panels for corridor L3',
      subtitle: 'Electrical · Common area',
      workOrder: 'WO-2026-00110',
      storeroom: 'GH Warehouse',
      requestedBy: 'Ahmed Hassan',
      initials: 'AH',
      requestedOn: '15 Nov 2026',
      neededOn: 'needed 20 Nov',
      itemsLabel: '2 items',
      status: 'Partially Issued'
    },
    {
      id: 'IR-2026-0038',
      name: 'Door closer + hinges set',
      subtitle: 'Carpentry · Lobby',
      workOrder: 'WO-2026-00098',
      storeroom: 'Main Store · Tower A',
      requestedBy: 'Prashanth',
      initials: 'P',
      requestedOn: '14 Nov 2026',
      neededOn: 'needed 15 Nov',
      itemsLabel: '4 items',
      status: 'Issued'
    },
    {
      id: 'IR-2026-0036',
      name: 'Paint touch-up kit',
      subtitle: 'Unit 802 · Painting',
      workOrder: 'WO-2026-00091',
      storeroom: 'Site Store · B1',
      requestedBy: 'Sara Ali',
      initials: 'SA',
      requestedOn: '13 Nov 2026',
      neededOn: 'needed 14 Nov',
      itemsLabel: '1 item',
      status: 'Rejected'
    },
    {
      id: 'IR-2026-0033',
      name: 'Step ladder & tool kit',
      subtitle: 'Tools · Maintenance bay',
      workOrder: 'WO-2026-00084',
      storeroom: 'GH Warehouse',
      requestedBy: 'Prashanth',
      initials: 'P',
      requestedOn: '12 Nov 2026',
      neededOn: 'needed 12 Nov',
      itemsLabel: '2 items',
      status: 'Draft'
    },
    {
      id: 'IR-2026-0030',
      name: 'Smoke detector replacements',
      subtitle: 'Fire · Floor 7',
      workOrder: 'WO-2026-00077',
      storeroom: 'Main Store · Tower A',
      requestedBy: 'Karthik R',
      initials: 'KR',
      requestedOn: '11 Nov 2026',
      neededOn: 'needed 13 Nov',
      itemsLabel: '6 items',
      status: 'Issued'
    }
  ];

  get filteredRows(): InventoryRequestRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.rows.filter((row) => {
      const tabOk = this.activeTab === 'All' || row.status === this.activeTab;
      if (!tabOk) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        row.id.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.workOrder.toLowerCase().includes(q) ||
        row.subtitle.toLowerCase().includes(q)
      );
    });
  }

  statusClass(status: RequestStatus): string {
    switch (status) {
      case 'Submitted':
        return 'is-info';
      case 'Approved':
      case 'Issued':
        return 'is-success';
      case 'Partially Issued':
        return 'is-warning';
      case 'Rejected':
        return 'is-error';
      case 'Draft':
      case 'Cancelled':
      default:
        return 'is-muted';
    }
  }

  get allSelected(): boolean {
    const rows = this.filteredRows;
    return rows.length > 0 && rows.every((row) => this.selectedIds.has(row.id));
  }

  get someSelected(): boolean {
    const rows = this.filteredRows;
    const count = rows.filter((row) => this.selectedIds.has(row.id)).length;
    return count > 0 && count < rows.length;
  }

  toggleAll(checked: boolean): void {
    if (checked) {
      this.filteredRows.forEach((row) => this.selectedIds.add(row.id));
      return;
    }
    this.filteredRows.forEach((row) => this.selectedIds.delete(row.id));
  }

  toggleRow(id: string): void {
    if (this.selectedIds.has(id)) {
      this.selectedIds.delete(id);
    } else {
      this.selectedIds.add(id);
    }
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  createRequest(): void {
    this.router.navigate(['/facility/inventory/requests/create']);
  }

  openDetail(id: string): void {
    this.router.navigate(['/facility/inventory/requests', id]);
  }
}
