import { TranslateModule } from '@ngx-translate/core';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { FileUploadComponent } from '../../../../shared/components/file-upload/file-upload.component';
import { PortfolioService } from '../../../portfolio/services/portfolio.service';
import { CommonService } from '../../../../services/common.service';
import { FlowbiteDatepickerDirective } from '../../../../shared/directives/flowbite-datepicker.directive';
import { FacilityService } from '../../facility.service';
interface InventoryLineDraft {
  location: string;
  area: string;
  barcode: string;
  cost: string;
  availableQty: string;
  minimumQty: string;
}

@Component({
  selector: 'app-create-inventory',
  standalone: true,
  imports: [CommonModule,FlowbiteDatepickerDirective, FormsModule, RouterModule, NgSelectModule, FileUploadComponent, TranslateModule],
  templateUrl: './create-inventory.component.html',
  styleUrl: './create-inventory.component.scss'
})
export class CreateInventoryComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private portfolioService = inject(PortfolioService);
  private commonService = inject(CommonService);
  private toastr = inject(ToastrService);
  private facilityService=inject(FacilityService);
  currentUser = this.commonService.getCurrentUser();
  properties: any[] = [];
  units: any[] = [];
  vendors: any[] = [];
  categories :any =[];//= ['HVAC', 'Appliance', 'Furniture', 'Lighting', 'Plumbing'];
  subcategories:any=[];
  itemTypeOptions:any=[];
  storeRoomOptions:any=[];

  itemName = '';
  partNumber = '';
  selectedCategory: string | null = null;
  selectedSubcategory: string | null = null;
  detail = '';
  item_type='';
  store_room='';
  placedDate = '';
  expirationDate = '';
  selectedVendor: string | null = null;

  attachments: File[] = [];
  lines: any= [
    { location: '', area: '', barcode: '', cost: '0.00', available_qty: '', min_qty: '' }
  ];

  nonStockItem = true;
  nonStockSameForAll = true;
  randomBarcode = false;
  barcodeSameForAll = false;
  costSameForAll = false;

  isEdit = false;
  inventoryCode = '';

  ngOnInit(): void { 
    this.loadLookup(70,5,'vendors','');
    this.loadLookup(2,31,'categories','');
    this.loadLookup(70,11,'storeRoomOptions','');
    this.loadLookup(70,13,'itemTypeOptions',''); 
    this.route.paramMap.subscribe(params => {
      const code = params.get('code');
      if (code) {
        this.isEdit = true;
        this.inventoryCode = code;
        this.loadInventoryDetails();
      }
    });
  } 

  onCategoryChanged(ev:any){
    this.selectedSubcategory=null;
    this.subcategories=[];
    this.selectedCategory=ev.id;
    if (this.selectedCategory) {
      this.loadLookup(2, 59, 'subcategories',this.selectedCategory);
    }
  }
  loadLookup(typeid:number,filterid:number,targetProperty : string,filterText:string ): void { 
    this.portfolioService.getMasterByType({
      typeId: typeid,
      filterId: filterid,
      filterText: filterText,
      filterText1: '', 
    }).subscribe({
      next: (res: any) => {
        if (res && res.objResult) {
          (this as any)[targetProperty] = res.objResult.table || [];  
        }
      },
      error: (err) => console.error('Error loading vendors:', err)
    });
  }

  loadInventoryDetails(): void {
    const currentUser = this.commonService.getCurrentUser();
    this.portfolioService.getMasterByType({
      typeId: 40,
      filterId: 0,
      filterText: this.inventoryCode,
      filterText1: '',
      userId: currentUser?.userId || 1,
      clientId: currentUser?.clientId || "74BB6922",
      companyId: currentUser?.companyId || 1
    }).subscribe({
      next: (res: any) => {
        if (res && (res.statusCode == 200 || res.statusCode === '200') && res.objResult) {
          const detail = res.objResult.table?.[0] || res.objResult.inventory_item?.[0] || res.objResult.inventory?.[0] || {};
          
          this.itemName = detail.item_name || detail.itemName || detail.name || '';
          this.partNumber = detail.part_number || detail.part_no || detail.partNumber || '';
          this.selectedCategory = detail.category_id || detail.category_name || null;
          this.loadLookup(2, 59, 'subcategories',detail.category_id);
          setTimeout(() => {
            this.selectedSubcategory = detail.sub_category_id || detail.subcategory_name || null;
          }, 500);
          this.detail = detail.notes || detail.detail || detail.description || '';
          this.placedDate = this.commonService.formatDateForInput(detail.purchase_date);
          this.expirationDate = this.commonService.formatDateForInput(detail.expiry_date || detail.expiration);
          this.selectedVendor = detail.vendor_code || detail.vendor || null;
          this.item_type=detail.item_type;
          this.store_room=detail.store_room;
          this.nonStockItem=detail.is_non_stock_item;
          this.barcodeSameForAll=detail.is_same_for_all_items; 
          if (detail.line_items) {
            const rawLines = detail.line_items || [];
            this.lines = JSON.parse(rawLines);
 
          }
        }
      },
      error: (err) => console.error('Error loading inventory details:', err)
    });
  }
 

  onFilesSelected(files: File[]): void {
    this.attachments = files;
  }

  goBack(): void {
    this.router.navigate(['/facility/inventory']);
  }

  save(): void {
    const errors: string[] = [];
    if (!this.itemName.trim()) errors.push('Item Name is required.');
    if (!this.item_type.trim()) errors.push('Item Type is required.');
    if (!this.store_room.trim()) errors.push('Store Name is required.');
    if (!this.selectedCategory) errors.push('Category is required.');
    if (!this.lines.length || !this.lines[0].location) errors.push('Location is required.'); 

    if (errors.length > 0) {
      this.toastr.error(errors.join('<br>'), 'Validation', {
        enableHtml: true,
        timeOut: 5000,
        positionClass: 'toast-top-right'
      });
      return;
    }

    const firstLine = this.lines[0]; 
    const request = {
      userid: this.currentUser?.userId || 1,
      company_id: this.currentUser?.companyId || 1,
      clientId: this.currentUser?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      code: this.inventoryCode || '',
      entity: 'Inventory_Items',
      entity_id: this.inventoryCode|| '',
      item_type:this.item_type || '',
      store_room:this.store_room || '',
      item_name: this.itemName, 
      part_no: this.partNumber, 
      place_date:this.commonService.parseInputDate(this.placedDate) ,
      expiry_date: this.expirationDate ? this.commonService.parseInputDate(this.expirationDate) : null, 
      category_id: this.selectedCategory || '',
      subcategory_id: this.selectedSubcategory || '',
      is_non_stock_item:this.nonStockItem,
      is_same_all_items:this.barcodeSameForAll,
      vendor_code: this.selectedVendor || '',
      details: this.detail || '',
      file_paths: '',
      line_Items: this.lines 
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(request));
    this.attachments.forEach(file => {
      formData.append('file_paths', file);
    });

    this.facilityService.saveInventoryItem(formData).subscribe({
      next: (res) => {
        if (res && (res.statusCode === 200 || res.statusCode === '200' || res.isSuccess)) { 

          let msg = res.message || 'Inventory Item saved successfully';
          if (!msg || msg.trim() === 'LBL_SUCCESS' || msg.toUpperCase().includes('LBL_SUCCESS')) {
            msg = 'Success';
          }
          this.toastr.success(msg);
          this.goBack();
        } else {
          let msg = res.message || 'Failed to save inventory item';
          if (msg.includes('LBL_')) msg = 'Failed to save inventory item';
          this.toastr.error(msg);
        }
      },
      error: (err) => {
        console.error('Error saving inventory item:', err);
        this.toastr.error('An error occurred while saving the inventory item');
      }
    });
  }

  addAttachment(): void {
    // dummy to support ui actions
  }

  removeAttachment(index: number): void {
    // dummy to support ui actions
  }

  addLine(): void {
    this.lines = [
      ...this.lines,
      { location: '', area: '', barcode: '', cost: '', availableQty: '', minimumQty: '' }
    ];
  }

  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      this.lines = [{ location: '', area: '', barcode: '', cost: '', availableQty: '', minimumQty: '' }];
      return;
    }
    this.lines = this.lines.filter((_:any, i:any) => i !== index);
  }

  trackByIndex(index: number): number {
    return index;
  }
}
