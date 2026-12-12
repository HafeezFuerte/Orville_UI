import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageEvent } from '@angular/material/paginator'; 
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthPayload } from '../../../common/store/login-auth-params/auth.models';
import { CommonService } from '../../../../services/common.service';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { Common_TabsService } from '../../../portfolio/services/common_tabs.service';  
@Component({
  selector: 'app-workorder-print',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './work-order-print.component.html',
  styleUrls: ['./work-order-print.component.scss']
})
export class WorkOrderPrintComponent {
  inventoryitemForm: any = [];
  data: any = [];
  /** Loading state indicator */
  loading: boolean = false;

  /** Custom message when no records are found */
  emptyMessage: string = 'web.common.lblNoRecordsFound';
  
  searchQuery: string = '';
  pageSize: number = 5;
  @Input() workorderInfo: any = {};
  @Input() attachments: any = [];
  @Input() comments: any = [];
  /** Current page index */
  pageIndex: number = 1;

  /** Flag to show/hide the action column */
  hasActions: boolean = false;

  /** Event emitted when pagination changes */
  pageChange = new EventEmitter<PageEvent>();


  notify_edit_action = new EventEmitter<string>();
  /** 
   * A reference to the ng-template passed from the parent component 
   * Example: <ng-template #actionTemplate let-row="row"> ... </ng-template>
   */
  @ContentChild('actionTemplate') actionTemplate!: TemplateRef<any>;
  showModal = false;
  deleteModal = false;
  selectedNote: any = {}; 
  /** Reference for a custom column template */
  @Input() colTemplateName: string = '';
  @Input() customColTemplate?: TemplateRef<any>;
  @ContentChild('colTemplate') colTemplate!: TemplateRef<any>;

  /** Reference for a custom header template */
  @ContentChild('headerTemplate') headerTemplate!: TemplateRef<any>;

  /** Reference for a custom empty state template */
  @ContentChild('emptyTemplate') emptyTemplate!: TemplateRef<any>;
  currentUser: AuthPayload | null = null;
  constructor(
    private route: ActivatedRoute,
    private store: Store,
    private commonService: CommonService,
    private common_TabsService: Common_TabsService,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private translate: TranslateService) {

  }

  validateForm(form: FormGroup, fieldLabels: { [key: string]: string }): boolean {
    const errors: string[] = [];
    Object.keys(fieldLabels).forEach(controlName => {
      const control = form.get(controlName);
      if (control?.invalid) {
        errors.push(`${fieldLabels[controlName]} is required.`);
      }
    });
    if (errors.length > 0) {
      form.markAllAsTouched();
      this.toastr.error(
        errors.join('<br>'),
        'Validation',
        {
          enableHtml: true,
          timeOut: 5000,
          positionClass: 'toast-top-right'
        }
      );
      return false;
    }
    return true;
  }
     
  triggerPrint(): void {
    const printElement = document.querySelector('.printable-workorder-contract-container') || document.querySelector('.printable-lease-receipt-container');
    if (!printElement) {
      window.print();
      return;
    }

    let contentHtml = printElement.outerHTML;
    const origin = window.location.origin;
    contentHtml = contentHtml.replace(/src="\.\/assets\//g, `src="${origin}/assets/`);
    contentHtml = contentHtml.replace(/src="assets\//g, `src="${origin}/assets/`);

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.zIndex = '-9999';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <base href="${origin}/">
            <title>Work Order Id - ${this.workorderInfo.id}</title>
            <style>
              @page { size: A4 portrait; margin: 8mm; }
              body { font-family: Arial, Helvetica, 'Segoe UI', sans-serif; color: #111; background: #fff; margin: 0; padding: 0; }
                            
              /* Main Modal Body */
              .ov-modal__body { width: 100%; overflow-y: auto; max-height: 78vh; padding: 16px; background: #fff; }

              /* Printable Container */
              .printable-workorder-contract-container { width: 100%; margin: 0 auto; background: #fff; color: #333; font-family: Arial, sans-serif; }

              /* Work Order Page */
              .workorder-page { width: 100%; padding: 20px; box-sizing: border-box; background: #fff; }

              /* Header Logo */
              .workorder-header-logos { width: 100%; display: flex; justify-content: flex-start; align-items: flex-start; margin-bottom: 15px; }
              .workorder-logo-center { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; }
              .workorder-logo-center img { width: 32px; height: 32px; object-fit: contain; }
              .workorder-brand-text { font-size: 12px; font-weight: bold; letter-spacing: 3px; margin-top: 5px; }

              /* Title Box */
              .workorder-title-box { width: 100%; margin-bottom: 10px; box-sizing: border-box; border-radius: 4px; }

              /* Work Order Body */
              .workorder-body-box { width: 100%; margin-top: 10px; }

              /* Two Column Layout */
              .workorder-meta-container { display: flex; flex-direction: row; align-items: flex-start; width: 100%; }

              /* Each Column */
              .workorder-title-meta { flex: 1 1 50%; width: 50%; min-width: 0; box-sizing: border-box; }
              .workorder-title-meta p { margin: 5px 0; font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
              .workorder-title-meta strong { font-weight: 600; }

              /* Description */
              .workorder-title-box > .workorder-title-meta { width: 100%; }
              .workorder-title-box > .workorder-title-meta p { margin: 5px 0 10px; }

              /* Print Settings */
              @media print {
                @page { size: A4 portrait; margin: 12mm; }

                html, body { width: 100%; margin: 0 !important; padding: 0 !important; background: #fff !important; }

                .ov-modal__body { width: 100% !important; max-height: none !important; height: auto !important; overflow: visible !important; padding: 0 !important; margin: 0 !important; box-shadow: none !important; border-radius: 0 !important; }

                .printable-workorder-contract-container { width: 100% !important; max-width: 100% !important; margin: 0 auto !important; padding: 0 !important; }

                .workorder-page { width: 100% !important; padding: 0 !important; margin: 0 !important; background: #fff !important; }

                .workorder-title-box { width: 100% !important; padding: 10px 12px !important; margin-bottom: 12px !important; box-sizing: border-box !important; page-break-inside: avoid; break-inside: avoid; }

                .workorder-meta-container { display: flex !important; flex-direction: row !important; align-items: flex-start !important; justify-content: space-between !important; width: 100% !important; gap: 15px !important; margin-bottom: 5px !important; page-break-inside: avoid; break-inside: avoid; }

                .workorder-title-meta { display: block !important; flex: 1 1 50% !important; width: 50% !important; min-width: 0 !important; box-sizing: border-box !important; }

                .workorder-title-meta p { font-size: 11px !important; line-height: 1.5 !important; margin: 3px 0 !important; }

                .workorder-header-logos { margin-bottom: 15px !important; }
                .workorder-logo-center img { width: 55px !important; height: 55px !important; }
                .workorder-brand-text { font-size: 18px !important; }

                .workorder-page-break { page-break-after: always; break-after: page; }
              }

              hr { border-width: 1px; }
              .float-right-strong { float: inline-end; padding-right: 10px; }

              /* Work Order Comments */
              .wo-v3-comment { display: flex; gap: 12px; align-items: flex-start; }
              .wo-v3-comment__body { flex: 1; min-width: 0; }
              .wo-v3-comment__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 4px; font-size: 12px; color: rgb(var(--text-muted)); }
              .wo-v3-comment__meta strong { font-size: 13.5px; font-weight: 700; color: rgb(var(--default-text-color)); }
              .wo-v3-comment__text { margin: 0; font-size: 13.5px; line-height: 1.5; color: rgb(var(--default-text-color)); }

              .wo-avatar { width: 30px; height: 30px; font-size: 11px; }

            </style>
          </head>
          <body>
            ${contentHtml}
          </body>
        </html>
      `);
      doc.close();

      const images = Array.from(doc.querySelectorAll('img'));
      let loaded = 0;
      let printDone = false;

      const runPrintAction = () => {
        if (printDone) return;
        printDone = true;
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 1000);
        }, 200);
      };

      if (images.length === 0) {
        runPrintAction();
      } else {
        images.forEach((img) => {
          if (img.complete && img.naturalHeight !== 0) {
            loaded++;
            if (loaded === images.length) runPrintAction();
          } else {
            img.onload = () => {
              loaded++;
              if (loaded === images.length) runPrintAction();
            };
            img.onerror = () => {
              loaded++;
              if (loaded === images.length) runPrintAction();
            };
          }
        });
        setTimeout(runPrintAction, 1000);
      }
    }
  }
  closePrintModal(){

  }
  initials(name?: string): string {
    if (!name || name === '-') return '--';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  openModal() {
    this.showModal = true;
    
  }
  ngOnInit(): void {
    this.currentUser = this.commonService.getCurrentUser(); 
    this.selectedNote = {};  
    let timedtls=JSON.parse(this.workorderInfo.timedifference) || {};
        if(timedtls){
          this.workorderInfo.timedifference=timedtls.timedifference;
          this.workorderInfo.actualEndDate=this.commonService.formatDateForInput(timedtls.actual_end_date) || '-';
          this.workorderInfo.actualEnd=timedtls.actual_end_time ||'-';
          this.workorderInfo.actualStart=timedtls.actual_start_time ||'-';
          this.workorderInfo.actualStartDate=this.commonService.formatDateForInput(timedtls.actual_start_date) ||'-';
        }
  }
  
  closeModal() {
    this.showModal = this.deleteModal = false;
    this.selectedNote = {};
  } 
  loadMasterDataByType(
    filterId: number,
    filtertext: string = '',
    filterText1: string = '',
  ) {
    this.common_TabsService.getMasterByType({
      typeId: 34,
      filterId,
      filterText: filtertext,
      filterText1: filterText1
    }).subscribe({
      next: res => {
        this.loading = false;
        if (res['statusCode'] != "200") {
          this.loading = false;
          return;
        }
        this.toastr.success("Successfully marked as inactive", "Success");
        this.closeModal();
        this.data = res.objResult.table;
        this.selectedNote = {}; 
      },
      error: console.error
    });
  }
  linkClick(row: any, col: any) {
    window.open(row[col.key], "_blank");
  }
  getredirection_column(row: any, col: any) {
    return row[col.edit_col];
  }
  stripHtml(html: string): string {
    if (!html) {
      return '-';
    }

    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '-';
  }
  getValueWithCurrency(val: any) {
    return this.currentUser?.currencyCode + ' ' + val;
  }
  getStatusClass(status: string) {
    switch (status) {
      case 'Occupied': return 'bg-secondary/10 text-secondary';
      case 'Vacant': return 'bg-danger/10 text-danger';
      case 'Sold': return 'bg-green/10 text-green';
      default: return 'bg-gray-100 text-gray-600';
    }
  }
}
