import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

export type IrStatusVariant = 'awaiting-fm' | 'awaiting-pm' | 'ready';

interface StatusOption {
  key: IrStatusVariant;
  label: string;
}

interface LineItemRow {
  itemId: string;
  name: string;
  subline: string;
  uom: string;
  requested: number;
  available: number;
  issued: number;
  status: string;
  lowAvailable?: boolean;
}

interface ActivityRow {
  date: string;
  action: string;
  by: string;
  comment: string;
  status: string;
}

@Component({
  selector: 'app-inventory-request-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './inventory-request-detail.component.html',
  styleUrl: './inventory-request-detail.component.scss'
})
export class InventoryRequestDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  requestId = 'IR-2026-0052';
  requestTitle = 'Inventory Request from Work Order #118830';
  locationPin = 'Main Store · Tower A, Test Site';

  statusVariant: IrStatusVariant = 'awaiting-fm';
  showStatusMenu = false;
  showActionMenu = false;

  showApproveModal = false;
  showRejectModal = false;
  showLineModal = false;
  selectedLine: LineItemRow | null = null;

  approveComment = '';
  rejectReason = '';

  notesSubTab: 'notes' | 'attachments' = 'notes';
  privateNote = false;
  noteDraft = '';

  readonly statusOptions: StatusOption[] = [
    { key: 'awaiting-fm', label: 'Awaiting FM Coordinator Approval' },
    { key: 'awaiting-pm', label: 'Awaiting Procurement Manager Approval' },
    { key: 'ready', label: 'Ready for Issuance' }
  ];

  readonly lineItems: LineItemRow[] = [
    {
      itemId: 'ITM-LED-4060',
      name: 'LED panel light 600×600, 40 W',
      subline: 'Item · Main Store',
      uom: 'pcs',
      requested: 1,
      available: 12,
      issued: 0,
      status: 'Pending'
    },
    {
      itemId: 'ITM-DRV-040',
      name: 'LED driver 40 W',
      subline: 'Item · Main Store',
      uom: 'pcs',
      requested: 1,
      available: 0,
      issued: 0,
      status: 'Pending',
      lowAvailable: true
    },
    {
      itemId: 'TL-LAD-06',
      name: 'Step ladder 6 ft',
      subline: 'Tool · return after job',
      uom: 'pcs',
      requested: 1,
      available: 3,
      issued: 0,
      status: 'Pending'
    }
  ];

  readonly activityRows: ActivityRow[] = [
    {
      date: '18-11-2026 16:13',
      action: 'Submitted for approval',
      by: 'Prashanth',
      comment: 'Request raised from WO #118830',
      status: 'Submitted'
    },
    {
      date: '18-11-2026 16:13',
      action: 'Request created',
      by: 'System',
      comment: 'Linked to work order #118830',
      status: 'Created'
    }
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.requestId = decodeURIComponent(id);
      }
    });
  }

  get statusLabel(): string {
    return this.statusOptions.find((o) => o.key === this.statusVariant)?.label ?? '';
  }

  get bannerTitle(): string {
    return `Status: ${this.statusLabel}`;
  }

  get bannerSubtitle(): string {
    switch (this.statusVariant) {
      case 'awaiting-pm':
        return 'IR approval is pending with Procurement Manager · since 19-11-2026 09:40';
      case 'ready':
        return 'All approvals complete — items ready for issuance at Main Store · since 19-11-2026 14:22';
      case 'awaiting-fm':
      default:
        return 'Sharing IR approval is pending with Prashanth (FM Coordinator) · since 18-11-2026 16:13';
    }
  }

  get alertTitle(): string {
    switch (this.statusVariant) {
      case 'awaiting-pm':
        return 'Awaiting Procurement Manager approval';
      case 'ready':
        return 'Ready for issuance';
      default:
        return 'Awaiting FM Coordinator approval';
    }
  }

  get alertBody(): string {
    switch (this.statusVariant) {
      case 'awaiting-pm':
        return 'Procurement Manager must approve before items can be issued from the storeroom.';
      case 'ready':
        return 'Approved quantities are available (where in stock). Issue items to the technician when ready.';
      default:
        return 'Prashanth (FM Coordinator) must approve before the Procurement Manager can review it.';
    }
  }

  get fmCoordinatorApproved(): string {
    return this.statusVariant === 'awaiting-fm' ? '—' : '19-11-2026 09:15';
  }

  get stockBadgePrimary(): string {
    if (this.statusVariant === 'ready') {
      return 'Ready for Issuance';
    }
    return 'Approval pending';
  }

  get stockBadgeSecondary(): string {
    if (this.statusVariant === 'ready') {
      return 'Main Store keeper';
    }
    if (this.statusVariant === 'awaiting-pm') {
      return 'Procurement Manager';
    }
    return 'FM Coordinator';
  }

  get pendingStatLabel(): string {
    return this.statusVariant === 'ready' ? 'To procure' : 'Pending approval';
  }

  get showApproveReject(): boolean {
    return this.statusVariant !== 'ready';
  }

  get primaryCtaLabel(): string {
    return this.statusVariant === 'ready' ? 'Issue Available Items' : 'Approve';
  }

  get displayLineItems(): LineItemRow[] {
    if (this.statusVariant !== 'ready') {
      return this.lineItems;
    }
    return this.lineItems.map((row) => ({
      ...row,
      status: row.lowAvailable ? 'Out of stock' : 'Ready for Issue'
    }));
  }

  get statsApproved(): string {
    if (this.statusVariant === 'ready') {
      return '3 of 3';
    }
    return '0 of 3';
  }

  get statsPendingApproval(): string {
    if (this.statusVariant === 'ready') {
      return '1';
    }
    return '3';
  }

  statusPillClass(): string {
    switch (this.statusVariant) {
      case 'ready':
        return 'ird-pill ird-pill--success';
      case 'awaiting-pm':
        return 'ird-pill ird-pill--info';
      default:
        return 'ird-pill ird-pill--warning';
    }
  }

  bannerClass(): string {
    return this.statusVariant === 'ready' ? 'ird-banner ird-banner--success' : 'ird-banner';
  }

  selectStatus(key: IrStatusVariant): void {
    this.statusVariant = key;
    this.showStatusMenu = false;
  }

  goBack(): void {
    this.router.navigate(['/facility/inventory/requests']);
  }

  openApprove(): void {
    this.approveComment = '';
    this.showApproveModal = true;
  }

  openReject(): void {
    this.rejectReason = '';
    this.showRejectModal = true;
  }

  confirmApprove(): void {
    this.showApproveModal = false;
  }

  confirmReject(): void {
    if (!this.rejectReason.trim()) {
      return;
    }
    this.showRejectModal = false;
  }

  openLine(row: LineItemRow): void {
    this.selectedLine = row;
    this.showLineModal = true;
  }

  closeModals(): void {
    this.showApproveModal = false;
    this.showRejectModal = false;
    this.showLineModal = false;
  }

  onPrimaryCta(): void {
    if (this.statusVariant === 'ready') {
      return;
    }
    this.openApprove();
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showStatusMenu = false;
    this.showActionMenu = false;
  }
}