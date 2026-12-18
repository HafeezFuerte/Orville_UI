import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { TranslateService,TranslateModule } from '@ngx-translate/core';
import { CommonService } from '../../../../services/common.service';
import { FlowbiteDatepickerDirective } from '../../../../shared/directives/flowbite-datepicker.directive';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import {FacilityService} from '../../facility.service'
import { FileUploadComponent } from '../../../../shared/components/file-upload/file-upload.component';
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
  imports: [CommonModule,FileUploadComponent,TranslateModule, FormsModule,FlowbiteDatepickerDirective, RouterModule, NgSelectModule],
  templateUrl: './create-inventory-request.component.html',
  styleUrl: './create-inventory-request.component.scss'
})
export class CreateInventoryRequestComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonService = inject(CommonService); 
  private facilityService = inject(FacilityService);
  private commontabservice = inject(Common_TabsService);
  private toastr = inject(ToastrService);

  currentUser = this.commonService.getCurrentUser();

  kindOptions = ['Item', 'Tool'];
  uomOptions = ['pcs', 'm', 'kg', 'L', 'box'];
  requestedForOptions = ['Storeroom issue', 'Technician use', 'Procurement'];
  storeroomOptions : any =[];//['GH Warehouse', 'Main Storeroom', 'Site Store'];
  siteOptions = ['Test Site', 'Al Barsha 1', 'Hatan Tower'];
  request_dtls :any={};
  workOrderOptions:any = [];
  requestedByOptions:any=[];// = ['Prashanth', 'Karthik R', 'Ahmed Hassan'];
  itemCatalog :any=[] ;
  items :any=[] ;
  tools :any=[] ;
  requestName = '';//Inventory Request from Work Order #118830
  description = '';
  requestedDate = this.commonService.formatDateForInput(new Date().toString());
  requiredDate = '';
  requestedBy = this.currentUser?.userName;
  requestedFor: string | null = null;
  attachments: File[] = [];
  site = '';
  storeroom: string | null = null;
  requestId = '';
  workOrderId :any='';
  requestCode = '';
  hide_submit_button = false;
  workOrderLabel = 'Test work order';
  workorderCategory = '';

  linkedWo = {
    id: '',
    title: '',
    status: '',
    site: '',
    asset: '',
    category: '',
    subcategory: '',
    technician: '',
    pauseComment: ''
  };

  updateWoStatus = true;
  notifyStoreroom = true;
  urgentRequest = false;

  lines:any=[];
  //  LineItemDraft[] = [
  //   { kind: 'Item', name: 'LED panel light 600×600, 40 W', availableQty: 12, qty: 1, uom: 'pcs' },
  //   { kind: 'Item', name: 'LED driver 40 W', availableQty: 0, qty: 1, uom: 'pcs' },
  //   { kind: 'Tool', name: 'Step ladder 6 ft', availableQty: 3, qty: 1, uom: 'pcs' },
  //   { kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' }
  // ];

  ngOnInit(): void { 
    this.route.paramMap.subscribe(params => {
      this.requestCode = params.get('code') ?? '';
      let woId = params.get('wo') || params.get('workOrderId'); 
      this.workOrderId=woId?.toString(); 
      this.loadmasters(127,0,'',this.requestCode);
    });
 
  }
  onFilesSelected(files: File[]): void {
    this.attachments = files;
  }

  getAvailableQty(ev:any,row:any){ 
    row.availableQty= ev.available_qty ??0 ;
  }
  workorderchange(ev:any){ 
    this.workOrderLabel=ev.title;
    this.linkedWo.id=ev.code;
    this.linkedWo.status=ev.status;
    this.linkedWo.category=ev.category;
    this.linkedWo.subcategory=ev.subcategory;
    this.linkedWo.site=ev.unit_code + ' · ' + ev.property;
    this.linkedWo.asset=ev.asste_name;
    this.linkedWo.technician=ev.technician_name
    this.workorderCategory=ev.category;
    this.site=ev.unit_code + ' · ' + ev.property;
    this.linkedWo.pauseComment=ev.latest_comments;
    this.requestedBy=ev.assigned_to;
    this.requestName=this.requestName.length==0 ? "Inventory Request from Work Order #" + ev.code : this.requestName;
    let workorder_plans=ev.plans ||'';
    if(workorder_plans!='' && this.requestCode==''){
      let planobject=JSON.parse(workorder_plans)[0] || {};
      if(planobject){ 
        const planItems=planobject.items || [];
        planItems.forEach((element:any) => {
          this.lines.push({ kind:"Item" , name: element.id,action:"new",code:'',
            selected_tool:element.name,
            store_name:element.storeroom,
            uom:"-",
            availableQty:this.items.filter((item:any)=>item.code=element.id)[0]?.available_qty ??0,
            qty: element.qty,issued_qty:0,status:"Pending" });
        });
        const toolsItems=planobject.tools || [];
        toolsItems.forEach((element:any) => {
          this.lines.push({ kind:"Tool" , name: element.id,action:"new",code:'',
            selected_tool:element.name,
            store_name:element.storeroom,
            uom:"-",
            availableQty:this.tools.filter((item:any)=>item.code=element.id)[0]?.available_qty ??0,
            qty: element.qty,issued_qty:0,status:"Pending" });
        });
      }
    }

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
          this.request_dtls=res.objResult.request_dtls[0] || {}; 
          if (typeId == 127) {
            if(res.objResult.invoice_no && this.requestCode==''){
              this.requestId=res.objResult.invoice_no[0].ir_no
            } 
            this.requestedByOptions = res.objResult.technicians || []; 
            this.workOrderOptions=res.objResult.workorders || [];
            this.storeroomOptions=res.objResult.storerooms || [];
            this.items=res.objResult.items || [];
            this.tools=res.objResult.tools || [];

            if(res.objResult.line_items!=undefined && res.objResult.line_items.length>0){
            res.objResult.line_items.forEach((element:any) => {
              this.lines.push({ kind: element.entity, name: element.entity_code, availableQty: element.available_qty,
                 qty: element.requested_qty, uom: element.uom,action:'edit',code:element.code });
            });
          }
            if(this.request_dtls!=null && this.request_dtls.code!=null)
            {
              this.requestId=this.request_dtls?.request_id;
              this.requestName=this.request_dtls?.name;
              this.description=this.request_dtls?.description;
              this.requestedDate=this.commonService.formatDateForInput(this.request_dtls?.requested_date);
              this.requiredDate=this.commonService.formatDateForInput(this.request_dtls?.required_date);
              this.workOrderId=this.request_dtls?.workorder_code;
              this.storeroom=this.request_dtls?.store_code;
              this.requestedBy=this.request_dtls?.request_by;
              this.requestedFor=this.request_dtls?.requested_for;
              this.updateWoStatus=this.request_dtls?.is_update_work_order_status;
              this.notifyStoreroom=this.request_dtls?.is_notify_store_keeper;
              this.urgentRequest=this.request_dtls?.is_urgent_request;
              if(this.request_dtls.status!=407 && this.request_dtls.status!=408){
                this.hide_submit_button=true;
              }
            }

            if(this.workOrderId){ 
              let woDtls=this.workOrderOptions.filter((item:any)=>item.code==this.workOrderId);
              if(woDtls.length>0){
                this.workorderchange(woDtls[0]);  
              }
            }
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
  goBack(): void {
    // if (window.history.length > 1) {
    //   window.history.back();
    //   return;
    // }
    this.router.navigate(['/facility/inventory/requests']);
  }

  addLine(): void {
    this.lines.push({ action:'new',code:'',kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' });
  }
  get filteredLines() {
    return this.lines.filter((x:any) => x.action !== 'delete');
  }
  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      this.lines[0] = { kind: 'Item', name: '', availableQty: null, qty: 0, uom: '' };
      return;
    }
    this.lines[index].action='delete';
    //this.lines.splice(index, 1);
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
    if (!this.workOrderId) {
      this.toastr.warning('Workorder is required');
      return;
    }
    if (!this.storeroom) {
      this.toastr.warning('Storeroom is required');
      return;
    }
    if (this.lines.length == 0) {
      this.toastr.warning('Invalid line items');
      return;
    }
    const emptyRows = this.filteredLines
      .map((item: any, index: any) => ({ ...item, rowNo: index + 1 }))
      .filter((item: any) => Number(item.qty) === 0);

    if (emptyRows.length > 0) {
      const message = emptyRows
        .map((item: any) => `Row ${item.rowNo}: ${item.kind} - ${item.name}`)
        .join('\n');

      this.toastr.warning('Please enter quantity for the following rows:\n\n' + message);
      return;
    }

    const request = {
      userid: this.currentUser?.userId || 1,
      company_id: this.currentUser?.companyId || 1,
      clientId: this.currentUser?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.requestCode || '', 
      request_id: this.requestId|| '',
      name:this.requestName || '',
      description:this.description || '',
      request_by: this.requestedBy, 
      request_for: this.requestedFor, 
      workorder_code:this.workOrderId,
      store_code:this.storeroom, 
      required_date:this.commonService.parseInputDate(this.requiredDate) , 
      is_update_workorder_status: this.updateWoStatus || '',
      is_notify_storekeeper: this.notifyStoreroom || '',
      urgent_request:this.urgentRequest ,
      file_paths: '',
      line_Items: this.lines 
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(request));
    this.attachments.forEach(file => {
      formData.append('file_paths', file);
    });

    this.facilityService.saveInventoryRequest(formData).subscribe({
      next: (res) => {
        if (res && (res.statusCode === 200 || res.statusCode === '200' || res.isSuccess)) { 

          let msg = res.message || 'Inventory request saved successfully';
          if (!msg || msg.trim() === 'LBL_SUCCESS' || msg.toUpperCase().includes('LBL_SUCCESS')) {
            msg = 'Success';
          }
          this.toastr.success(msg);
          this.goBack();
        } else {
          let msg = res.message || 'Failed to save inventory request';
          if (msg.includes('LBL_')) msg = 'Failed to save inventory request';
          this.toastr.error(msg);
        }
      },
      error: (err) => {
        console.error('Error saving inventory request:', err);
        this.toastr.error('An error occurred while saving the inventory request');
      }
    });
    
  }
}
