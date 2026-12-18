import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Component, HostListener, Inject, OnInit, inject } from '@angular/core';
import { CommonModule,DatePipe  } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PropertiesService } from '../../../portfolio/services/properties.service';
import { CommonService } from '../../../../services/common.service';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';
import { ScreenId } from '../../../../shared/config/screen-ids.config';
import { PagePermissionService } from '../../../../shared/services/page-permission.service';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { FacilityService } from '../../facility.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { forkJoin, Observable } from 'rxjs'; 
import { FlowbiteDatepickerDirective } from '../../../../shared/directives/flowbite-datepicker.directive';
import { PortfolioService } from '../../../portfolio/services/portfolio.service';
import { WorkOrderPrintComponent } from '../work-order-print/work-order-print.component';
@Component({
  selector: 'app-work-order-detail',
  standalone: true,
  imports: [CommonModule,WorkOrderPrintComponent, FlowbiteDatepickerDirective,NgSelectModule,RouterModule, FormsModule, TranslateModule, HasPermissionDirective],
  templateUrl: './work-order-detail.component.html',
  providers: [DatePipe],
  styleUrl: './work-order-detail.component.scss'
})
export class WorkOrderDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private propertiesService = inject(PropertiesService);
  private commonService = inject(CommonService);
  private commonTabsService = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  public translate = inject(TranslateService);
  public pagePermissionService = inject(PagePermissionService);
  public facilityservice =inject(FacilityService); 
  public portfolioService = inject(PortfolioService)
  constructor(private datePipe: DatePipe) {}
  currentUser = this.commonService.getCurrentUser();
  workOrderId = '';
  activeTab = 'Summary';
  tabs = ['Summary', 'Tasks', 'Plans', 'Actuals', 'Financial', 'Metrics', 'Related', 'History'];
  showUpdatePanel = false;
  showUpdateModal = false;
  showChildWorkorderModal = false;
  showAssignModal = false;
  showStartWorkModal = false;
  showPrintModal = false;
  showUploadAttachmentModal = false;
  showCommentsModal = false;
  showFeedbackModal = false;
  showStatusUpdateModal = false;
  showAssignTechnicianModal = false;
  showDetailsModal = false;
  showTaskModal = false;
  showSelectItemModal = false;
  showAddItemModal = false;
  planCatalogKind: 'Items' | 'Tools' | 'Services' | 'Labors' = 'Items';
  planDetailKind: 'Items' | 'Tools' | 'Services' | 'Labors' | 'Misc' = 'Items';
  showFullWorkflow = false;
  showStatusDropdown = false;
  showActionMenu = false;
  showMoreDetails = false;
  showInventoryMenu = false;
  detailsNav: 'primary' | 'other' | 'sla' | 'procurement' = 'primary';
  stars = [1, 2, 3, 4, 5];
  
  hoverRating: number = 0;
  detailsNavItems: Array<{ key: 'primary' | 'other' | 'sla' | 'procurement'; label: string }> = [
    { key: 'primary', label: 'Primary details' },
    { key: 'other', label: 'Other details' },
    { key: 'sla', label: 'SLA details' },
    { key: 'procurement', label: 'Procurement details' }
  ];
  supervisorOptions :any=[];
  categories :any=[]; 
  subcategories :any=[];
  techniciansOptions :any=[];
  vendorOptions :any=[];
  maintenanceTypeOptions :any=[];
  assetspacesOptions :any=[];
  priorityOptions =['Select', 'Normal', 'High', 'Medium', 'Low'];
  internalexternaloptions =['Internal', 'External'];
  assignForm = {
    supervisor: "",
    updateSupervisor: ""
  };
  assignTechnicianForm = {
    team: "",
    technician: "",
    vendor: "",
    comments: "",
    enableInput:false
  };
  FeedbackForm = { 
    comments: "", 
    rating:  0
  };
  startWorkForm = { 
    comments: "",
    currentModel:0
  };
  commentsForm = { 
    comments: ""
  };
  updateForm :any= {
    workOrderType: 'Reactive/Corrective',
    subject: '',
    description: '',
    site: '',
    maintenanceType: '',
    spaceAssetKind: 'Asset',
    spaceAsset: '',
    due_date:'',
    category: '',
    subcategory: '',
    teamStaff: '',
    priority: ''
  };
  childWorkOrderForm :any= {
    workOrderType: 'Reactive/Corrective',
    subject: '',
    description: '',
    site: '',
    maintenanceType: '',
    spaceAssetKind: 'Asset',
    spaceAsset: '',
    due_date:'',
    category: '',
    subcategory: '',
    supervisor: '',
    technician: '',
    priority: ''
  };
  summarySideTab: 'Comments' | 'Attachments' = 'Comments';
  plansSubTab = 'Items';
  plansSubTabs = ['Items', 'Tools', 'Services', 'Labors', 'Misc'];
  actualsSubTab = 'Items';
  actualsSubTabs = ['Items', 'Tools', 'Services', 'Labors', 'Misc'];
  catalogTarget: 'Plans' | 'Actuals' = 'Plans';
  showActualInventoryMenu = false;
  financialSubTab: 'Quote' | 'Invoice' = 'Quote';
  metricsSlaView: 'Active' | 'History' = 'Active';
  historySort: 'newest' | 'oldest' = 'newest';
  historyFilter: 'All' | 'Status' | 'Fields' | 'Uploads' | 'Material' | 'System' = 'All';
  historySearch = '';
  beforeImages :any =[];
  historyFilters: string[] = ['All', 'Status', 'Fields', 'Uploads', 'Material', 'System'];
  slaMetrics: Array<{
    commitment: string;
    breach: string;
    start: string;
    due: string;
    status: string;
    statusTone: 'success' | 'info' | 'warn' | 'muted';
    escalation: string;
  }> = [
    {
      commitment: 'Priority - Medium',
      breach: 'Response Due Date',
      start: '17-11-2026 11:56',
      due: '18-11-2026 11:56',
      status: 'Met · 17-11-2026 11:58 · 2 mins',
      statusTone: 'success',
      escalation: '—'
    },
    {
      commitment: 'Priority - Medium',
      breach: 'Resolution Due Date',
      start: '17-11-2026 11:56',
      due: '22-11-2026 11:56',
      status: 'On track · 4d 23h left',
      statusTone: 'info',
      escalation: '—'
    }
  ];
  statusLog: Array<{
    state: string;
    tone: 'info' | 'warn' | 'muted' | 'success';
    start: string;
    end: string;
    by: string;
    duration: string;
  }> = [
    { state: 'Work in Progress', tone: 'info', start: '17-11-2026 12:04', end: '—', by: 'Prashanth', duration: 'Ongoing' },
    { state: 'Awaiting Work Start', tone: 'warn', start: '17-11-2026 12:01', end: '17-11-2026 12:04', by: 'Prashanth', duration: '3 mins' },
    { state: 'Awaiting Technician Assignment', tone: 'warn', start: '17-11-2026 11:58', end: '17-11-2026 12:01', by: 'Prashanth', duration: '3 mins' },
    { state: 'Open', tone: 'muted', start: '17-11-2026 11:56', end: '17-11-2026 11:58', by: 'Prashanth', duration: '2 mins' }
  ];
  // auditEvents: Array<{
  //   time: string;
  //   kind: 'field' | 'status' | 'system' | 'upload' | 'material';
  //   who: string;
  //   action: string;
  //   from?: string;
  //   to?: string;
  //   toChip?: string;
  //   source: string;
  // }> = [
  //   { time: '11:17 AM', kind: 'field', who: 'Prashanth', action: 'updated Subject', from: 'AC Not Cooling', to: 'AC Not Cooling – Apartment 305', source: 'Manual' },
  //   { time: '11:16 AM', kind: 'field', who: 'Prashanth', action: 'updated Subject', from: 'AC not working', to: 'AC Not Cooling', source: 'Manual' },
  //   { time: '10:42 AM', kind: 'status', who: 'Prashanth', action: 'changed status', from: 'On Hold', toChip: 'Material Request Raised', source: 'Manual' },
  //   { time: '10:42 AM', kind: 'field', who: 'Prashanth', action: 'updated Material Request Raised', from: 'False', to: 'True', source: 'Manual' },
  //   { time: '10:30 AM', kind: 'status', who: 'Prashanth', action: 'changed status', from: 'Awaiting Work Start', toChip: 'Work in Progress', source: 'Manual' },
  //   { time: '11:58 AM', kind: 'system', who: 'System', action: 'created work order', to: '#119518 from service request SR-2026-00311 · priority High · SLA 24 h', source: 'System' }
  // ];
  auditEvents:any=[];
  activity_filter_user = 'All users';
  updatednotes = '';
  statusOptions: any[] = [];
  activities: any[] = [];
  activities_users: any[] = [];
  costs: any[] = [];
  quotations: any[] = [];
  inventoryRequests: any[] = [];
  purchaseRequests: any[] = [];
  purchaseOrders: any[] = [];
  workPermits: any[] = [];
  dependentWorkOrders: any[] = [];
  comments: any[] = [];
  //comments: Array<{ author: string; role: string; text: string; when: string; tag?: string }> = [];
  attachments: any = [];
  ir_details:any={};
  tasks: Array<{
    name: string;
    description: string;
    criticality: string;
    assetKind: string;
    asset: string;
    enableInput: boolean;
    photoMandatory: boolean;
    done: boolean;
  }> = [];
  planItems: Array<{
    id: string;
    name: string;
    description: string;
    category_name: string;
    qty: string;
    kind?: string;
    storeroom?: string;
    unitPrice?: string;
    totalCost?:number;
    meta?: string;
  }> = [];
  planTools: Array<{ id: string; name: string; description: string; category: string; qty: string; storeroom?: string }> = [];
  planServices: Array<{ id: string; name: string; description: string; category: string; qty: string; unitPrice?: string; duration?: string,totalCost:number }> = [];
  planLabors: Array<{ id: string; name: string; description: string; category: string; qty: string; skill?: string; rate?: string; totalCost?: string }> = [];
  planMisc: Array<{ id: string; name: string; description: string; category: string; qty: string; unitPrice?: string; uom?: string; totalCost?: string }> = [];
  actualItems: any=[];
  actualTools: Array<{ id: string; name: string; storeroom: string; state: string; qty: string; unitPrice: string; total: string }> = [];
  actualServices: Array<{ id: string; name: string; storeroom: string; state: string; qty: string; unitPrice: string; total: string }> = [];
  actualLabors: Array<{ id: string; name: string; storeroom: string; state: string; qty: string; unitPrice: string; total: string }> = [];
  actualMisc: Array<{ id: string; name: string; storeroom: string; state: string; qty: string; unitPrice: string; total: string }> = [];
  storeroomOptions :any =[];
  skillOptions = ['Basic', 'Intermediate', 'Advanced', 'Specialist'];
  durationUnitOptions = ['Days', 'Hours'];
  laborDurationUnitOptions = ['Hours', 'Days'];
  uomOptions = ['Each', 'Lot', 'Day', 'Hour', 'Meter'];
  costTypeOptions = ['Material', 'Labor', 'Transport', 'Rental', 'Other'];
  addItemForm = {
    itemType: '',
    quantity: '',
    storeroom: '',
    description:'',
    category:'',
    unitPrice: '225.00',
    durationValue: '0',
    durationUnit: 'Days',
    durationHours: '0',
    durationMinutes: '0',
    skill: '',
    ratePerHour: '0.00',
    totalAmount: 'Auto calculated',
    miscName: '',
    miscDescription: '',
    uom: '',
    costType: '',
    totalCost: '0.00'
  };
  itemCatalog: any=[];
  //  Array<{ id: string; name: string; description: string; category: string; qty: string }> = [
  //   { id: '#110891', name: '12 Way Circuit Breaker MCB Distribution Board', description: '—', category: 'Air Conditioning', qty: '0.00' },
  //   { id: '#76869', name: '120 Channel Box Sudia', description: '120 Channel Box Sudia', category: 'Civil', qty: '0.00' },
  //   { id: '#76313', name: '120 Channel Sudia', description: '120 Channel Sudia', category: 'Carpentry', qty: '0.00' },
  //   { id: '#73935', name: '120 Tee Channel GTI', description: '120 Tee Channel GTI', category: 'Carpentry', qty: '0.00' },
  //   { id: '#76003', name: '15A Top Plug Kenwel', description: '15A Top Plug Kenwel', category: 'Electrical', qty: '—' },
  //   { id: '#75631', name: '16 Channel With POE NVR Hikvision', description: '16 Channel With POE NVR Hikvision', category: 'ELV', qty: '—' },
  //   { id: '#109135', name: '24 Port Fast Ethernet Unmanaged Switch', description: '—', category: 'Electrical', qty: '0.00' },
  //   { id: '#109094', name: '24W White GP', description: '—', category: 'Electrical', qty: '0.00' }
  // ];
  toolCatalog:any=[];
  serviceCatalog: any=[];
  craftCatalog:any=[];
  itemSearch = '';
  itemPage = 1;
  selectedItemId = '#76003';
  criticalityOptions = ['Low', 'Medium', 'High', 'Critical'];
  taskForm = {
    name: '',
    description: '',
    criticality: '',
    assetKind: 'Asset',
    asset: '',
    enableInput: false,
    photoMandatory: false
  };
  actualStart = '11:58';
  actualStartDate = '17 Nov 2026';
  actualEnd = '--:--';
  actualEndDate = '__/__/____';

  relatedExpanded: Record<string, boolean> = {
    cost: true,
    permit: false,
    inventory: true,
    purchaseRequest: true,
    purchaseOrder: true,
    quote: false,
    dependent: false
  };

  workOrderDetails: any = {};
  personnel = {
    activeTenant: '-',
    raisedBy: '-',
    responsiblePerson: '-',
    technician: '-',
    vendor: '-',
    vendorTechnician: 'Not Assigned',
    landlord: '-'
  };
  setRating(value: number) {
    this.FeedbackForm.rating = value;
  }
  getRatingText(): string {
    const value = this.hoverRating || this.FeedbackForm.rating;

    const labels = [
      'Poor',
      'Fair',
      'Good',
      'Very Good',
      'Excellent'
    ];

    return value ? labels[value - 1] : 'Select your rating';
  }
  get statusText(): string {
    return String(this.workOrderDetails?.status_nm || '').toLowerCase();
  }

  /** Figma status-flow keys for Summary chrome (397:12341 → 397:14520). */
  get statusKey(): 'open' | 'assigned' |  'awaitingTechnician' | 'awaitingStart' | 'wip' | 'onHold' | 'other' {
    const s = this.statusText;
    if (s.includes('hold') || s.includes('pause')) return 'onHold';
    if (s.includes('progress') || s.includes('working') || (s.includes('started') && !s.includes('awaiting'))) return 'wip';
    if (s.includes('awaiting work') || s.includes('work start') || (s.includes('start') && !s.includes('restart'))) return 'awaitingStart';
    if (s.includes('technician') ||s.includes('assigned') || s.includes('awaiting tech')) return 'awaitingTechnician';
    if (!s || s === '-' || s === 'open' || s === 'new') return 'open';
    return 'other';
  }
   
  get isWorkInProgress(): boolean {
    return this.statusKey === 'wip';
  }

  get isOnHold(): boolean {
    return this.statusKey === 'onHold';
  }

  get isAwaitingTechnician(): boolean {
    return this.statusKey === 'awaitingTechnician';
  }

  get isAwaitingStart(): boolean {
    return this.statusKey === 'awaitingStart';
  }

  get isOpenStatus(): boolean {
    return this.statusKey === 'open';
  }

  get showWorkflowStepper(): boolean {
    return this.statusKey !== 'open';
  }

  isBlankPerson(value?: string): boolean {
    const v = String(value || '').trim();
    return !v || v === '-' || v === '—' || /^not\s*assigned/i.test(v);
  }

  get hasSupervisor(): boolean {
    return !this.isBlankPerson(this.personnel?.responsiblePerson);
  }

  get hasTechnician(): boolean {
    return !this.isBlankPerson(this.personnel?.technician);
  }

  get isUnassigned(): boolean {
    return !this.hasSupervisor && !this.hasTechnician;
  }

  get assignedToDisplay(): string {
    if (this.hasSupervisor) return this.personnel.responsiblePerson;
    if (this.hasTechnician) return this.personnel.technician;
    return 'Not assigned';
  }

  get locationLine(): string {
    const building = this.workOrderDetails?.building;
    const site = this.workOrderDetails?.unit;
    if (building && building !== '-' && site && site !== '-' && building !== site) {
      return `${site} · ${building}`;
    }
    return site && site !== '-' ? site : (building || '-');
  }

  get nextStepLabel(): string {
    switch (this.workOrderDetails.statusid) {
      case 204: return 'Assign Technician';
      case 214: return 'Start Work';
      case 215: return 'Resolve';
      case 206: return 'Resume';
      case 207: return '-';
      default: return 'Assign Supervisor';
    }
  }

  get primaryActionLabel(): string {
    switch (this.workOrderDetails.statusid) {
      case 204: return 'Supervisor actions';
      case 214:
      case 215: return 'Technician actions';
      case 206: return 'Work is paused';
      case 207: return this.currentUser?.roleCode=='T' && this.workOrderDetails.closingStatus=='Supervisor Approved' ?'Tenant Action':'';
      default: return 'Next step';
    }
  }

  get teamTypeLabel(): string {
    if (this.isUnassigned) return '—';
    const v = this.personnel?.vendor;
    if (v && v !== '-' && v !== '—') return 'External';
    return 'Internal';
  }

  get pauseComment(): string {
    return this.workOrderDetails?.pauseComment || this.workOrderDetails?.pause_comment || this.updatednotes || '';
  }

  get detailsSubtitle(): string {
    const title = this.workOrderDetails?.title && this.workOrderDetails.title !== '-'
      ? this.workOrderDetails.title : 'Work order';
    const site = this.workOrderDetails?.site && this.workOrderDetails.site !== '-'
      ? this.workOrderDetails.site : 'Test Site';
    const asset = this.workOrderDetails?.asset && this.workOrderDetails.asset !== '-'
      ? this.workOrderDetails.asset : 'Heating Coil';
    return `${title} · ${site} · ${asset}`;
  }

  get detailsStatusBadgeClass(): string {
    switch (this.statusKey) {
      case 'onHold': return 'wo-v3-details-badge--hold';
      case 'wip': return 'wo-v3-details-badge--wip';
      case 'open': return 'wo-v3-details-badge--open';
      case 'awaitingTechnician':
      case 'awaitingStart': return 'wo-v3-details-badge--await';
      default: return 'wo-v3-details-badge--muted';
    }
  }

  get tasksCompletedLabel(): string {
    const done = this.tasks.filter(t => t.done).length;
    return `${done} of ${this.tasks.length} completed`;
  }

  get plansEmptyTitle(): string {
    switch (this.plansSubTab) {
      case 'Tools': return 'No tools planned';
      case 'Services': return 'No services planned';
      case 'Labors': return 'No labors planned';
      case 'Misc': return 'No misc planned';
      default: return 'No items planned';
    }
  }

  get plansEmptySub(): string {
    switch (this.plansSubTab) {
      case 'Tools': return 'Plan the tools this work order needs so they can be reserved before the technician starts work.';
      case 'Services': return 'Plan the services this work order needs so they can be reserved before the technician starts work.';
      case 'Labors': return 'Plan the labor this work order needs so technicians know what is required on site.';
      case 'Misc': return 'Plan miscellaneous requirements for this work order before the technician starts work.';
      default: return 'Plan the items this work order needs so they can be reserved before the technician starts work.';
    }
  }

  get plansEmptyCta(): string {
    switch (this.plansSubTab) {
      case 'Tools': return 'Select Tool';
      case 'Services': return 'Select Service';
      case 'Labors': return 'Select Craft';
      case 'Misc': return 'Add Cost';
      default: return 'Select Item';
    }
  }

  get activePlanCatalog(): any {
    switch (this.planCatalogKind) {
      case 'Tools': return this.toolCatalog;
      case 'Services': return this.serviceCatalog;
      case 'Labors': return this.craftCatalog;
      default: return this.itemCatalog;
    }
  }

  get filteredItemCatalog():any {
    const q = this.itemSearch.trim().toLowerCase();
    const source = this.activePlanCatalog;
    if (!q) return source;
    return source.filter((row:any) =>
      row.code.toLowerCase().includes(q) ||
      row.name.toLowerCase().includes(q) ||
      row.description.toLowerCase().includes(q) ||
      row.category.toLowerCase().includes(q)
    );
  }

  get selectedItemName(): string {
    return this.activePlanCatalog.find((r:any) => r.code === this.selectedItemId)?.name || '—';
  }

  get itemRecordCountLabel(): string {
    const totals: Record<string, string> = {
      Items: this.itemCatalog.length,
      Tools: this.toolCatalog.length,
      Services: this.serviceCatalog.length,
      Labors: this.craftCatalog.length
    }; 
    return `${this.filteredItemCatalog.length} of ${totals[this.planCatalogKind] || '0'} Records`;
  }

  get planSelectModalTitle(): string {
    switch (this.planCatalogKind) {
      case 'Tools': return 'Select Tool Types';
      case 'Services': return 'Select Services';
      case 'Labors': return 'Select Craft';
      default: return 'Select Item Types';
    }
  }

  get planSelectModalSub(): string {
    switch (this.planCatalogKind) {
      case 'Tools': return 'Pick one tool, then press Next to add it to the plan.';
      case 'Services': return 'Pick one service, then press Next to add it to the plan.';
      case 'Labors': return 'Pick one craft, then press Next to enter labor details.';
      default: return 'Pick one record, then press Next to add it as a line item.';
    }
  }

  get planSelectQtyHeader(): string {
    return 'Current Qty';
  }

  get planDetailTitle(): string {
    switch (this.planDetailKind) {
      case 'Tools': return 'Add Tools';
      case 'Services': return 'Add Services';
      case 'Labors': return 'Labor Details';
      case 'Misc': return 'Miscellaneous Cost';
      default: return 'Add Items';
    }
  }

  get planDetailSub(): string {
    const wo = this.workOrderDetails.id || this.workOrderId || '—';
    switch (this.planDetailKind) {
      case 'Tools': return `Planned tool for work order #${wo}`;
      case 'Services': return `Planned service for work order #${wo}`;
      case 'Labors': return `Planned labour for work order #${wo}`;
      case 'Misc': return `Add any other cost to work order #${wo}`;
      default: return `Planned item for work order #${wo}`;
    }
  }

  get planDetailBackLabel(): string {
    switch (this.planDetailKind) {
      case 'Tools': return 'Back to Select Tool Types';
      case 'Services': return 'Back to Select Services';
      case 'Labors': return 'Back to Select Craft';
      default: return 'Back to Select Item Types';
    }
  }

  get planTypeFieldLabel(): string {
    switch (this.planDetailKind) {
      case 'Tools': return 'Tool Type';
      case 'Services': return 'Service';
      case 'Labors': return 'Craft';
      default: return 'Item Type';
    }
  }

  get planRowsForActiveTab():  any {
    switch (this.plansSubTab) {
      case 'Tools': return this.planTools;
      case 'Services': return this.planServices;
      case 'Labors': return this.planLabors;
      case 'Misc': return this.planMisc;
      default: return this.planItems;
    }
  }

  get hasPlanRows(): boolean {
    return this.planRowsForActiveTab.length > 0;
  }

  get actualRowsForActiveTab(): Array<{ id: string; name: string; storeroom: string; state: string; qty: string; unitPrice: string; total: string }> {
    switch (this.actualsSubTab) {
      case 'Tools': return this.actualTools;
      case 'Services': return this.actualServices;
      case 'Labors': return this.actualLabors;
      case 'Misc': return this.actualMisc;
      default: return this.actualItems;
    }
  }
  get plansRowsForActiveTab():  any {
    switch (this.plansSubTab) {
      case 'Tools': return this.planTools;
      case 'Services': return this.planServices;
      case 'Labors': return this.planLabors;
      case 'Misc': return this.planMisc;
      default: return this.planItems;
    }
  }

  get hasActualRows(): boolean {
    return this.actualRowsForActiveTab.length > 0;
  }

  get actualsUsedTitle(): string {
    switch (this.actualsSubTab) {
      case 'Tools': return 'Tools used';
      case 'Services': return 'Services used';
      case 'Labors': return 'Labors used';
      case 'Misc': return 'Misc used';
      default: return 'Items used';
    }
  }

  get actualsEmptyTitle(): string {
    switch (this.actualsSubTab) {
      case 'Tools': return 'No tools used yet';
      case 'Services': return 'No services used yet';
      case 'Labors': return 'No labors logged yet';
      case 'Misc': return 'No misc costs logged yet';
      default: return 'No items used yet';
    }
  }

  get actualsEmptySub(): string {
    switch (this.actualsSubTab) {
      case 'Tools': return 'Tools issued against this work order will appear here once logged.';
      case 'Services': return 'Services logged against this work order will appear here.';
      case 'Labors': return 'Labor time logged against this work order will appear here.';
      case 'Misc': return 'Miscellaneous costs logged against this work order will appear here.';
      default: return 'Items issued against this work order will appear here once logged.';
    }
  }

  get actualsSelectCta(): string {
    switch (this.actualsSubTab) {
      case 'Tools': return 'Select Tool';
      case 'Services': return 'Select Service';
      case 'Labors': return 'Select Craft';
      case 'Misc': return 'Add Cost';
      default: return 'Select Item';
    }
  }

  get actualsTotalLabel(): string {
    switch (this.actualsSubTab) {
      case 'Tools': return 'Total cost of tools used';
      case 'Services': return 'Total cost of services used';
      case 'Labors': return 'Total cost of labors used';
      case 'Misc': return 'Total cost of misc used';
      default: return 'Total cost of items used';
    }
  }

  get actualsTotalAmount(): string {
    let total = 0;
    for (const row of this.actualRowsForActiveTab) {
      total += Number(String(row.total || '').replace(/[^0-9.-]/g, '')) || 0;
    }
    return total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  get plansTotalAmount(): string {
    let total = 0;
    for (const row of this.plansRowsForActiveTab) {
      total += Number(String(row.totalCost || '').replace(/[^0-9.-]/g, '')) || 0;
    }
    return total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  get wo_total_amount(): string {
    let total = 0;
    total +=this.returnTabwiseTotal('totalCost',this.planItems);
    total +=this.returnTabwiseTotal('totalCost',this.planServices);
    total +=this.returnTabwiseTotal('totalCost',this.planLabors);
    total +=this.returnTabwiseTotal('totalCost',this.planMisc);   
    return total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  returnTabwiseTotal(col:any,list:any){
    let total = 0;
    for (const row of list) {
      total += Number(String(row[col] || '').replace(/[^0-9.-]/g, '')) || 0;
    }
  return total;
  }
  get servicesTotalAmountDisplay(): string {
    const quantity = Number(this.addItemForm.quantity) || 0;
    const unitPrice = Number(this.addItemForm.unitPrice) || 0;
    const days = Number(this.addItemForm.durationValue) || 0;
    const hours = Number(this.addItemForm.durationHours) || 0;
  
    const totalDurationInDays = days + (hours / 24);
  
    const total = Number(
      (quantity * unitPrice * totalDurationInDays).toFixed(2)
    ); 
    return total.toFixed(2);
  }
  get itemsTotalAmountDisplay(): string {
    const rate = Number(String(this.addItemForm.unitPrice || '').replace(/[^0-9.-]/g, '')) || 0;
    const qty = Number(String(this.addItemForm.quantity || '').replace(/[^0-9.-]/g, '')) || 0;
    
    const total = rate * Math.max(qty, 1) ; 
    return total.toFixed(2);
  }
  get laborTotalAmountDisplay(): string {
    const rate = Number(String(this.addItemForm.ratePerHour || '').replace(/[^0-9.-]/g, '')) || 0;
    const qty = Number(String(this.addItemForm.quantity || '').replace(/[^0-9.-]/g, '')) || 0;
    const hours = Number(String(this.addItemForm.durationValue || '').replace(/[^0-9.-]/g, '')) || 0;
    const minutes = Number(String(this.addItemForm.durationMinutes || '').replace(/[^0-9.-]/g, '')) || 0;
    const unit = this.addItemForm.durationUnit || 'Hours';
    const durationHours = unit === 'Days'
      ? (hours * 8) + (minutes / 60)
      : hours + (minutes / 60);
    const total = rate * Math.max(qty, 1) * (durationHours || 1);
    if (!rate && !qty && !hours && !minutes) return 'Auto calculated';
    return total.toFixed(2);
  }

  get miscTotalCostDisplay(): string {
    const price = Number(String(this.addItemForm.unitPrice || '').replace(/[^0-9.-]/g, '')) || 0;
    const qty = Number(String(this.addItemForm.quantity || '').replace(/[^0-9.-]/g, '')) || 0;
    return (price * qty).toFixed(2);
  }

  get costTotals(): { total: number } {
    let total = 0;
    for (const row of this.costs || []) {
      const raw = String(row.cost ?? '').replace(/[^0-9.-]/g, '');
      total += Number(raw) || 0;
    }
    return { total };
  }

  get relatedCostRows(): any[] {
    return (this.costs || []).map((c: any, idx: number) => ({
      id: c.id || c.code || `#${530000 + idx + 1}`,
      name: c.detail || c.name || c.description || '—',
      cost: typeof c.cost === 'number' ? this.formatMoney(c.cost) : (String(c.cost || '0.00').startsWith('AED') ? c.cost : this.currentUser?.currencyCode+` ${c.cost || '0.00'}`),
      costType: c.category || c.costType || '—',
      quantity: c.quantity ?? c.qty ?? '—',
      timestamp: c.timestamp || c.created_date || '—',
      modified: c.modified || c.modified_date || c.timestamp || '—'
    }));
  }

  get relatedQuoteRows(): any[] {
    return (this.quotations || []).map((q: any) => ({
      id: q.code || q.id || '—',
      name: q.title || q.name || '—',
      status: q.status_nm || q.status || '—',
      amount: q.total_amt || q.amount || '—',
      created: q.created_date || '—'
    }));
  }

  toggleRelated(key: string): void {
    this.relatedExpanded[key] = !this.relatedExpanded[key];
  }

  relatedCount(key: string): number {
    switch (key) {
      case 'cost': return this.relatedCostRows.length;
      case 'permit': return this.workPermits.length;
      case 'inventory': return this.inventoryRequests.length;
      case 'purchaseRequest': return this.purchaseRequests.length;
      case 'purchaseOrder': return this.purchaseOrders.length;
      case 'quote': return this.relatedQuoteRows.length;
      case 'dependent': return this.dependentWorkOrders.length;
      default: return 0;
    }
  }

  get workflowPhases(): Array<{ key: string; label: string; sub: string; state: 'done' | 'active' | 'skipped' | 'pending' }> {
    const status = this.workOrderDetails.statusid;// String(this.workOrderDetails?.closingStatus || '').toLowerCase();
    const created = this.workOrderDetails?.createdDate || '';
    const supervisor = this.personnel?.responsiblePerson && this.personnel.responsiblePerson !== '-'
      ? this.personnel.responsiblePerson : '';
    const tech = this.personnel?.technician && this.personnel.technician !== '-' && this.personnel.technician !== 'Not Assigned'
      ? this.personnel.technician : '';

    const phaseIndex = (() => {
      if (status===379 || this.workOrderDetails.closingStatus=="Closed") return 6; // closed 
      if (status===207) return 5; // Resolved
      if (status===215) return 4; // work in progress
      if (status===214) return 3; // Assigned Technician
      if (status==204) return 2; // Assigned Supervisor
      if (status===202 || status===203) // Open /New
       return 1;
      return 0;
    })();

    return [
      { key: 'open', label: 'Open', sub: created || 'Created', state: phaseIndex > 0 ? 'done' : 'done' },
      { key: 'inspection', label: 'Inspection', sub: 'Skipped · optional', state: 'skipped' },
      { key: 'supervisor', label: 'Supervisor', sub: supervisor || 'Not started', state: phaseIndex > 2 ? 'done' : (phaseIndex === 2 ? 'active' : (supervisor ? 'done' : 'pending')) },
      { key: 'technician', label: 'Technician', sub: tech || 'Not started', state: phaseIndex > 3 ? 'done' : (phaseIndex === 3 ? 'active' : (tech ? 'done' : 'pending')) },
      { key: 'execution', label: 'Execution', sub: this.isOnHold ? 'On hold' : (this.isWorkInProgress ? 'In progress' : (phaseIndex > 4 ? 'done' : 'pending')), state: phaseIndex === 4 ? 'active' : (phaseIndex > 4 ? 'done' : 'pending') },
      { key: 'resolve', label: 'Resolve', sub: phaseIndex >= 5 ? 'Completed' : 'Not started', state: phaseIndex === 5 ? 'done' : (phaseIndex > 5 ? 'done' : 'pending') },
      { key: 'close', label: 'Close', sub: phaseIndex >= 6 ? 'Completed' : 'Not started', state: phaseIndex === 6 ? 'done' : 'pending' }
    ];
  }

  ngOnInit(): void {
    this.pagePermissionService.loadPagePermissions(ScreenId.WorkOrders).subscribe();
    this.loadlookup(2, 29, 'statusOptions', '', '');
    if(this.currentUser?.roleCode=="T"){
      this.loadlookup(118, 1, '','', '');
      this.tabs=['Summary', 'History']
    }
    else
      this.loadlookup(39, 1, '','', '');  
    this.route.params.subscribe(params => {
      this.workOrderId = params['code'];
      if (this.workOrderId) this.getWorkOrderDetails();
    });
  }

  loadlookup(typeId: number, filterId: number, targetProperty: string, filterText: string, filterText1: string): void {
    this.commonTabsService.getMasterByType({
      typeId,
      filterId,
      filterText,
      filterText1
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult) {
          if (typeId == 77) {
            this.toastr.success(this.translate.instant('web.facility.workOrders.msgStatusUpdatedSuccess'));
            setTimeout(() => window.location.reload(), 5000);
          }  
          else if(typeId==2){
            (this as any)[targetProperty] = res.objResult.table || []; 
          }
          else if(typeId==18 || typeId==70){ 
              this.assetspacesOptions = res.objResult.table || []; 
          }
          else if(typeId==120){ 
            this.showTaskModal = false;
            this.toastr.success(filterId==0?'Task':'Line Items'+' added');
          }
          else {
            this.techniciansOptions = res.objResult.users || [];
            this.vendorOptions = res.objResult.vendors || [];
            this.supervisorOptions = res.objResult.managers || [];
            this.categories = res.objResult.categories || [];
            this.itemCatalog=res.objResult.items || []; 
            this.toolCatalog=res.objResult.tools || [];
            this.serviceCatalog=res.objResult.services || []; 
             this.craftCatalog=res.objResult.users || [];
            this.maintenanceTypeOptions=res.objResult.maintenance_types || [];
          }
        }
      },
      error: (err) => console.error(`Error fetching lookup ${filterId}:`, err)
    });
  }
  onCategoryChange(flg:number) {
    this.updateForm.subcategory =this.childWorkOrderForm.subcategory = null;
    this.subcategories = [];
    let cateId= flg==1 ? this.updateForm.category :this.childWorkOrderForm.category;
    if (cateId) {
      this.loadlookup(2, 53, 'subcategories',String(cateId),''); 
    }
  }
  calcualteSLA(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
  
    const diffMs = end.getTime() - start.getTime();
  
    if (diffMs <= 0) {
      return '0d 0h';
    }
  
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
  
    return `${days}d ${hours}h`;
  }

  getWorkOrderDetails(): void {

    this.propertiesService.getMasterDetails({
      typeId: 21,
      typeid: 21,
      filterId: 0,
      filterText: this.workOrderId,
      filterText1: '',
      userId: this.currentUser?.userId || 1,
      clientId:  this.currentUser?.clientId || '74BB6922',
      companyId:  this.currentUser?.companyId || 1
    }).subscribe({
      next: (res: any) => {
        if (!res?.objResult) {
          this.applyDemoFallbacks(true);
          return;
        }
        const details = res.objResult.work_orders || res.objResult.table || res.objResult;
        if (!Array.isArray(details) || !details.length) {
          this.applyDemoFallbacks(true);
          return;
        }
        const data = details[0];
        this.workOrderDetails = {
          id: data.code || this.workOrderId,
          title: data.title || data.workOrder || '-',
          priority: data.priority || '-',
          category: data.maintenance_name || '-',
          category_id: data.maintenance_category || '-',
          site: data.community_name || data.area_name || data.site_name || data.property_name || data.property || '-',
          building: data.building_name || data.building || data.property_name || data.property || '-',
          asset: data.asset_name || data.assestname || data.unit_name || data.space_name || '-',
          due_date: this.commonService.formatDateForInput(data.due_date),
          subcategory: data.maintenance_sub_name || '-',
          subcategory_id: data.maintenance_subcategory || '-',
          unit:data.unit || '-', 
          address_1:data.address_1,
          available_date:data.available_date, 
          createdDate: this.datePipe.transform(data.created_date, 'dd MMM yyyy h:mma') || '',
          lastUpdated: this.datePipe.transform(data.modified_date, 'dd MMM yyyy h:mma') || '-' ,
          original_date:this.commonService.formatDateForInput(data.created_date),
          status_nm: data.status_nm || '-',
          closingStatus: data.internal_status || '-',
          updatestatusid: data.status,
          statusid: data.status,
          team:data.staff_code,
          openChildOrders:data.openChildOrders || 0,
          team_nm:data.team,
          property_code:data.property_code,
          unit_code:data.unit_code,
          tenant_name:data.tenant,
          floor_no:data.floor_no,
          visiting_slot: data.visitingslot || '',
          estimation: data.estimation_duration,
          description: data.desc || data.description || data.workOrder || data.title || '-',
          watchman: data.watchman || data.watchman_name || '—',
          workOrderType: data.work_order_type || data.workordertype || data.wo_type || '—',
          maintenanceType: data.maintainence_type || data.maintenancetype || '—' ,
          maintenanceType_nm: data.maintenancetype || '—',
          assigned_to:data.assigned_to,
          update_supervisor_code:data.update_supervisor_code,
          technician_id:data.technician_id,
          vendor_id:data.vendor_id,
          sla:this.calcualteSLA(data.available_date,data.due_date)
        };
        let timedtls=JSON.parse(data.timedifference) || {};
        if(timedtls){
          this.workOrderDetails.timedifference=timedtls.timedifference;
          this.actualEndDate=this.commonService.formatDateForInput(timedtls.actual_end_date) || '-';
          this.actualEnd=timedtls.actual_end_time ||'-';
          this.actualStart=timedtls.actual_start_time ||'-';
          this.actualStartDate=this.commonService.formatDateForInput(timedtls.actual_start_date) ||'-';
        }
        let workorder_tasks=data.tasks ||'';
        if(workorder_tasks!=''){
          this.tasks=JSON.parse(workorder_tasks);
        }
        let workorder_plans=data.plans ||'';
        if(workorder_plans!=''){
          let planobject=JSON.parse(workorder_plans)[0] || {};
          if(planobject){
            this.planItems=planobject.items || [];
            this.planTools=planobject.tools || [];
            this.planServices=planobject.services || [];
            this.planLabors=planobject.labours || [];
            this.planMisc=planobject.misc || [];
          }
        }

        let workorder_actuals=data.actuals ||'';
        if(workorder_actuals!=''){
          let actualobject=JSON.parse(workorder_actuals)[0] || {};
          if(actualobject){
            this.actualItems=actualobject.items || [];
            this.actualTools=actualobject.tools || [];
            this.actualServices=actualobject.services || [];
            this.actualLabors=actualobject.labours || [];
            this.actualMisc=actualobject.misc || [];
          }
        }
        this.ir_details=res.objResult.ir_details[0] || {};
        if(this.ir_details!=null){
          this.workOrderDetails.materialRequestRaised=this.ir_details.request_id;
        }
        if(this.workOrderDetails.category_id){
          this.updateForm.category=this.workOrderDetails.category_id;
          this.onCategoryChange(1);
          setTimeout(() => {
            this.workOrderDetails.subcategory_id=data.maintenance_subcategory;
          }, 2000);
        }
        // load inventory items
        this.loadlookup(70, 10, '',this.workOrderDetails.property_code,this.workOrderDetails.unit_code);  
        this.personnel = {
          activeTenant: data.tenant || '-',
          raisedBy: data.createdby || '-',
          responsiblePerson: data.reponsibleperson || '-',
          technician: data.technician || '-',
          vendor: data.vendor || '-',
          vendorTechnician: data.vendorTechnician || data.vendor_technician || 'Not Assigned',
          landlord: data.landlord || '-'
        };
        this.activities =this.auditEvents= res.objResult.activities || [];
        if(this.activities.length>0){
          this.activities_users=[
            ...new Set(this.activities.map(item => item.createdby)),
            "All users"
          ];
        }
        this.comments=res.objResult.chatmessages || [];
        this.attachments=res.objResult.documents || [];
        this.quotations = res.objResult.quotations || [];
        this.inventoryRequests = res.objResult.inventory_requests || res.objResult.inventoryRequests || [];
        this.purchaseRequests = res.objResult.purchase_requests || res.objResult.purchaseRequests || [];
        this.purchaseOrders = res.objResult.purchase_orders || res.objResult.purchaseOrders || [];
        this.workPermits = res.objResult.work_permits || res.objResult.workPermits || [];
        this.dependentWorkOrders = res.objResult.dependent_work_orders || res.objResult.child_work_orders || [];
       
        this.relatedExpanded = {
          cost: true,
          permit: this.workPermits.length > 0,
          inventory: true,
          purchaseRequest: true,
          purchaseOrder: true,
          quote: this.relatedQuoteRows.length > 0,
          dependent: this.dependentWorkOrders.length > 0
        };
        this.applyDemoFallbacks();
      },
      error: (err) => {
        console.error('Error loading work order details:', err);
        this.applyDemoFallbacks(true);
      }
    });
  }
  get gettechnicianassigntime():string{
    return this.activities.filter((item:any)=>item.status_id==214)[0]?.created_date ?? '';
    return "";
  }
  get getresolvetime():string{
    return this.activities.filter((item:any)=>item.status_id==207)[0]?.created_date ?? '';
    return "";
  }
  getIRApprovals():any{
    return JSON.parse(this.ir_details.approval_dtls) ?? [];
  }
  get getCompletedTasks(): number {
    return this.tasks?.filter((item:any)=>item.done).length ?? 0;
  }
   
  getAssetSpaces() { 
    this.assetspacesOptions = [];
    this.taskForm.asset="";
    if (this.workOrderDetails.property_code && this.workOrderDetails.unit_code) {
       this.loadlookup(this.taskForm.assetKind=="Asset" ? 18: 70, 9, '',this.workOrderDetails.property_code,this.workOrderDetails.unit_code); 
    }
  }
  /** Fill blank dashes / empty panels with sample data for UI preview (frontend-only). */
  applyDemoFallbacks(forceFull = false): void {
    const blank = (v: any) => {
      const s = String(v ?? '').trim();
      return !s || s === '-' || s === '—' || s === 'Not Assigned' || s === 'Not assigned';
    };

    if (forceFull || blank(this.workOrderDetails?.title)) {
      this.workOrderDetails = {
        id: this.workOrderId || '119518',
        title: 'Al Hattan Tower - Project / Flat - 801',
        priority: 'Medium',
        category: 'Project Workflow',
        site: 'Al Barsha 1',
        building: 'Hatan Tower',
        asset: 'Flat - 801',
        due_date: '22 Nov 2026, 11:56 AM',
        subcategory: 'Project Workflow',
        createdDate: '17 Nov 2026, 11:56 AM',
        lastUpdated: '17 Nov 2026, 11:56 AM',
        status_nm: this.workOrderDetails?.status_nm || 'Open',
        closingStatus: this.workOrderDetails?.closingStatus || 'Open',
        updatestatusid: this.workOrderDetails?.updatestatusid ?? 1,
        visiting_slot: 'Morning · 09:00–12:00',
        estimation: '4 hours',
        description: 'Al Hattan Tower - Project / Flat - 801',
        watchman: 'Ahmed Hassan',
        workOrderType: 'Reactive / Corrective',
        maintenanceType: 'Reactive'
      };
    } else {
      if (blank(this.workOrderDetails.watchman)) this.workOrderDetails.watchman = 'Ahmed Hassan';
      if (blank(this.workOrderDetails.workOrderType)) this.workOrderDetails.workOrderType = 'Reactive / Corrective';
      if (blank(this.workOrderDetails.maintenanceType)) this.workOrderDetails.maintenanceType = 'Reactive';
      if (blank(this.workOrderDetails.subcategory)) this.workOrderDetails.subcategory = this.workOrderDetails.category || 'Project Workflow';
      if (blank(this.workOrderDetails.asset)) this.workOrderDetails.asset = this.workOrderDetails.building || 'Flat - 801';
      if (blank(this.workOrderDetails.estimation)) this.workOrderDetails.estimation = '4 hours';
      if (blank(this.workOrderDetails.visiting_slot)) this.workOrderDetails.visiting_slot = 'Morning · 09:00–12:00';
    }

    if (blank(this.workOrderDetails.sourceFrom)) this.workOrderDetails.sourceFrom = 'Maintenance App';
    if (blank(this.workOrderDetails.sourceType)) this.workOrderDetails.sourceType = 'Web Work Order';
    if (blank(this.workOrderDetails.beforeWorkPhoto)) this.workOrderDetails.beforeWorkPhoto = '2.png';
    if (blank(this.workOrderDetails.createdTimeExact)) this.workOrderDetails.createdTimeExact = '17/11/2026 11:56';
    if (blank(this.workOrderDetails.modifiedTimeExact)) this.workOrderDetails.modifiedTimeExact = '17/11/2026 12:05';
    if (blank(this.workOrderDetails.responseDueExact)) this.workOrderDetails.responseDueExact = '18/11/2026 11:56';
    if (blank(this.workOrderDetails.dueExact)) this.workOrderDetails.dueExact = '22/11/2026 11:56';
    if (blank(this.workOrderDetails.resolvedExact)) this.workOrderDetails.resolvedExact = '17/11/2026 12:05';
    if (blank(this.workOrderDetails.slaPolicy)) this.workOrderDetails.slaPolicy = 'Corrective Work Order';
    if (blank(this.workOrderDetails.stateFlow)) this.workOrderDetails.stateFlow = 'Sharing Complaints Stateflow';
    if (blank(this.workOrderDetails.teamKind)) this.workOrderDetails.teamKind = this.teamTypeLabel === '—' ? 'Internal' : this.teamTypeLabel;
    if (blank(this.workOrderDetails.openChildOrders)) this.workOrderDetails.openChildOrders = 'No';
    if (blank(this.workOrderDetails.materialRequestRaised)) this.workOrderDetails.materialRequestRaised = 'No';
    if (blank(this.workOrderDetails.materialsAck)) this.workOrderDetails.materialsAck = 'Not Signed';

    // if (blank(this.personnel?.raisedBy)) this.personnel.raisedBy = '';
    // if (blank(this.personnel?.responsiblePerson)) this.personnel.responsiblePerson = '';
    // if (blank(this.personnel?.technician)) this.personnel.technician = '';
    // if (blank(this.personnel?.vendor)) this.personnel.vendor = '-';

    this.actualStart = this.actualStart || '11:58';
    this.actualStartDate = this.actualStartDate || '17 Nov 2026';
    this.actualEnd = this.actualEnd && this.actualEnd !== '--:--' ? this.actualEnd : '13:20';
    this.actualEndDate = this.actualEndDate && this.actualEndDate !== '__/__/____' ? this.actualEndDate : '17 Nov 2026';

    if (!this.comments?.length) {
      // this.comments = [
      //   {
      //     author: 'Prashanth',
      //     role: 'Maintenance Supervisor',
      //     text: 'Tenant reported AC not cooling since morning. Please check compressor and capacitor on arrival.',
      //     when: '17 Nov 2026, 11:58 AM'
      //   },
      //   {
      //     author: 'Karthik R',
      //     role: 'Technician',
      //     text: 'Inspected unit. Run capacitor is bulged — requesting spare from GH Warehouse.',
      //     when: '17 Nov 2026, 12:18 PM',
      //     tag: 'Update'
      //   }
      // ];
    }

    if (!this.attachments?.length) {
      this.attachments = [
        { name: 'before-ac-panel.jpg', size: '1.2 MB', by: 'Karthik R', when: '17 Nov 2026, 12:10 PM' },
        { name: 'capacitor-closeup.jpg', size: '860 KB', by: 'Karthik R', when: '17 Nov 2026, 12:12 PM' }
      ];
    }

    if (!this.activities?.length) {
      this.activities = [
        { notes: 'Work order created', createdby: 'System', created_date: '2026-11-17T11:56:00' },
        { notes: 'Supervisor set to Prashanth', createdby: 'Prashanth', created_date: '2026-11-17T11:58:00' }
      ];
    }

    if (!this.costs?.length) {
      this.costs = [
        {
          id: '#530167',
          detail: 'Items',
          category: 'Materials',
          cost: 1630,
          quantity: 5,
          timestamp: '17 Nov 2026, 12:18 PM',
          modified: '17 Nov 2026, 12:18 PM'
        }
      ];
    }
  }
  updatelineItems():void{
    if(this.activeTab=="Plans"){
      let plans=[];
      plans.push({"items":this.planItems,"tools":this.planTools,"services":this.planServices,"labours":this.planLabors,"misc":this.planMisc});
      this.loadlookup(120, 1, '', this.workOrderId, JSON.stringify(plans)); 
    }
    if(this.activeTab=="Actuals"){
      let actuals=[];
      actuals.push({"items":this.actualItems,"tools":this.actualTools,"services":this.actualServices,"labours":this.actualLabors,"misc":this.actualMisc});
      this.loadlookup(120, 2, '', this.workOrderId, JSON.stringify(actuals)); 
    }
  }
  updateworkorder(): void {
    if (this.workOrderDetails.updatestatusid == null || this.workOrderDetails.updatestatusid === '') {
      this.toastr.error(this.translate.instant('web.facility.workOrders.invalidStatusId'));
      return;
    }
    if (!this.updatednotes) {
      this.toastr.error(this.translate.instant('web.facility.workOrders.invalidComments'));
      return;
    }
    this.loadlookup(77, this.workOrderDetails.updatestatusid, '', this.workOrderId, this.updatednotes);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showActionMenu = false;
    this.showStatusDropdown = false;
    this.showInventoryMenu = false;
  }

  goBack(): void {
    if(this.currentUser?.roleCode=="T")
    this.router.navigate(['/t_dashboard']);
  else
     this.router.navigate(['/facility/work-orders']);
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.showStatusDropdown = false;
    this.showActionMenu = false;
  }

  setPlansSubTab(tab: string): void {
    this.plansSubTab = tab;
    this.showInventoryMenu = false;
  }

  setActualsSubTab(tab: string): void {
    this.actualsSubTab = tab;
    this.showActualInventoryMenu = false;
  }

  setFinancialSubTab(tab: 'Quote' | 'Invoice'): void {
    this.financialSubTab = tab;
  }

  setMetricsSlaView(view: 'Active' | 'History'): void {
    this.metricsSlaView = view;
  }

  setHistorySort(sort: 'newest' | 'oldest'): void {
    this.historySort = sort;
  }

  setHistoryFilter(filter: string): void {
    this.historyFilter = filter as typeof this.historyFilter;
  }

  get filteredAuditEvents():any {
    let rows = [...this.auditEvents];
    const q = this.historySearch.trim().toLowerCase();
    if (q) {
      rows = rows.filter(r =>
        r.createdby.toLowerCase().includes(q) ||
        r.new_status.toLowerCase().includes(q) ||
        String(r.from_status || '').toLowerCase().includes(q) ||
        String(r.new_status || '').toLowerCase().includes(q) ||
        String(r.notes || '').toLowerCase().includes(q)
      );
    }
    if (this.historyFilter !== 'All') {
      const map: Record<string, string> = {
        Status: 'status',
        Fields: 'field',
        Uploads: 'upload',
        Material: 'material',
        System: 'system'
      };
      const new_status = map[this.historyFilter];
      rows = rows.filter(r => r.new_status === new_status);
    }
    if (this.historySort === 'oldest') {
      rows = rows.reverse();
    }
    return rows;
  }

  get auditEventCountLabel(): string {
    return `${this.filteredAuditEvents.length} events`;
  }

  toggleFullWorkflow(): void {
    this.showFullWorkflow = !this.showFullWorkflow;
  }

  toggleMoreDetails(): void {
    this.openDetailsModal();
  }

  selectStatus(status: any): void {
    this.workOrderDetails.status_nm = status.name;
    this.workOrderDetails.updatestatusid = status.id;
    this.showStatusDropdown = false;
  }

  openUpdatePanel(event?: Event): void {
    event?.stopPropagation();
    this.seedUpdateForm();
    this.showUpdateModal = true;
    this.showAssignModal = false;
    this.showDetailsModal = false;
    this.showActionMenu = false;
    this.showStatusDropdown = false;
  }

  closeUpdateModal(): void {
    this.showUpdateModal = false;
  }

  openAssignModal(event?: Event): void {
    event?.stopPropagation();
    // const current = this.hasSupervisor ? this.personnel.responsiblePerson : (this.supervisorOptions[0] || '');
    // this.assignForm = {
    //   supervisor: current,
    //   updateSupervisor: current
    // };
    this.showAssignModal = true;
    this.showUpdateModal = false;
    this.showDetailsModal = false;
    this.showUpdatePanel = false;
    this.showActionMenu = false;
    this.showAssignTechnicianModal=false;
    this.showStatusDropdown = false;
  }
  removeFile(index: number): void {
    this.beforeImages.splice(index, 1);
    this.beforeImages.emit(this.beforeImages);
  }
  onFileSelected(event: any, type: 'before' | 'after' | 'video' | 'attachment') {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        if (type === 'before') this.beforeImages.push(files[i]); 
      }
    }
  }

  closeAssignModal(): void {
    this.showAssignModal =this.showChildWorkorderModal=this.showPrintModal =this.showStatusUpdateModal=this.showFeedbackModal =this.showCommentsModal= this.showAssignTechnicianModal=this.showUploadAttachmentModal= this.showStartWorkModal = false; 
  }
  saveStartWork():void{
    if(this.beforeImages.length==0){
      this.toastr.error('Please upload image before work start');
      return;
    }
    this.updateworkorderstatus(this.startWorkForm.currentModel,this.startWorkForm.comments,false,'','');
    
  }
  StatusUpdateAction():void{
    if(this.startWorkForm.comments== null || this.startWorkForm.comments==""){
      this.toastr.error('Please enter comments');
      return;
    }
    this.updateworkorderstatus(100,this.startWorkForm.comments,false,this.startWorkForm.currentModel.toString(),
    this.startWorkForm.currentModel==2 ? 'Closed' :
    this.startWorkForm.currentModel==3 ? 'Re-Open': 
    this.startWorkForm.currentModel==4 ? 'On-Hold': 
    this.startWorkForm.currentModel==5 ? 'Resume': 
    this.startWorkForm.currentModel==1 ? 'Supervisor Approved' : 
    'Supervisor Rejected'); 
  }
  CloseTicket():void{
    if(this.FeedbackForm.comments==null || this.FeedbackForm.comments==""){
      this.toastr.error('Please enter message/comments');
      return;
    }
    this.updateworkorderstatus(379,this.FeedbackForm.comments,false,this.FeedbackForm.rating.toString(),'');
    
  }
  saveAssignModal(): void {
    const name = (this.assignForm.updateSupervisor || this.assignForm.supervisor || '').trim();
    if (!name) {
      this.toastr.error('Supervisor is required');
      return;
    } 
    this.updateworkorderstatus(204,'Assigned Supervisor',false,this.assignForm.supervisor,this.assignForm.updateSupervisor);
    
  }
  saveAssignTechnicianModal(): void {
    const name = (this.assignTechnicianForm.technician || this.assignTechnicianForm.vendor || '').trim();
    if (!name) {
      this.toastr.error('Technician/Vendor is required');
      return;
    } 
    if (this.assignTechnicianForm.comments ==null || this.assignTechnicianForm.comments=="") {
      this.toastr.error('Comments is required');
      return;
    } 
    this.updateworkorderstatus(214,this.assignTechnicianForm.comments,false,this.assignTechnicianForm.technician,this.assignTechnicianForm.vendor);
    
  }

  updateworkorderstatus(statusid:number,comments:string,
    is_update:boolean,assignuser:string,updateUser:string) {
    if((statusid==null || statusid==0) && !is_update){
      this.toastr.error('Invalid Status');
      return;
    }
    let additional_fields =[];
    if(is_update){
      additional_fields.push(
        {'title':this.updateForm.subject,
        'description':this.updateForm.description,
        'maintainence_type':this.updateForm.maintenanceType,
        //'asset_code':this.updateForm.spaceAsset,
        'maintenance_category':this.updateForm.category,
        'maintenance_subcategory':this.updateForm.subcategory,
        'staff_code':this.updateForm.teamStaff,
        'due_date': this.commonService.parseInputDate(this.updateForm.due_date) || '',
        'priority':this.updateForm.priority})
    }
    let requestObject={ 
      status_id: statusid,  
      workorder_code: this.workOrderId,
      comments: comments,
      buffer1:updateUser || '',
      buffer2:assignuser || '',
      userid:this.currentUser?.userId,
      is_update:is_update,
      company_id:this.currentUser?.companyId,
      additional_fields: JSON.stringify(additional_fields) || [],
      clientId:this.currentUser?.clientId
    }
    this.facilityservice.update_workorder_status(requestObject).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult) {
          if(is_update){
            this.showUpdateModal = false;
            this.toastr.success('Work order updated');
          }
          else{
          this.toastr.success(this.translate.instant('web.facility.tickets.msgStatusUpdatedSuccess'));
          }
          this.showUpdateModal =this.showChildWorkorderModal=this.showStatusUpdateModal=this.showCommentsModal=this.showUploadAttachmentModal =this.showFeedbackModal = this.showStartWorkModal=this.showAssignModal=this.showAssignTechnicianModal = false;
          if (statusid == 215 || statusid==207) {
            const uploadTasks: Observable<any>[] = [];

            this.beforeImages.forEach((file: any) => {
              uploadTasks.push(this.uploadFile(file, statusid==215 ?'Before Image' : 'After Image', this.workOrderId));
            });
            if (uploadTasks.length > 0) {
              forkJoin(uploadTasks).subscribe({
                next: () => { 
                  setTimeout(() => {
                    window.location.reload();
                  }, 2000);
                },
                error: (err) => { 
                }
              });
            
            } 
          } 
          else{
            setTimeout(() => {
              window.location.reload();
            }, 2000);
          }
        
        }
        else
          this.toastr.error(res['message']);
      },
      error: (err) => {
        console.error(`Error fetching typeid: 22:`, err);
      }
    });
  }
  uploadFile(file: File, documentType: string, workOrderCode: string): Observable<any> {
    let docTypeInt = 27; // Default to Document (28)
    if (documentType === 'Before Image') docTypeInt = 30;
    else if (documentType === 'After Image') docTypeInt = 29;
    else if (documentType === 'Video') docTypeInt = 28; // Photo
    else if (documentType === 'Attachment') docTypeInt = 28; // Document

    const request = {
      ...this.commonService.commonPayload(),
      code: '',
      entity_id: workOrderCode,
      entity: 'Workorder',
      document_type: docTypeInt,
      document_no: 'DOC-' + Math.floor(Math.random() * 1000000),
      issue_date: new Date().toISOString().substring(0, 10),
      expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
      issuing_authority: 'System',
      share_with_tenants: true,
      status:33,
      share_with_landlords: true
    };
    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(request));
    formData.append('file_path', file);
    return this.portfolioService.saveAttachment(formData);
  }
  openDetailsModal(event?: Event): void {
    event?.stopPropagation();
    this.detailsNav = 'primary';
    this.showDetailsModal = true;
    this.showUpdateModal = false;
    this.showAssignModal = false;
    this.showFeedbackModal =this.showStatusUpdateModal= this.showAssignTechnicianModal=this.showUploadAttachmentModal= this.showCommentsModal = false;
    this.showActionMenu = false;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
  }
  openChildWorkorder(event?: Event): void {
    this.childWorkOrderForm.site=this.locationLine;
    this.childWorkOrderForm.supervisor=this.workOrderDetails.assigned_to;
    this.childWorkOrderForm.technician=this.workOrderDetails.technician_id;
    this.showChildWorkorderModal = true;
  }
  openFeedbackModal(event?: Event): void {
    this.showFeedbackModal = true;
  }
  openStatusUpdateModal(flg:any): void {
    this.showStatusUpdateModal = true;
    this.startWorkForm.currentModel=flg;
  }

  setDetailsNav(key: 'primary' | 'other' | 'sla' | 'procurement'): void {
    this.detailsNav = key;
    const el = document.getElementById(`wo-details-section-${key}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  seedUpdateForm(): void {
    const d = this.workOrderDetails || {};

    // const team = this.hasTechnician
    //   ? `${this.teamTypeLabel === 'External' ? 'External' : 'In-house'} / ${this.personnel.technician}`
    //   : (this.hasSupervisor ? `${this.teamTypeLabel === 'External' ? 'External' : 'In-house'} / ${this.personnel.responsiblePerson}` : '');
    this.updateForm = {
      workOrderType: d.workOrderType && d.workOrderType !== '—' ? String(d.workOrderType).replace(/\s*\/\s*/g, '/') : 'Reactive/Corrective',
      subject: d.title && d.title !== '-' ? d.title : '',
      description: d.description && d.description !== '-' ? d.description : '',
      due_date:d.due_date || '',
      site: this.locationLine !== '-' ? this.locationLine.replace(' · ', ' · ') : '',
      maintenanceType: d.maintenanceType && d.maintenanceType !== '—' ? d.maintenanceType : '',
      spaceAssetKind: 'Asset',
      spaceAsset: d.asset && d.asset !== '-' ? d.asset : '',
      category: d.category_id || '',
      subcategory: d.subcategory_id  || '',
      teamStaff: d.team,
      priority: d.priority && d.priority !== '-' ? d.priority : ''
    };
  }
  createWorkOrder() {
    if(this.childWorkOrderForm.subject== null || this.childWorkOrderForm.subject==""){
      this.toastr.error(this.translate.instant('web.facility.workOrders.invalidTitle'));
      return;
    }
     
    else if(this.childWorkOrderForm.category== null || this.childWorkOrderForm.category==""){
      this.toastr.error(this.translate.instant('web.facility.workOrders.invalidCategory'));
      return;
    }   
    else if(this.childWorkOrderForm.priority== null || this.childWorkOrderForm.priority==""){
      this.toastr.error(this.translate.instant('web.facility.workOrders.invalidPriority'));
      return;
    } 

    const payload = {
      userid: this.currentUser?.userId || 1,
      company_id: this.currentUser?.companyId || 1,
      clientId: this.currentUser?.clientId || "74BB6922",
      source: "web",
      languageid: 1,
      property_code: this.workOrderDetails.property_code || "",
      unit_code: this.workOrderDetails.unit_code || "",
      room_code: "",
      is_from_unit: 1,
      asset_code: "",
      common_area:   "",
      maintenance_category: Number(this.childWorkOrderForm.category) || 0,
      maintenance_subcategory: Number(this.childWorkOrderForm.subcategory) || 0,
      estimation_duration_type:   "",
      estimation_duration:   0,
      code:  "",
      parent_code:this.workOrderId,
      title: this.childWorkOrderForm.subject,
      description: this.childWorkOrderForm.subject,
      priority: this.childWorkOrderForm.priority || "Low",
      due_date:this.commonService.parseInputDate(this.childWorkOrderForm.due_date),
      available_date:this.commonService.parseInputDate(this.childWorkOrderForm.due_date),
      visiting_slot:  0,
      status: 1,
      responsible_user: this.childWorkOrderForm.supervisor || '',
      technician_id:  '',
      vendor_id:'',
      tags: '',
      assigned_to: this.childWorkOrderForm.supervisor
    };

    this.facilityservice.saveWorkOrder(payload).subscribe({
      next: (res: any) => {
        if (res && (res.statusCode == 200 || res.statusCode == "200" || res.isSuccess)) {
          const workOrderCode = res.objResult?.table?.[0]?.code || res.objResult?.code  || ""; 
          const tree = this.router.createUrlTree(['/facility/work-orders/edit', workOrderCode], {
            queryParams: { tab: 'overview' },
          });
          const url = this.router.serializeUrl(tree);
          window.open(url, '_blank', 'noopener,noreferrer');


        } else {
          this.toastr.error(res.message || this.translate.instant('web.facility.workOrders.saveFailed'));
        }
      },
      error: (err: any) => {
         
        this.toastr.error(this.translate.instant('web.facility.workOrders.saveError'));
      }
    });
  }
  saveUpdateModal(): void {
    // Frontend-only: sync visible detail fields; no API contract change.
    if (this.updateForm.subject) {
      if(this.updateForm.category==null || this.updateForm.category==""){
        this.toastr.error('Invalid category');
        return;
      }
      if(this.updateForm.subcategory==null || this.updateForm.subcategory==""){
        this.toastr.error('Invalid subcategory');
        return;
      } 
      else{
        this.updateworkorderstatus(this.workOrderDetails.statusid,'',true,'','');
      }
    }
    
  }

  onNextStep(event?: Event): void {
    event?.stopPropagation();
    if (this.workOrderDetails.statusid==202 || this.workOrderDetails.statusid==203|| this.workOrderDetails.statusid==204) {
      this.assignForm.supervisor=this.workOrderDetails.assigned_to;
      this.assignForm.updateSupervisor=this.workOrderDetails.update_supervisor_code;
      this.openAssignModal(event);
      return;
    }
    this.showUpdatePanel = true;
    this.showStatusDropdown = true;
  }
  assignTechnician(event?: Event): void {
    event?.stopPropagation();
    if (this.workOrderDetails.statusid==214 || this.workOrderDetails.statusid==204) {
      this.assignTechnicianForm.technician=this.workOrderDetails.technician_id;
      this.assignTechnicianForm.vendor=this.workOrderDetails.vendor_id;

      this.showUpdateModal = false;
      this.showDetailsModal = false;
      this.showUpdatePanel = false;
      this.showActionMenu = false; 
      this.showStatusDropdown = false;
      this.showAssignTechnicianModal = true; 
    }
    
  }

  openTaskModal(event?: Event): void {
    event?.stopPropagation();
    this.taskForm = {
      name: '',
      description: '',
      criticality: '',
      assetKind: 'Asset',
      asset: '',
      enableInput: false,
      photoMandatory: false
    };
    this.showTaskModal = true;
    this.showSelectItemModal = false;
    this.showUpdateModal = false;
    this.showAssignModal = false;
    this.showDetailsModal = false;
    this.getAssetSpaces();
  }

  closeTaskModal(): void {
    this.showTaskModal = false;
  }

  saveTaskModal(): void {
    const name = this.taskForm.name.trim();
    if (!name) {
      this.toastr.error('Task Name is required');
      return;
    }
    this.tasks = [
      ...this.tasks,
      {
        name,
        description: this.taskForm.description.trim(),
        criticality: this.taskForm.criticality || '—',
        assetKind: this.taskForm.assetKind,
        asset: this.taskForm.asset.trim(),
        enableInput: this.taskForm.enableInput,
        photoMandatory: this.taskForm.photoMandatory,
        done: false
      }
    ];
    this.loadlookup(120, 0, '', this.workOrderId, JSON.stringify(this.tasks));

  }

  private resetAddItemForm(partial?: Partial<typeof this.addItemForm>): void {
    this.addItemForm = {
      itemType: '',
      quantity: '',
      storeroom:'',
      unitPrice: this.planDetailKind === 'Items' ? '0.00' : '0.00',
      durationValue: '0',
      durationUnit: this.planDetailKind === 'Labors' ? 'Hours' : 'Days',
      durationHours: '0',
      durationMinutes: '0',
      category:'',
      description:'',
      skill: '',
      ratePerHour: '0.00',
      totalAmount: 'Auto calculated',
      miscName: '',
      miscDescription: '',
      uom: '',
      costType: '',
      totalCost: '0.00',
      ...(partial || {})
    };
  }

  openSelectItemModal(
    event?: Event,
    kind: 'Items' | 'Tools' | 'Services' | 'Labors' = 'Items',
    target: 'Plans' | 'Actuals' = 'Plans'
  ): void {
    event?.stopPropagation();
    this.catalogTarget = target;
    this.planCatalogKind = kind;
    this.planDetailKind = kind;
    this.itemSearch = '';
    this.itemPage = 1;
    const catalog = this.activePlanCatalog;
    if (!catalog.some((r:any) => r.code === this.selectedItemId)) {
      this.selectedItemId = catalog[0]?.id || '';
    }
    this.showSelectItemModal = true;
    this.showAddItemModal = false;
    this.showTaskModal = false;
    this.showUpdateModal = false;
    this.showAssignModal = false;
    this.showDetailsModal = false;
    this.showInventoryMenu = false;
    this.showActualInventoryMenu = false;
  }

  closeSelectItemModal(): void {
    this.showSelectItemModal = false;
  }

  selectCatalogItem(row: any): void { 
    this.selectedItemId = row.code;
  }

  confirmSelectItem(): void {
    const row = this.activePlanCatalog.find((r:any) => r.code === this.selectedItemId);
    if (!row) {
      this.toastr.error(`Select a ${this.planCatalogKind === 'Labors' ? 'craft' : this.planCatalogKind.slice(0, -1).toLowerCase()} first`);
      return;
    }
    this.planDetailKind = this.planCatalogKind;
    this.resetAddItemForm({
      itemType: row.name,
      storeroom:row.storeroom,
      description:row.description,
      unitPrice: this.planCatalogKind === 'Items' ? '0' : (this.planCatalogKind === 'Services' ? '' : '0.00')
    });
    this.showSelectItemModal = false;
    this.showAddItemModal = true;
  }

  backToSelectItems(event?: Event): void {
    event?.stopPropagation();
    if (this.planDetailKind === 'Misc') {
      this.closeAddItemModal();
      return;
    }
    this.showAddItemModal = false;
    this.showSelectItemModal = true;
  }

  closeAddItemModal(): void {
    this.showAddItemModal = false;
  }

  openAddItemFromCatalog(event?: Event): void {
    event?.stopPropagation();
    this.showAddItemModal = false;
    this.openSelectItemModal(event, this.planCatalogKind, this.catalogTarget);
  }

  openMiscCostModal(event?: Event, target: 'Plans' | 'Actuals' = 'Plans'): void {
    event?.stopPropagation();
    this.catalogTarget = target;
    this.planDetailKind = 'Misc';
    this.resetAddItemForm({
      quantity: '0',
      unitPrice: '0.00',
      totalCost: '0.00'
    });
    this.showAddItemModal = true;
    this.showSelectItemModal = false;
    this.showTaskModal = false;
    this.showUpdateModal = false;
    this.showAssignModal = false;
    this.showDetailsModal = false;
    this.showInventoryMenu = false;
    this.showActualInventoryMenu = false;
  }

  private upsertPlanRow<T extends { id: string }>(list: T[], next: T): T[] {
    const idx = list.findIndex(p => p.id === next.id);
    if (idx >= 0) {
      const copy = [...list];
      copy[idx] = next;
      return copy;
    }
    return [...list, next];
  }

  saveAddItem(): void {
    if (this.planDetailKind === 'Misc') {
      this.saveMiscCost();
      return;
    }

    const qty = String(this.addItemForm.quantity || '').trim();
    if (!this.addItemForm.itemType.trim()) {
      this.toastr.error(`${this.planTypeFieldLabel} is required`);
      return;
    }
    if (!qty) {
      this.toastr.error('Quantity is required');
      return;
    }
    if (this.planDetailKind === 'Labors' && !String(this.addItemForm.ratePerHour || '').trim()) {
      this.toastr.error('Rate per Hour is required');
      return;
    }

    if (this.catalogTarget === 'Actuals') {
      this.saveActualRow(qty);
      return;
    }

    const row = this.activePlanCatalog.find((r:any) => r.id === this.selectedItemId) || {
      id: this.selectedItemId || `#${Date.now()}`,
      name: this.addItemForm.itemType,
      description: this.addItemForm.description,
      category: this.addItemForm.category,
      qty: '—'
    };

    if (this.planDetailKind === 'Tools') {
      this.planTools = this.upsertPlanRow(this.planTools, {
        ...row,
        name: this.addItemForm.itemType,
        description:row.description,
        qty,
        storeroom: this.addItemForm.storeroom || '—'
      });
      this.plansSubTab = 'Tools';
      this.showAddItemModal = false;
      this.toastr.success('Tool added to plan');
      return;
    }

    if (this.planDetailKind === 'Services') {
      const duration = `${this.addItemForm.durationValue || '0'} ${this.addItemForm.durationUnit || 'Days'} · ${this.addItemForm.durationHours || '0'} hrs`;
      this.planServices = this.upsertPlanRow(this.planServices, {
        ...row,
        name: this.addItemForm.itemType,
        qty,
        unitPrice: this.addItemForm.unitPrice || '0.00',
        duration,
        totalCost:this.servicesTotalAmountDisplay
      });
      this.plansSubTab = 'Services';
      this.showAddItemModal = false;
      this.toastr.success('Service added to plan');
      return;
    }

    if (this.planDetailKind === 'Labors') {
      this.planLabors = this.upsertPlanRow(this.planLabors, {
        ...row,
        name: this.addItemForm.itemType,
        qty,
        skill: this.addItemForm.skill || '—',
        description:row.description,
        rate: this.addItemForm.ratePerHour || '0.00',
        totalCost: this.laborTotalAmountDisplay
      });
      this.plansSubTab = 'Labors';
      this.showAddItemModal = false;
      this.toastr.success('Labor added to plan');
      return;
    }

    this.planItems = this.upsertPlanRow(this.planItems, {
      ...row,
      name: this.addItemForm.itemType,
      qty,
      catetory:row.category_name,
      storeroom: this.addItemForm.storeroom || '—',
      unitPrice: this.addItemForm.unitPrice || '0.00',
      totalCost: this.itemsTotalAmountDisplay
    });
    this.plansSubTab = 'Items';
    this.showAddItemModal = false;
    this.toastr.success('Item added to plan');
  }

  private saveActualRow(qty: string): void {
    const unitPrice = this.planDetailKind === 'Labors'
      ? (this.addItemForm.ratePerHour || '0.00')
      : (this.addItemForm.unitPrice || '0.00');
    const qtyNum = Number(String(qty).replace(/[^0-9.-]/g, '')) || 0;
    const priceNum = Number(String(unitPrice).replace(/[^0-9.-]/g, '')) || 0;
    const total = this.planDetailKind === 'Labors'
      ? this.laborTotalAmountDisplay
      : (qtyNum * priceNum).toFixed(2);
    const next = {
      id: this.selectedItemId || `#${Date.now()}`,
      name: this.addItemForm.itemType,
      storeroom: this.addItemForm.storeroom || (this.planDetailKind === 'Items' || this.planDetailKind === 'Tools' ? '—' : '—'),
      state: 'Use',
      qty,
      unitPrice: unitPrice || '0.00',
      total: total === 'Auto calculated' ? '0.00' : total
    };

    if (this.planDetailKind === 'Tools') {
      this.actualTools = this.upsertPlanRow(this.actualTools, next);
      this.actualsSubTab = 'Tools';
      this.activeTab = 'Actuals';
      this.showAddItemModal = false;
      this.toastr.success('Tool added to actuals');
      return;
    }
    if (this.planDetailKind === 'Services') {
      this.actualServices = this.upsertPlanRow(this.actualServices, next);
      this.actualsSubTab = 'Services';
      this.activeTab = 'Actuals';
      this.showAddItemModal = false;
      this.toastr.success('Service added to actuals');
      return;
    }
    if (this.planDetailKind === 'Labors') {
      this.actualLabors = this.upsertPlanRow(this.actualLabors, next);
      this.actualsSubTab = 'Labors';
      this.activeTab = 'Actuals';
      this.showAddItemModal = false;
      this.toastr.success('Labor added to actuals');
      return;
    }

    this.actualItems = this.upsertPlanRow(this.actualItems, next);
    this.actualsSubTab = 'Items';
    this.activeTab = 'Actuals';
    this.showAddItemModal = false;
    this.toastr.success('Item added to actuals');
  }

  private saveMiscCost(): void {
    const name = String(this.addItemForm.miscName || '').trim();
    const qty = String(this.addItemForm.quantity || '').trim();
    const unitPrice = String(this.addItemForm.unitPrice || '').trim();
    const costType = String(this.addItemForm.costType || '').trim();
    if (!name) {
      this.toastr.error('Name is required');
      return;
    }
    if (!unitPrice) {
      this.toastr.error('Unit Price is required');
      return;
    }
    if (!qty) {
      this.toastr.error('Quantity is required');
      return;
    }
    if (!costType) {
      this.toastr.error('Cost Type is required');
      return;
    }
    if (this.catalogTarget === 'Actuals') {
      const actualNext = {
        id: `#M${Date.now()}`,
        name,
        storeroom: costType,
        state: 'Use',
        qty,
        unitPrice,
        total: this.miscTotalCostDisplay
      };
      this.actualMisc = [...this.actualMisc, actualNext];
      this.actualsSubTab = 'Misc';
      this.activeTab = 'Actuals';
      this.showAddItemModal = false;
      this.toastr.success('Miscellaneous cost added to actuals');
      return;
    }

    const next = {
      id: `#M${Date.now()}`,
      name,
      description: String(this.addItemForm.miscDescription || '').trim() || '—',
      category: costType,
      qty,
      unitPrice,
      uom: this.addItemForm.uom || '—',
      totalCost: this.miscTotalCostDisplay
    };
    this.planMisc = [...this.planMisc, next];
    this.plansSubTab = 'Misc';
    this.showAddItemModal = false;
    this.toastr.success('Miscellaneous cost added to plan');
  }

  onPlansEmptyCta(event?: Event): void {
    switch (this.plansSubTab) {
      case 'Tools':
        this.openSelectItemModal(event, 'Tools', 'Plans');
        return;
      case 'Services':
        this.openSelectItemModal(event, 'Services', 'Plans');
        return;
      case 'Labors':
        this.openSelectItemModal(event, 'Labors', 'Plans');
        return;
      case 'Misc':
        this.openMiscCostModal(event, 'Plans');
        return;
      default:
        this.openSelectItemModal(event, 'Items', 'Plans');
    }
  }

  onActualsSelectCta(event?: Event): void {
    switch (this.actualsSubTab) {
      case 'Tools':
        this.openSelectItemModal(event, 'Tools', 'Actuals');
        return;
      case 'Services':
        this.openSelectItemModal(event, 'Services', 'Actuals');
        return;
      case 'Labors':
        this.openSelectItemModal(event, 'Labors', 'Actuals');
        return;
      case 'Misc':
        this.openMiscCostModal(event, 'Actuals');
        return;
      default:
        this.openSelectItemModal(event, 'Items', 'Actuals');
    }
  }

  onReturnItems(event?: Event): void {
    event?.stopPropagation();
    this.toastr.info('Return Items coming soon');
  }

  onInventoryMenu(action: 'select' | 'create', event?: Event, target: 'Plans' | 'Actuals' = 'Plans'): void {
    event?.stopPropagation();
    this.showInventoryMenu = false;
    this.showActualInventoryMenu = false;
    if (action === 'select') {
      this.openSelectItemModal(event, 'Items', target);
      return;
    }
    this.onCreateInventoryRequest(event);
  }

  onPauseWork(event?: Event): void {
    event?.stopPropagation();
    this.showUpdatePanel = true;
  }

  

  onWorkOrderAction(action: string): void {
    this.showActionMenu = false;
    if (action === 'edit') {
      this.router.navigate(['/facility/work-orders/edit', this.workOrderId]);
    } else if (action === 'invoice') {
      this.router.navigate(['/accounting/invoices/create']);
    }
    else if(action=="report"){
      this.showPrintModal=true;
    }
  }

  statusChipClass(status?: string): string {
    const value = String(status || '').toLowerCase();
    if (value.includes('hold') || value.includes('pause')) return 'wo-v3-chip wo-v3-chip--warn';
    if (value.includes('technician') || value.includes('awaiting work') || value.includes('work start')) {
      return 'wo-v3-chip wo-v3-chip--warn';
    }
    if (value.includes('progress') || value.includes('started') || value.includes('working') || value === 'open' || value === 'new') {
      return 'wo-v3-chip wo-v3-chip--info';
    }
    if (value.includes('close') || value.includes('resolve') || value.includes('done') || value.includes('complete')) {
      return 'wo-v3-chip wo-v3-chip--success';
    }
    return 'wo-v3-chip wo-v3-chip--info';
  }
  getClosingStatusNextStep(status: string) : string{
    switch (status) {
      case "Resolved":
        return "Resolved - Waiting for Supervisor Approval"
      case "Supervisor Approved":
          return "Resolved - Waiting for Tenant Action" 
      case "Tenant Approved":
          return "Resolved - Waiting for Helpdesk Action" 
        break; 
    } 
    return status;
  }
  onStartWork(event?: Event): void {
    event?.stopPropagation();
    this.showStartWorkModal = true;
    this.startWorkForm.currentModel=215;
  }
  onResolveWork(event?: Event): void {
    event?.stopPropagation();
    this.showStartWorkModal = true; 
    this.startWorkForm.currentModel=207;
  }
  onAttachment(event?: Event): void {
    event?.stopPropagation();
    this.showUploadAttachmentModal = true;  
  }
  onComment(event?: Event): void {
    event?.stopPropagation();
    this.showCommentsModal = true;  
  }
  saveComments():void {
    if(this.commentsForm.comments==null || this.commentsForm.comments==""){
      this.toastr.error('Please enter comments');
      return;
    }
    let requestObject={ 
      entity: "Workorder",  
      entity_id: this.workOrderId, 
      code:"",
      group_id:"",
      sender_id:this.currentUser?.userId,
      message:this.commentsForm.comments,
      userid:this.currentUser?.userId, 
      company_id:this.currentUser?.companyId, 
      clientId:this.currentUser?.clientId
    }
    this.facilityservice.save_chat_messages(requestObject).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult) {
          this.toastr.success('Successfully added comments');
          this.showUpdateModal =this.showCommentsModal=this.showUploadAttachmentModal = this.showStartWorkModal=this.showAssignModal=this.showAssignTechnicianModal = false;
          setTimeout(() => {
            window.location.reload();
          }, 2000); 
        
        }
        else
          this.toastr.error(res['message']);
      },
      error: (err) => {
        console.error(`Error fetching typeid: 22:`, err);
      }
    });
  }
  UploadAttachment() :void{
    if(this.beforeImages.length==0){
      this.toastr.error('Please upload image before work start');
      return;
    }
    const uploadTasks: Observable<any>[] = [];

    this.beforeImages.forEach((file: any) => {
      uploadTasks.push(this.uploadFile(file,  'Attachment', this.workOrderId));
    });
    if (uploadTasks.length > 0) {
      forkJoin(uploadTasks).subscribe({
        next: () => { 
          this.toastr.show('Successfully uploaded ' +this.beforeImages.length +' file[s]' );
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        },
        error: (err) => { 
        }
      });
    
    }

  }
  onCreateInventoryRequest(event?: Event): void {
    event?.stopPropagation();
    const woId = this.workOrderDetails?.id || this.workOrderId || '';
    this.router.navigate(['/facility/inventory/requests/create',woId]);
  }

  priorityChipClass(priority?: string): string {
    const value = String(priority || '').toLowerCase();
    if (value === 'high' || value === 'emergency' || value === 'critical') return 'wo-v3-chip wo-v3-chip--danger';
    if (value === 'low' || value === 'medium') return 'wo-v3-chip wo-v3-chip--muted';
    return 'wo-v3-chip wo-v3-chip--info';
  }

  initials(name?: string): string {
    if (!name || name === '-') return '--';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  dash(value?: string): string {
    if (!value || value === '-' || value === 'Not Assigned') return '—';
    return value;
  }

  formatMoney(amount: number): string {
    return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  timePart(value?: string): string {
    if (!value || value === '-') return '--:--';
    const m = String(value).match(/(\d{1,2}:\d{2})/);
    return m ? m[1] : '--:--';
  }

  datePart(value?: string): string {
    if (!value || value === '-') return '__/__/____';
    const cleaned = String(value).replace(/\s+\d{1,2}:\d{2}.*$/, '').trim();
    return cleaned || '__/__/____';
  }
}
