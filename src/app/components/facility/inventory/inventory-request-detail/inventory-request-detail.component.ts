import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule,FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonService } from '../../../../services/common.service';
import { FacilityService } from '../../facility.service';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr'; 
import { ScreenId } from '../../../../shared/config/screen-ids.config';
import { PagePermissionService } from '../../../../shared/services/page-permission.service';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { AttachmentsComponent } from '../../../child-tables/attachments/attachments.component';
import { NotesComponent } from '../../../child-tables/notes/notes.component'; 
import { TranslateModule, TranslateService } from '@ngx-translate/core';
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
  imports: [CommonModule,AttachmentsComponent,HasPermissionDirective,NotesComponent, FormsModule, RouterModule, TranslateModule],
  templateUrl: './inventory-request-detail.component.html',
  styleUrl: './inventory-request-detail.component.scss'
})
export class InventoryRequestDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute); 
  private commonService = inject(CommonService); 
  private facilityService = inject(FacilityService);
  private commontabservice = inject(Common_TabsService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);
  currentUser = this.commonService.getCurrentUser();
  public pagePermissionService = inject(PagePermissionService);
  requestId = '';
  editCode = '';
  request_dtls :any={};
  notesForm!: FormGroup;
  attachmentsForm!: FormGroup;
  noteData:any=[];
  approvalSteps:any=[];
  approvalUser:any={};
  attachmentData:any=[];
  AttachmentTab={ 
    key: 'Attachments',
      label: 'Attachments',
      entity: 'INVENTORY_REQUESTS',
      entity_id: this.editCode,
      data: this.attachmentData || [],
      totalRecords: (this.attachmentData || []).length,
      loading: false,
      hasActions: true,
      addButtonText: 'Attachments',
      form: this.attachmentsForm,
      popupType: 'attachment'
  }
  NoteTab={ 
    key: 'Notes',
      label: 'Notes',
      entity: 'INVENTORY_REQUESTS',
      entity_id: this.editCode,
      data: this.noteData || [],
      totalRecords: (this.noteData || []).length,
      loading: false,
      hasActions: true,
      addButtonText: 'Notes',
      form: this.notesForm,
      popupType: 'notes'
  }
  linkedWo = {
    id: '',
    title: '',
    address_1: '',
    status: '',
    internal_status: '',
    site: '',
    asset: '',
    category: '',
    subcategory: '',
    technician: '',
    pauseComment: ''
  };
  requestTitle = 'Inventory Request from Work Order #118830';
  locationPin = '';

  statusVariant: IrStatusVariant = 'awaiting-fm';
  showStatusMenu = false;
  showActionMenu = false;

  showApproveModal = false;showDuplicateModal = false;
  showRejectModal = false;
  showLineModal = false;showIssueItemsModal = false;
  selectedLine: any | null = null;

  duplicateComment = '';
  approveComment = '';
  rejectReason = '';

  notesSubTab: 'notes' | 'attachments' = 'notes';
  privateNote = false;
  noteDraft = '';

  // readonly statusOptions: StatusOption[] = [
  //   { key: 'awaiting-fm', label: 'Awaiting FM Coordinator Approval' },
  //   { key: 'awaiting-pm', label: 'Awaiting Procurement Manager Approval' },
  //   { key: 'ready', label: 'Ready for Issuance' }
  // ];
  statusOptions:any =[];

   lineItems:any=[];
   alllineItems:any=[];
  //   LineItemRow[] = [
  //   {
  //     itemId: 'ITM-LED-4060',
  //     name: 'LED panel light 600×600, 40 W',
  //     subline: 'Item · Main Store',
  //     uom: 'pcs',
  //     requested: 1,
  //     available: 12,
  //     issued: 0,
  //     status: 'Pending'
  //   },
  //   {
  //     itemId: 'ITM-DRV-040',
  //     name: 'LED driver 40 W',
  //     subline: 'Item · Main Store',
  //     uom: 'pcs',
  //     requested: 1,
  //     available: 0,
  //     issued: 0,
  //     status: 'Pending',
  //     lowAvailable: true
  //   },
  //   {
  //     itemId: 'TL-LAD-06',
  //     name: 'Step ladder 6 ft',
  //     subline: 'Tool · return after job',
  //     uom: 'pcs',
  //     requested: 1,
  //     available: 3,
  //     issued: 0,
  //     status: 'Pending'
  //   }
  // ];

 activityRows:any=[];
  //  ActivityRow[] = [
  //   {
  //     date: '18-11-2026 16:13',
  //     action: 'Submitted for approval',
  //     by: 'Prashanth',
  //     comment: 'Request raised from WO #118830',
  //     status: 'Submitted'
  //   },
  //   {
  //     date: '18-11-2026 16:13',
  //     action: 'Request created',
  //     by: 'System',
  //     comment: 'Linked to work order #118830',
  //     status: 'Created'
  //   }
  // ];

  ngOnInit(): void { 
    this.pagePermissionService.loadPagePermissions(ScreenId.InventoryRequests).subscribe();
    this.route.paramMap.subscribe(params => {
      this.editCode = params.get('code') ?? ''; 
      this.loadTabs();
      this.loadmasters(127,0,'',this.editCode);
    }); 
  } 
  loadmasters(typeId: number, filterId: number, targetProperty: string, filterText: string) {
    this.commontabservice.getMasterByType({
      typeId: typeId,
      filterId: filterId,
      filterText: filterText,
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult) {
          if (typeId == 127) {  
            this.request_dtls=res.objResult.request_dtls[0] || {}; 
            this.lineItems =this.alllineItems=res.objResult.line_items || [];
             this.activityRows=res.objResult.activities || [];
             this.noteData=res.objResult.notes || [];
             this.approvalUser= res.objResult.approval_dtls[0] || {}
             this.approvalSteps=res.objResult.approval_steps || [];
             if(this.approvalSteps.length>0){
              this.approvalSteps.forEach((element:any) => {
                this.statusOptions.push( { key: element.step,status:element.status,date:element.date, label: (element.status=='current'?'Awaiting ' : element.status=='completed'?' Approved ':' Pending ')+element.description });
              });
             }
             if(this.request_dtls.status==410){
              this.statusOptions.push({ key: 'ready', label: 'Ready for Issuance' });
             }
             this.attachmentData=res.objResult.documents || [];
            if(this.request_dtls?.workorder_code){ 
              let wo_details=JSON.parse(this.request_dtls.wo_details) ?? [];
              if(wo_details.length>0){
                this.workorderchange(wo_details[0]);  
              }
            }
            this.loadTabs();
          } 
          else  if (typeId == 2) {
            (this as any)[targetProperty] = res.objResult.table || []; 
          } 
        }
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }
  get selectedNotesTab(): any {
    return  this.NoteTab;
  }
  get selectedAttachmentTab(): any {
    return  this.AttachmentTab;
  }
  loadTabs(){
    this.AttachmentTab.entity_id= this.editCode;
    this.AttachmentTab.data= this.attachmentData;
    this.NoteTab.entity_id= this.editCode;
    this.NoteTab.data= this.noteData;
  }
    
  workorderchange(ev:any){   
    this.linkedWo.id=ev.code;
    this.linkedWo.status=ev.status; 
    this.linkedWo.address_1=ev.address_1;
    this.linkedWo.internal_status=ev.internal_status;
    this.linkedWo.category=ev.category;
    this.linkedWo.title=ev.title;
    this.linkedWo.subcategory=ev.subcategory;
    this.linkedWo.site=ev.unit_code + ' · ' + ev.property;
    this.linkedWo.asset=ev.asste_name;
    this.linkedWo.technician=ev.technician_name  
    this.linkedWo.pauseComment=ev.latest_comments; 
    

  }
  get statusLabel(): string {
     if(this.request_dtls?.status==407 || this.request_dtls?.status==408)
      return "Submitted - Send for Approval";
    if(this.request_dtls?.status==410)
      return "Ready for Issuance";
      if(this.request_dtls?.status==412)
      return "Issued";
      if(this.request_dtls?.status==411)
      return "Partially Issued";
      if(this.request_dtls?.status==415)
      return "Duplicate";
    return this.statusOptions.find((o:any) => o.status === 'current')?.label ?? '';
  }
  filterLineItem(filterType:string){
    this.lineItems = this.alllineItems.filter((row:any) => {  
      return (row.entity==filterType);
    });
  }
  get bannerTitle(): string {
    return `Status: ${this.statusLabel}`;
  }

  get bannerSubtitle(): string {
    switch (this.request_dtls?.status) {
      case 409:
        return 'IR approval is pending with '+this.statusOptions.find((o:any) => o.status === 'current')?.label +' · since '+this.statusOptions.find((o:any) => o.status === 'current')?.date ;
      case 410:
      case 412:
        return 'All approvals complete — items ready for issuance at Main Store · since '+this.activityRows.filter((item:any)=>item.status_id==410)[0]?.created_date; 
      default:
        return 'All approvals complete — items ready for issuance at Main Store · since ';
    }
  }

  get alertTitle(): string {
    if (this.request_dtls?.status === 410) {
      return 'Ready for issuance';
    } 
    if (this.request_dtls?.status === 412) {
      return 'Items Issued';
    } 
    if (this.request_dtls?.status === 415) {
      return 'Duplicate';
    }
    return this.statusOptions.find((o:any) => o.status === 'current')?.label ?? '';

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
    if (this.request_dtls?.status === 410) {
      return 'Approved quantities are available (where in stock). Issue items to the technician when ready.';
    }
    return this.statusOptions.find((o:any) => o.status === 'current')?.label ?? '';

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
    return this.request_dtls?.status_text;
    return 'Approval pending';
  }

  get stockBadgeSecondary(): string {
    if (this.request_dtls?.status === 410) {
      return 'Main Store keeper';
    }
    return this.statusOptions.find((o:any) => o.status === 'current')?.label ?? '';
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
 

  get statsApproved(): string { 
    return this.approvalSteps.filter((item:any)=>item.status=='completed').length+' of ' + this.approvalSteps.length;
  }

  get statsPendingApproval(): string { 
    return this.approvalSteps.filter((item:any)=>item.status!='completed').length;
  } 
  get totalAvailableQty(): number {
    return this.lineItems.reduce((sum:any, row:any) => sum + row.requested_qty, 0);
  }

  get IssuingButtonText():string{
    const totals = this.lineItems.reduce((acc: any, x: any) => {
      acc.requested_qty += Number(x.requested_qty) || 0;
      acc.issued += Number(x.issued) || 0;
      return acc;
    }, { requested_qty: 0, issued: 0 });


    return totals.requested_qty === totals.issued ? "Confirm" : "Issuing Partial";
  }
  statusPillClass(): string {
    // switch (this.statusVariant) {
    //   case 'ready':
    //     return 'ird-pill ird-pill--success';
    //   case 'awaiting-pm':
    //     return 'ird-pill ird-pill--info';
    //   default:
    //     return 'ird-pill ird-pill--warning';
    // }
    switch (this.request_dtls?.status) {
      case 410: // Approved 
      case 412: // Issued
        return 'ird-pill ird-pill--success';
      case 408: //Draft
      case 407: //Submitted
          return 'ird-pill ird-pill--info';
      case 409: //Approval Pending
        return 'ird-pill ird-pill--info';
      case 413: //Rejected
      case 414: //Cancelled
        return 'ird-pill ird-pill--danger';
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
  openDuplicate(): void {
    this.duplicateComment = '';
    this.showDuplicateModal = true;
  }

  openReject(): void {
    this.rejectReason = '';
    this.showRejectModal = true;
  }
  duplicateRequest(): void {
    if(this.duplicateComment==null || this.duplicateComment==""){
      this.toastr.warning("Invalid Comments");
      return;
    } 
   this.approveReject(this.duplicateComment,133)
  }

  confirmApprove(): void {
    if(this.approveComment==null || this.approveComment==""){
      this.toastr.warning("Invalid Comments");
      return;
    } 
   this.approveReject(this.approveComment,this.request_dtls?.status==408 || this.request_dtls?.status==407 ? 129 : 130)
  }
  approveReject(comments:string,typeid:number){
    this.showRejectModal = this.showApproveModal = false;
    this.commontabservice.getMasterByType({
      typeId: typeid,
      filterId: this.request_dtls?.status,
      filterText: this.editCode,
      filterText1: comments
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult) {
          if(res.objResult.table[0].hasOwnProperty("-100") && 
          res.objResult.table[0]["-100"]!=null && res.objResult.table[0]["-100"]!=""){
            this.toastr.error(res.objResult.table[0]["-100"]);
          }
          else{
          this.toastr.success('IR Status successfully updated');
          setTimeout(() => {
             window.location.reload();
          }, 2000);
        }
        }
        else
          this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
      },
      error: (err) => {
        
      }
    });
  }

  confirmReject(): void { 
    if(this.rejectReason==null || this.rejectReason==""){
      this.toastr.warning("Invalid Comments");
      return;
    }
   this.approveReject(this.rejectReason,131) 
  }
  confirmIssuing(): void { 
    const totals = this.lineItems.reduce((acc: any, x: any) => {
      acc.requested_qty += Number(x.requested_qty) || 0;
      acc.issued += Number(x.issued) || 0;
      return acc;
    }, { requested_qty: 0, issued: 0 });

    this.request_dtls.status=totals.requested_qty === totals.issued ? 412 : 411;
    this.approveReject(JSON.stringify(this.lineItems),132) 
  }

  openLine(row: LineItemRow): void {
    this.selectedLine = row;
    this.showLineModal = true;
  }

  closeModals(): void {
    this.showApproveModal = this.showDuplicateModal= this.showIssueItemsModal= false;
    this.showRejectModal = false;
    this.showLineModal = false;
  }

  onPrimaryCta(): void {
    if (this.statusVariant === 'ready') {
      return;
    }
    this.openApprove();
  }
  onIssueItems(): void {
    if (this.statusVariant === 'ready') {
      return;
    }
    this.showIssueItemsModal=true;
  }
  @HostListener('document:click')
  onDocumentClick(): void {
    this.showStatusMenu = false;
    this.showActionMenu = false;
  }
}