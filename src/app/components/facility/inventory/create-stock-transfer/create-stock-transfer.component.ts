import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule,ActivatedRoute } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';
import { CommonService } from '../../../../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FlowbiteDatepickerDirective } from '../../../../shared/directives/flowbite-datepicker.directive';
interface TransferLine {
  type: string | null;
  name: string | null;
  qty: string;
}
import { FacilityService } from '../../facility.service';
@Component({
  selector: 'app-create-stock-transfer',
  standalone: true,
  imports: [CommonModule,FlowbiteDatepickerDirective, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './create-stock-transfer.component.html',
  styleUrl: './create-stock-transfer.component.scss'
})
export class CreateStockTransferComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  private facilityService=inject(FacilityService);
  private translate = inject(TranslateService);
  today = new Date();
  showUpdateModal=false;
  minDate: string = '';
  Comments='';
  statusFilter=0;
  subject = '';
  description = '';
  fromStore: string | null = null;
  toStore: string | null = null;
  transferDate = '';
  expectedArrival = '';
  transferredBy: string | null = null;
   user = this.commonService.getCurrentUser();
  storeOptions :any=[];
  statusOptions :any=[];
  transferredByOptions :any=[];// ['Prashanth', 'Ali Raza', 'Pritham', 'Jainul Aabuddin'];
  typeOptions = ['Item', 'Tool'];
  itemOptions :any=[];
  toolOptions :any=[];
  editCode:string='';
  lines:any = [{ entity: 'Item', entity_code: null, qty: '' }];

  ngOnInit(): void {

    const day = String(this.today.getDate()).padStart(2, '0');
  const month = String(this.today.getMonth() + 1).padStart(2, '0');
  const year = this.today.getFullYear(); 

  this.minDate = `${month}/${day}/${year}`;
    this.loadLookup(70,11,'','');
    this.loadLookup(70,10,'','');
    this.loadLookup(70,14,'','');
    this.loadLookup(70,6,'','');
    this.loadLookup(2,61,'','');
    this.route.paramMap.subscribe(params => {
      this.editCode = params.get('code') ?? '';
      this.loadLookup(70,15,this.editCode,''); 
    }); 
  }
  private loadLookup(typeid:number,filterid:number,filterText:string,filterText1:string): void {
    this.commonTabsService
      .getMasterByType({
        typeId: typeid,
        filterId: filterid,
        filterText: filterText,
        filterText1: filterText1
      })
      .subscribe({
        next: (res: any) => { 
          if ((res?.statusCode == 200 || res?.statusCode === '200') && res?.objResult?.table) {
            if(typeid==2 && filterid==61){
              const table = res?.objResult?.table || [];
              this.statusOptions = table;
            }
            if(typeid==70 && filterid==11){
              const table = res?.objResult?.table || [];
              this.storeOptions = table;
            }
            if(typeid==70 && filterid==10){
              const table = res?.objResult?.table || [];
              this.itemOptions = table;
            }
            if(typeid==70 && filterid==14){
              const table = res?.objResult?.table || [];
              this.toolOptions = table;
            }
            if(typeid==134){
              this.toastr.success(
               this.translate.instant('web.inventory.stockTransfers.msgStatusUpdated'),
                'Success'
              );
              setTimeout(() => {
                void this.router.navigate(['/facility/inventory/stock-transfer']);
              }, 2000);
            }
            if(typeid==70 && filterid==6){
              const table = res?.objResult?.table.filter((item:any)=>item.role_type=='S') || [];
              this.transferredByOptions = table;
            }
            if(typeid==70 && filterid==15){
              const detail = res?.objResult?.table || [];
              if(detail){
                this.statusFilter=detail[0].status;
                this.subject=detail[0].request_subject;
                this.description=detail[0].description;
                this.fromStore=detail[0].transfer_from_store;
                this.toStore=detail[0].transfer_to_store;
                this.transferredBy=detail[0].transferred_by;
                this.transferDate=this.commonService.formatDateForInput( detail[0].transfer_date);
                this.expectedArrival=this.commonService.formatDateForInput( detail[0].expected_arrival_date);
                this.lines=JSON.parse(detail[0].line_items);
              }
            }
          }
        },
        error: () => {}
      });
  }
  showStatusModal(){
    this.showUpdateModal=true;
    //this.loadLookup(134,6,'','');
  }
  updateStatus(){
    if (this.statusFilter==0) {
      this.toastr.error('Invalid Status', 'Validation');
      return;
    }
    if (!this.Comments) {
      this.toastr.error('Comments is required', 'Validation');
      return;
    }
    this.showUpdateModal=false;
    this.loadLookup(134,this.statusFilter,this.editCode,this.Comments);
  }
  goBack(): void {
    void this.router.navigate(['/facility/inventory/stock-transfer']);
  } 
  save(): void {
    if (!this.subject.trim()) {
      this.toastr.error('Subject is required', 'Validation');
      return;
    }
    if (!this.fromStore) {
      this.toastr.error('From Store is required', 'Validation');
      return;
    }
    if (!this.toStore) {
      this.toastr.error('To Store is required', 'Validation');
      return;
    }  
    
    const payload = {
      userid: this.user?.userId || 1,
      company_id: this.user?.companyId || 1,
      clientId: this.user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.editCode || '',
      subject: this.subject || '',
      description: this.description || '',
      from_store_code: this.fromStore.trim(),
      to_store_code: this.toStore.trim(),
      transfer_date: this.commonService.parseInputDate(this.transferDate),
      arrival_date: this.commonService.parseInputDate(this.expectedArrival),
      transferred_by: this.transferredBy,
      lineItems: this.lines
    };
 
    this.facilityService.saveStockTransfers(payload).subscribe({
      next: (res: any) => {
     
        if (res?.statusCode == 200 || res?.statusCode === '200') {
          this.toastr.success(
            this.editCode ? 'Stock Transfers updated successfully' : 'Stock Transfers  created successfully',
            'Success'
          );
          this.router.navigate(['/facility/inventory/stock-transfer'])
        } else {
          this.toastr.error(res?.message || 'Failed to save Stock Transfers ', 'Error');
        }
      },
      error: () => {
       
      }
    });
  }
  
  addLine(): void {
    this.lines = [...this.lines, { type: 'Item', name: null, qty: '' }];
  }

  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      this.lines = [{ type: 'Item', name: null, qty: '' }];
      return;
    }
    this.lines = this.lines.filter((_:any, i:any) => i !== index);
  }

  nameOptionsFor(type: string | null): string[] {
    return type === 'Tool' ? this.toolOptions : this.itemOptions;
  }

  namePlaceholder(type: string | null): string {
    return type === 'Tool' ? 'Select tool' : 'Select item';
  }

  onTypeChange(line: TransferLine): void {
    line.name = null;
  }
}
