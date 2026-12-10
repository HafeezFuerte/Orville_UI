import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PortfolioService } from '../../portfolio/services/portfolio.service';
import { CommonService } from '../../../services/common.service';

export interface RecipientOption {
  code: string;
  label: string;
  sublabel?: string;
  email?: string;
  propertyCode?: string;
  unitCode?: string;
  kind: 'Tenant' | 'Property' | 'Unit' | 'Landlord';
}

@Component({
  selector: 'app-create-broadcast',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule, TranslateModule],
  templateUrl: './create-broadcast.component.html',
  styleUrl: './create-broadcast.component.scss'
})
export class CreateBroadcastComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private portfolioService = inject(PortfolioService);
  private commonService = inject(CommonService);
  public translate = inject(TranslateService);

  editId: string = '';
  editDbId: number = 0;

  // 1. Choose Recipients
  audiences = ['Tenant', 'Property', 'Landlord'];
  selectedAudience: string | null = 'Tenant';
  
  allTenants: boolean = true;
  activeTenants: boolean = false;
  inactiveTenants: boolean = false;
  
  specificRecipients: string = '';
  recipientList: string[] = [];
  recipientDropdownOpen: boolean = false;

  propertiesList: RecipientOption[] = [];
  unitsList: RecipientOption[] = [];
  tenantsList: RecipientOption[] = [];
  landlordsList: RecipientOption[] = [];
  selectedProperty: string | null = null;
  selectedUnit: string | null = null;

  // 2. Schedule
  isScheduled: boolean = false;
  scheduleDate: string = '';
  scheduleTime: string = '';

  // 3. Message setup
  templates = ['Lease Agreement Notice', 'Rent Reminder', 'Maintenance Update'];
  selectedTemplate: string | null = null;
  
  subjectInput: string = '';
  
  broadcastTypes: any[] = [];
  selectedBroadcastType: any = null;

  // 4. Message details
  messageBody: string = '';

  // Attachments
  attachedFiles: File[] = [];

  // Summary computed
  get summaryRecipient(): string {
    if (this.allTenants) return this.translate.instant('web.broadcasts.allTenants');
    if (this.activeTenants) return this.translate.instant('web.broadcasts.activeTenants');
    if (this.inactiveTenants) return this.translate.instant('web.broadcasts.inactiveTenants');
    return this.recipientList.join(', ') || '';
  }

  ngOnInit() {
    this.loadLookup(17, 'broadcastTypes', 'lookup_name');
    this.loadRecipientLookups();
    this.route.queryParams.subscribe(params => {
      if (params['editId']) {
        this.editId = params['editId'];
        this.loadBroadcastDetails(this.editId);
      }
    });
  }

  onAudienceChange(): void {
    this.specificRecipients = '';
    this.recipientDropdownOpen = false;
  }

  onPropertyChange(propertyCode: string | null): void {
    this.selectedUnit = null;
    this.unitsList = [];
    if (!propertyCode) {
      return;
    }
    this.portfolioService.getMasterByType({
      typeId: 44,
      filterId: 0,
      filterText: propertyCode,
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res?.statusCode == 200 && Array.isArray(res?.objResult?.table)) {
          this.unitsList = res.objResult.table.map((u: any) => ({
            code: String(u.code || u.unit_code || u.id || ''),
            label: u.name || u.unit_no || u.unit_code || u.code || '',
            sublabel: u.unit_type_name || u.property_name || propertyCode,
            propertyCode: String(propertyCode),
            unitCode: String(u.code || u.unit_code || u.id || ''),
            kind: 'Unit' as const
          }));
        }
      },
      error: (err) => console.error('Error loading units for broadcast:', err)
    });
  }

  onScopeToggle(scope: 'all' | 'active' | 'inactive'): void {
    this.allTenants = scope === 'all';
    this.activeTenants = scope === 'active';
    this.inactiveTenants = scope === 'inactive';
  }

  get filteredRecipientOptions(): RecipientOption[] {
    let pool: RecipientOption[] = [];

    if (this.selectedAudience === 'Property') {
      if (this.selectedUnit) {
        pool = this.unitsList.filter((u) => u.code === this.selectedUnit);
      } else if (this.selectedProperty) {
        const prop = this.propertiesList.filter((p) => p.code === this.selectedProperty);
        pool = [...prop, ...this.unitsList];
      } else {
        pool = this.propertiesList;
      }
    } else if (this.selectedAudience === 'Landlord') {
      pool = this.landlordsList;
    } else {
      pool = this.tenantsList;
      if (this.selectedProperty) {
        const byProp = pool.filter(
          (t) => t.propertyCode && String(t.propertyCode) === String(this.selectedProperty)
        );
        if (byProp.length > 0) {
          pool = byProp;
        }
      }
      if (this.selectedUnit) {
        const byUnit = pool.filter(
          (t) => t.unitCode && String(t.unitCode) === String(this.selectedUnit)
        );
        if (byUnit.length > 0) {
          pool = byUnit;
        }
      }
    }

    const q = this.specificRecipients.trim().toLowerCase();
    return pool
      .filter((opt) => {
        const displayVal = opt.email || opt.label;
        if (this.recipientList.includes(displayVal) || this.recipientList.includes(opt.label)) {
          return false;
        }
        if (!q) return true;
        return (
          opt.label.toLowerCase().includes(q) ||
          opt.code.toLowerCase().includes(q) ||
          (opt.sublabel || '').toLowerCase().includes(q) ||
          (opt.email || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 30);
  }

  selectRecipientOption(opt: RecipientOption): void {
    const val = (opt.email || opt.label || opt.code).trim();
    if (val && !this.recipientList.includes(val)) {
      this.recipientList.push(val);
    }
    this.allTenants = false;
    this.activeTenants = false;
    this.inactiveTenants = false;
    this.specificRecipients = '';
    this.recipientDropdownOpen = false;
  }

  closeRecipientDropdownDelayed(): void {
    setTimeout(() => {
      this.recipientDropdownOpen = false;
    }, 180);
  }

  addRecipient(event: any) {
    event.preventDefault();
    const matches = this.filteredRecipientOptions;
    if (this.specificRecipients.trim() && matches.length > 0) {
      this.selectRecipientOption(matches[0]);
      return;
    }
    const val = (event.target?.value || this.specificRecipients || '').trim();
    if (val && !this.recipientList.includes(val)) {
      this.recipientList.push(val);
      this.allTenants = false;
      this.activeTenants = false;
      this.inactiveTenants = false;
      this.specificRecipients = '';
      this.recipientDropdownOpen = false;
    }
  }

  removeRecipient(index: number) {
    this.recipientList.splice(index, 1);
  }

  private loadRecipientLookups(): void {
    const currentUser = this.commonService.getCurrentUser();
    const basePayload = {
      filterId: 0,
      filterText: '',
      filterText1: '',
      userId: currentUser?.userId || 1,
      clientId: currentUser?.clientId || '74BB6922',
      companyId: currentUser?.companyId || 1
    };

    // Properties
    this.portfolioService.getMasterByType({
      ...basePayload,
      typeId: 70,
      filterId: 2
    }).subscribe({
      next: (res: any) => {
        if (res?.statusCode == 200 && Array.isArray(res?.objResult?.table)) {
          this.propertiesList = res.objResult.table.map((p: any) => ({
            code: String(p.code || p.id || ''),
            label: p.name || p.property_name || p.code || '',
            sublabel: p.code || '',
            propertyCode: String(p.code || p.id || ''),
            kind: 'Property' as const
          }));
        }
      },
      error: (err) => console.error('Error loading properties for broadcast:', err)
    });

    // Tenants
    this.portfolioService.getMasterByType({
      ...basePayload,
      typeId: 45,
      filterId: 0
    }).subscribe({
      next: (res: any) => {
        const list = res?.objResult?.table4 || res?.objResult?.tenant_lst || [];
        if (res?.statusCode == 200 && Array.isArray(list)) {
          this.tenantsList = list.map((t: any) => ({
            code: String(t.code || t.tenant_code || t.id || ''),
            label: t.name || t.tenant_name || t.full_name || t.code || '',
            sublabel: [t.email, t.property_name, t.unit_no || t.unit_name].filter(Boolean).join(' · ') || t.code || '',
            email: t.email || '',
            propertyCode: t.property_code ? String(t.property_code) : undefined,
            unitCode: t.unit_code ? String(t.unit_code) : undefined,
            kind: 'Tenant' as const
          }));
        }
      },
      error: (err) => console.error('Error loading tenants for broadcast:', err)
    });

    // Landlords
    this.portfolioService.getMasterByType({
      ...basePayload,
      typeId: 70,
      filterId: 4
    }).subscribe({
      next: (res: any) => {
        const list = res?.objResult?.table || res?.objResult?.landlords || [];
        if (res?.statusCode == 200 && Array.isArray(list)) {
          this.landlordsList = list.map((l: any) => ({
            code: String(l.code || l.id || ''),
            label: l.name || l.landlord || l.full_name || l.code || '',
            sublabel: l.email || l.code || '',
            email: l.email || '',
            kind: 'Landlord' as const
          }));
        }
      },
      error: (err) => console.error('Error loading landlords for broadcast:', err)
    });
  }

  loadBroadcastDetails(id: string) {
    const currentUser = this.commonService.getCurrentUser();
    const payload = {
      userid: currentUser?.userId || 1,
      company_id: currentUser?.companyId || 1,
      clientId: currentUser?.clientId || "74BB6922",
      source: "web",
      languageid: 1,
      page_no: 0,
      seqno: 0,
      search_keyword: id,
      pagecount: 1,
      filter_by: "",
      filter_list: "",
      featureid: "BROADCASTS"
    };

    this.portfolioService.getMastersByPaging(payload).subscribe({
      next: (res: any) => {
        if (res && res.objResult && res.objResult.broadcasts && res.objResult.broadcasts.length > 0) {
          const item = res.objResult.broadcasts[0];
          this.editId = item.code || id;
          this.editDbId = item.id || 0;
          this.selectedAudience = item.send_to_type || 'Tenant';
          this.subjectInput = item.subject || '';
          this.messageBody = item.details || '';
          this.selectedBroadcastType = item.broadcast_type || null;
          this.isScheduled = item.is_scheduled !== undefined ? item.is_scheduled : (item.scheduled || false);
          
          if (item.broadcast_template !== undefined && item.broadcast_template !== null) {
            this.selectedTemplate = this.templates[item.broadcast_template] || null;
          }

          if (item.scheduled_date) {
            this.scheduleDate = item.scheduled_date.split('T')[0] || '';
            const timeParts = item.scheduled_date.split('T')[1];
            if (timeParts) {
              this.scheduleTime = timeParts.substring(0, 5) || '';
            }
          }
          if (item.send_to === 'Active') {
            this.activeTenants = true;
            this.allTenants = false;
          } else if (item.send_to === 'Inactive') {
            this.inactiveTenants = true;
            this.allTenants = false;
          } else if (item.send_to === 'Specific') {
            this.allTenants = false;
            if (item.email_address_list) {
              this.recipientList = item.email_address_list.split(',').map((s: string) => s.trim());
            }
          }
        }
      }
    });
  }

  loadLookup(filterId: number, targetProperty: string, nameField: string) {
    this.portfolioService.getMasterByType({
      typeId: 2,
      filterId: filterId,
      filterText: '',
      filterText1: ''
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult.table) {
          (this as any)[targetProperty] = res.objResult.table.map((item: any) => ({
            id: item.id,
            name: item[nameField] || item.lookup_name || item.name || ''
          }));
        }
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }

  onFileDropped(event: DragEvent) {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files) this.addFiles(files);
  }

  onFileDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onFileSelected(event: any) {
    if (event.target.files) this.addFiles(event.target.files);
  }

  addFiles(files: FileList) {
    for (let i = 0; i < files.length; i++) {
      this.attachedFiles.push(files[i]);
    }
  }

  removeFile(index: number) {
    this.attachedFiles.splice(index, 1);
  }

  saveDraft() {
    this.postBroadcast(false);
  }

  sendBroadcast() {
    this.postBroadcast(true);
  }

  private postBroadcast(isPublish: boolean) {
    const currentUser = this.commonService.getCurrentUser();
    
    // Determine target recipient grouping
    let sendToVal = 'All';
    if (this.activeTenants) sendToVal = 'Active';
    else if (this.inactiveTenants) sendToVal = 'Inactive';
    else if (this.recipientList.length > 0) sendToVal = 'Specific';

    const payload = {
      userid: currentUser?.userId || 1,
      company_id: currentUser?.companyId || 1,
      clientId: currentUser?.clientId || "74BB6922",
      source: "web",
      languageid: 1,
      code: this.editId || "",
      id: this.editDbId || 0,
      send_to: sendToVal,
      email_address_list: this.recipientList.join(', '),
      send_to_type: this.selectedAudience || "",
      broadcast_template: this.selectedTemplate ? this.templates.indexOf(this.selectedTemplate) : 0,
      subject: this.subjectInput,
      details: this.messageBody,
      broadcast_type: Number(this.selectedBroadcastType) || 0,
      is_scheduled: this.isScheduled,
      schedule_date: this.scheduleDate ? new Date(this.scheduleDate).toISOString() : new Date().toISOString(),
      schedule_time: this.scheduleTime || "",
      enabled_recurring: false
    };

    this.portfolioService.saveBroadcast(payload).subscribe({
      next: (res: any) => {
        this.goBack();
      },
      error: (err: any) => {
        console.error("Error saving broadcast:", err);
      }
    });
  }

  goBack() {
    this.router.navigate(['/broadcasts']);
  }
}
