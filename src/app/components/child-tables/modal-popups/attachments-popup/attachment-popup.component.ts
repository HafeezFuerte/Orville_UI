import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FileUploadComponent } from '../../../../shared/components/file-upload/file-upload.component';
import { PortfolioService } from '../../../portfolio/services/portfolio.service';
import { TranslateModule } from '@ngx-translate/core';
import {
  AttachmentFieldOptions,
  AttachmentTypesConfigService,
} from '../../../settings/attachment-types/attachment-types-config.service';

@Component({
  selector: 'app-attachment-popup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FileUploadComponent,
    TranslateModule
  ],
  templateUrl: './attachment-popup.component.html',
  styleUrls: ['./attachment-popup.component.scss']
})
export class AttachmentPopupComponent implements OnInit, OnDestroy {

  @Input({ required: true })
  form!: FormGroup;
  @Output() fileSelected = new EventEmitter<File[]>();
  attachmentStatuses: any = [];
  documentTypes: any = [];
  selectedFieldOptions: AttachmentFieldOptions | null = null;
  readonly todayIso = new Date().toISOString().split('T')[0];

  attachmentFiles: File[] = [];
  private docTypeSub?: Subscription;

  constructor(
    private portfolioService: PortfolioService,
    private attachmentTypesConfig: AttachmentTypesConfigService
  ) {}

  ngOnInit(): void {
    this.loadMasterDataByType(2, 9, 'documentTypes', '', '');
    this.loadMasterDataByType(2, 10, 'attachmentStatuses', '', '');

    const docTypeControl = this.form?.get('documentType');
    this.updateFieldOptions(docTypeControl?.value, false);
    this.docTypeSub = docTypeControl?.valueChanges.subscribe((val) => {
      this.updateFieldOptions(val, true);
    });
  }

  ngOnDestroy(): void {
    this.docTypeSub?.unsubscribe();
  }

  get showDocumentNumber(): boolean {
    return !!this.selectedFieldOptions?.hasNumber;
  }

  get showIssueDate(): boolean {
    return !!this.selectedFieldOptions?.hasIssueDate;
  }

  get showExpiryDate(): boolean {
    return !!this.selectedFieldOptions?.hasExpiryDate;
  }

  get showIssuingAuthority(): boolean {
    return !!this.selectedFieldOptions?.hasIssuingAuthority;
  }

  get allowFutureIssueDate(): boolean {
    return !!this.selectedFieldOptions?.hasFutureIssueDate;
  }

  private updateFieldOptions(docTypeId: unknown, clearHidden: boolean): void {
    const matchedApiType = Array.isArray(this.documentTypes)
      ? this.documentTypes.find((d: any) => String(d?.id) === String(docTypeId))
      : null;

    this.selectedFieldOptions = this.attachmentTypesConfig.getFieldOptionsForDocType(
      docTypeId,
      matchedApiType
    );

    if (!clearHidden || !this.form) {
      return;
    }

    const hiddenPatch: Record<string, string> = {};
    if (!this.showDocumentNumber) hiddenPatch['documentNumber'] = '';
    if (!this.showIssueDate) hiddenPatch['issueDate'] = '';
    if (!this.showExpiryDate) hiddenPatch['expiryDate'] = '';
    if (!this.showIssuingAuthority) hiddenPatch['issuingAuthority'] = '';

    if (Object.keys(hiddenPatch).length > 0) {
      this.form.patchValue(hiddenPatch, { emitEvent: false });
    }
  }

  onFilesSelected(files: File[]) {
    if (files.length > 0) {
      this.form.patchValue({
        propertyAttachment: files
      });
    } else {
      this.form.patchValue({
        propertyAttachment: null
      });
    }
  }

  private loadMasterDataByType(
    typeId: number,
    filterId: number,
    target: 'documentTypes' | 'attachmentStatuses',
    filtertext: '',
    filterText1: '',
  ) {
    this.portfolioService.getMasterByType({
      typeId: typeId,
      filterId,
      filterText: filtertext,
      filterText1: filterText1
    }).subscribe({
      next: res => {
        if (res['statusCode'] == 200) {
          this[target] = res.objResult.table;
          if (target === 'documentTypes') {
            this.updateFieldOptions(this.form?.get('documentType')?.value, false);
          }
        }
      },
      error: console.error
    });
  }
}
