import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SharedTableComponent } from '../../../../shared/components/shared-table/shared-table.component';
import { ColumnMenuComponent } from '../../../../shared/components/column-menu/column-menu.component';
import { PropertiesService } from '../../../portfolio/services/properties.service';
import { CommonService } from '../../../../services/common.service';
import { PortfolioService } from '../../../portfolio/services/portfolio.service';

import { AttachmentsComponent } from '../../../child-tables/attachments/attachments.component';
import { NotesComponent } from '../../../child-tables/notes/notes.component'; 
import { environment } from '../../../../../environments/environment';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';
import { OvExtraFieldsViewComponent } from '../../../../shared/components/ov-extra-fields-view/ov-extra-fields-view.component';
import { ScreenId } from '../../../../shared/config/screen-ids.config';
import { PagePermissionService } from '../../../../shared/services/page-permission.service';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { NgSelectModule } from '@ng-select/ng-select';
import { FacilityService } from '../../facility.service';
import { FlowbiteDatepickerDirective } from '../../../../shared/directives/flowbite-datepicker.directive';
type DetailTab = 'overview' | 'messages' | 'notes';

interface TicketNoteRow {
  id: string;
  subject: string;
  content: string;
  via: string;
  noteDate: string;
  createdBy: string;
  files: string;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule,FlowbiteDatepickerDirective, NgSelectModule,OvExtraFieldsViewComponent, NotesComponent,FormsModule, RouterModule, SharedTableComponent, ColumnMenuComponent, TranslateModule, HasPermissionDirective],
  templateUrl: './ticket-detail.component.html',
  styleUrl: './ticket-detail.component.scss'
})
export class TicketDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router); 
  private commonService = inject(CommonService);
  private commonTabsService = inject(Common_TabsService);
  private portfolioService = inject(PortfolioService);
  private toastr=inject(ToastrService);
  public translate = inject(TranslateService);
  public facilityservice = inject(FacilityService);
  public pagePermissionService = inject(PagePermissionService);
  currentUser = this.commonService.getCurrentUser(); 
  activeTab: DetailTab = 'overview';
  showActionMenu = false;
  showNoteColumns = false;
  showStatusDropdown = false;
  showApprovalModal = false;
  isAccept =false;
  tranfer_documents =true;
  ApprovalModalText:string='';
  approveComments:string='';
  due_date:any='';
  supervisor:any='';
  draftMessage = ''; 
  attachfiles:any=[];
  managerslist:any=[];
  ticketId :any='';
  notesForm: any = {};
  attachmentsForm: any = {};
  tabsList: any[] = [];
  updatednotes:any='';
  statusOptions:any=[];
  ticket :any= {
    title: '',
    id: this.ticketId,
    priority: '',
    status: '',
    statusid: '0',
    leaseId: '',
    property: '',
    unit: '',
    contact: '',
    source: '',
    department: '',
    category: '',
    created: '',
    description: ''
  };

  attachments: any[] = [];

  recentTickets :any=[];

  conversations: { initials: string; name: string; preview: string; time: string; active: boolean }[] = [];

  messages: { from: 'me' | 'them'; initials?: string; name?: string; text: string; meta: string }[] = [];
 
activities:any=[];
  noteRows:any=[];
  ngOnInit() { 
    this.pagePermissionService.loadPagePermissions(ScreenId.Tickets).subscribe();
    this.initializeTabs();
    this.loadlookup(70,6,'statusOptions','','');
    this.loadlookup(2,51,'statusOptions','','');
    this.route.params.subscribe(params => {
      this.ticketId = params['code'];
      if (this.ticketId) {
        this.loadTicketDetails();
      }
    });
  }
  approveRequest(flg:number){
    this.isAccept=false;
    if(flg==1){
    this.ApprovalModalText="Approve";this.isAccept=true;
    }
    if(flg==0)
    this.ApprovalModalText="Reject";
    this.showApprovalModal=true;
  }
  loadTicketDetails() {
    const payload = {
      typeId: 82,
      filterId: 0,
      filterText: this.ticketId,
      filterText1: "",
      userId: this.currentUser?.userId || 1,
      clientId: this.currentUser?.clientId || "74BB6922",
      companyId: this.currentUser?.companyId || 1
    };

    this.commonTabsService.getMasterByType(payload).subscribe({
      next: (res: any) => {
        if (res && res.objResult) {
          const details = res.objResult.ticketdtls || res.objResult.ticketdtls || res.objResult;
          if (Array.isArray(details) && details.length > 0) {
            const data = details[0]; 
             this.ticket ={
              title  : data.title || "", 
              id: data.code,
              priority: data.priority,
              status: this.commonService.getArabicLookupName(data,'status_nm'),
              leaseId: data.active_lease || 'N/A',
              property: data.property,
              workorder_status: data.workorder_status || '-',
              workorder_code: data.workorder_code,
              statusid:data.status,
              unit: data.unitcode,
              contact: data.contact,
              source: this.commonService.getArabicLookupName(data,'source_nm'),
              department:this.commonService.getArabicLookupName(data,'department_nm'),
              category: this.commonService.getArabicLookupName(data,'category_nm'),
              created:this.commonService.formatDateForInput(data.created_date),
              description: data.description || '',
              property_code:data.property_code,
              unit_code:data.unit_code,
              contact_code:data.contact_code
             };
            
          }
 
          this.attachfiles=res.objResult.documents || [];
          this.noteRows =res.objResult.notes || []
          this.activities=res.objResult.activities; 
          this.recentTickets=res.objResult.recentickets;
         this.initializeTabs();
         this.initChatThread();
        }
      },
      error: (err: any) => console.error("Error loading work order details:", err)
    });
  } 
  initializeTabs() {
    this.tabsList = [
      {
        key: 'overview',
        label: 'web.facility.tickets.overview',
        layout: 'content',
        data: []
      },
      {
        key: 'messages',
        label: 'web.facility.workOrders.tabMessages',
        layout: 'content',
        data: []
      },
      {
        key: 'notes',
        label: 'web.common.lblNotes',
        entity: 'Tickets',
        entity_id: this.ticketId,
        data: this.noteRows || [],
        totalRecords: (this.noteRows || []).length,
        loading: false,
        hasActions: true,
        addButtonText: 'Notes',
        form: this.notesForm,
        popupType: 'notes'
      } 
    ];
  } 
  ApproveRejectTicket() {
    if(this.approveComments==null || this.approveComments==""){
      this.toastr.error(this.translate.instant('web.facility.tickets.invalidComments'));
      return;
    }
    let requestObject={ 
      status_id: this.isAccept ? 337 : 336,
      is_accept:this.isAccept,
      transfer_attachments:this.tranfer_documents,
      ticket_code: this.ticketId,
      comments: this.approveComments,
      due_date:this.commonService.parseInputDate(this.due_date) || '',
      supervisor_code:this.supervisor || '',
      userid:this.currentUser?.userId,
      company_id:this.currentUser?.companyId,
      clientId:this.currentUser?.clientId
    }
    this.facilityservice.accept_reject_ticket(requestObject).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult) {
          this.toastr.success(this.translate.instant('web.facility.tickets.msgStatusUpdatedSuccess'));
          this.showApprovalModal=false;  
          setTimeout(() => {
            this.router.navigate(['/facility/tickets']);
          }, 2000);
        }
        else
          this.toastr.error(this.translate.instant('web.common.lblNoRecordsFound'));
      },
      error: (err) => {
        console.error(`Error fetching typeid: 22:`, err);
      }
    });
  }
  loadlookup(typeId: number, filterId: number, targetProperty: string, filterText: string, filterText1: string) {
    this.commonTabsService.getMasterByType({
      typeId: typeId,
      filterId: filterId,
      filterText: filterText,
      filterText1: filterText1
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult) {
          if(typeId==83){
            this.toastr.success(this.translate.instant('web.facility.tickets.msgStatusUpdatedSuccess'));
            setTimeout(() => {
              window.location.reload();
            }, 5000);
          }
          else if (typeId==70){
            let managers=res.objResult.table.filter((item:any)=> item.role_type=="M");
            this.managerslist=managers;
          }
          else
            (this as any)[targetProperty] = res.objResult.table || [];
        }
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }
  updateticketstaus(){
    if(this.ticket.statusid==null || this.ticket.statusid==""){
      this.toastr.error(this.translate.instant('web.facility.tickets.invalidStatusId'));
      return;
     }
    if(this.updatednotes==null || this.updatednotes==""){
      this.toastr.error(this.translate.instant('web.facility.tickets.invalidComments'));
      return;
    }
    else{
      this.loadlookup(83,this.ticket.statusid,'',this.ticketId,this.updatednotes);
    }
  }
  selectStatus(status: any): void {
    this.showStatusDropdown = false;
    this.ticket.statusid = status.id; 
    this.ticket.status = status.name; 
  }
  setTab(tab: DetailTab): void {
    this.activeTab = tab;
    this.showActionMenu = false;
    this.showNoteColumns = false;
    this.showStatusDropdown = false;
  }
  get selectedTab(): any {
    return this.tabsList.find(t => t.key === this.activeTab);
  }
  goBack(): void {
    this.router.navigate(['/facility/tickets']);
  }

  goEdit(): void {
    this.router.navigate(['/facility/tickets/edit',this.ticketId]);
  }

  statusClass(status: string): string {
    switch (status) {
      case 'New':
      case 'Open':
        return 'td-chip td-chip--primary';
      case 'Approved':
      case 'Assigned':
      case 'Accepted':
          return 'td-chip td-chip--success-soft';
      case 'Rejected':
        return 'td-chip td-chip--danger-soft';
      case 'Closed':
        return 'td-chip td-chip--success-soft';
      default:
        return 'td-chip td-chip--soft';
    }
  }

  private getChatStorageKey(): string {
    return this.ticketId ? `ticket_chat_messages_${this.ticketId}` : 'ticket_chat_messages_default';
  }

  private getInitials(name: string): string {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'TC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  initChatThread(): void {
    try {
      const saved = localStorage.getItem(this.getChatStorageKey());
      this.messages = saved ? JSON.parse(saved) : [];
    } catch {
      this.messages = [];
    }
    const contactName = this.ticket?.contact || 'Ticket Contact';
    const lastMsg = this.messages[this.messages.length - 1];
    this.conversations = [{
      initials: this.getInitials(contactName),
      name: contactName,
      preview: lastMsg ? lastMsg.text : 'No messages yet',
      time: lastMsg ? (lastMsg.meta.split('·')[1]?.trim() || '') : '',
      active: true
    }];
  }

  sendMessage(): void {
    const text = this.draftMessage.trim();
    if (!text) {
      return;
    }
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.messages.push({
      from: 'me',
      text,
      meta: `You · ${timeLabel}`
    });
    if (this.conversations.length > 0) {
      this.conversations[0].preview = text;
      this.conversations[0].time = timeLabel;
    }
    this.draftMessage = '';
    try {
      localStorage.setItem(this.getChatStorageKey(), JSON.stringify(this.messages));
    } catch {}
    const user = this.commonService.getCurrentUser();
    const nowIso = now.toISOString();
    this.portfolioService.saveChatMessage({
      userid: Number(user?.userId) || 1,
      company_id: Number(user?.companyId) || 1,
      clientId: user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      entity: 'Tickets',
      code: '',
      entity_id: String(this.ticketId || ''),
      group_id: '0',
      sender_id: Number(user?.userId) || 1,
      receiver_id: 1,
      message: text,
      send_on: nowIso,
      read_on: nowIso,
      edited_on: nowIso
    }).subscribe({
      error: (err) => console.error('Error saving ticket chat message:', err)
    });
  }
 
  @HostListener('document:click')
  onDocClick(): void {
    this.showActionMenu = false; 
    this.showStatusDropdown = false;
  }
}
