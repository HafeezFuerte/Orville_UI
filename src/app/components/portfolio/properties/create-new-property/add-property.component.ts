import { Component, HostListener } from '@angular/core';
import { FileUploadComponent } from '../../../../shared/components/file-upload/file-upload.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormArray, FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { PropertiesService } from '../../services/properties.service';
import { ActivatedRoute, Router,RouterLink } from '@angular/router';
import { PortfolioService } from '../../services/portfolio.service';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import { selectCommonData } from '../../../common/store/common-payload/common.selectors';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-add-property',
  standalone: true,
  imports: [FileUploadComponent,RouterLink, TranslateModule, ReactiveFormsModule, FormsModule, CommonModule, NgSelectModule],
  templateUrl: './add-property.component.html',
  styleUrl: './add-property.component.scss'
})
export class AddPropertyComponent {
  public propertyForm!: FormGroup;
  propertyImages: File[] = [];
  public isLoading = false;
  public showScrollToTop = false;

  @HostListener("window:scroll", [])
  onWindowScroll() {
    const number = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    this.showScrollToTop = number > 600;
  }
propertyTypes: any[] = [];
countries: any[] = [];
states: any[] = [];
cities: any = [];
amenities: any = [];
accounts: any = [];
  selectedAmenities: number[] = [];
  existingPropertyImage: string = '';
  extraFields: any[] = [];
  extraFieldValues: { [key: string]: any } = {};
  propertyCode: string = '';
  is_edit:boolean=false;
  commonData: any = [];
  property: any = [];
  constructor(public translate: TranslateService, 
    private formBuilder: FormBuilder,
    private propertiesService: PropertiesService,
    private route: ActivatedRoute,
    private store: Store,
    private portfolioService: PortfolioService,
    private toastr:ToastrService,
    private router: Router

  ){}

  ngOnInit(){

    this.initializeForm();
    this.loadExtraFields();
    this.loadMasterDataByType(2,1, 'propertyTypes', '','');
    this.loadMasterDataByType(2,1000, 'countries', '','');
    this.loadMasterDataByType(2,1003, 'accounts', '','');
    this.loadMasterDataByType(2,2, 'amenities', '','');

     this.propertyCode = this.route.snapshot.paramMap.get('code') ?? '';
    if (this.propertyCode) {
      this.is_edit=true;
      this.loadProperty();
    } else {
      this.is_edit=false;
      this.initializeForm();
    } 
    console.log("r"+this.propertyCode);
  }

  loadExtraFields(): void {
    this.propertiesService.getExtraFields('Property').subscribe({
      next: (res) => {
        if (res?.statusCode === '200' && res.objResult) {
          const fields = res.objResult.table || res.objResult.table0 || [];
          if (Array.isArray(fields)) {
            this.extraFields = fields.filter((f: any) => f.is_visible !== false);
            this.extraFields.forEach((f: any) => {
              const depType = Number(f.dependency_type || f.dependencyType || f.dependency_id || f.dependencyId) || 0;
              if (f.control_type === 'DP' && depType > 0) {
                this.loadLookupOptionsForField(depType);
              }
            });
            if (!this.propertyCode) {
              this.extraFields.forEach((f: any) => {
                const def = (f.defaultvalue ?? '').trim();
                if (def && def.toLowerCase() !== (f.column_name || '').trim().toLowerCase() && !this.extraFieldValues[f.column_name]) {
                  this.extraFieldValues[f.column_name] = def;
                }
              });
            } else {
              this.loadExtraFieldsData();
            }
          }
        }
      },
      error: (err) => console.error('Error loading extra fields:', err)
    });
  }

  loadExtraFieldsData(): void {
    if (!this.propertyCode) return;
    this.propertiesService.getExtraFieldsData('Property', this.propertyCode).subscribe({
      next: (res) => {
        if (res?.statusCode === '200' && res.objResult) {
          const dataRows = res.objResult.table || res.objResult.table0 || [];
          if (Array.isArray(dataRows) && dataRows.length > 0) {
            const data = dataRows[0];
            this.extraFields.forEach((f: any) => {
              if (data[f.column_name] !== undefined && data[f.column_name] !== null && data[f.column_name] !== '') {
                this.extraFieldValues[f.column_name] = data[f.column_name];
              } else {
                const def = (f.defaultvalue ?? '').trim();
                if (def && def.toLowerCase() !== (f.column_name || '').trim().toLowerCase() && !this.extraFieldValues[f.column_name]) {
                  this.extraFieldValues[f.column_name] = def;
                }
              }
            });

            // Also sync makaniNo if a field is related to makani
            const makaniField = this.extraFields.find((f: any) =>
              (f.alias_name && f.alias_name.toLowerCase().includes('makani')) ||
              (f.column_name && f.column_name.toLowerCase().includes('makani'))
            );
            if (makaniField && this.extraFieldValues[makaniField.column_name]) {
              this.propertyForm.patchValue({ makaniNo: this.extraFieldValues[makaniField.column_name] });
            }
          }
        }
      },
      error: (err) => console.error('Error loading extra fields data:', err)
    });
  }

  lookupOptionsMap: { [key: number]: any[] } = {};

  getLookupOptions(typeId: any): any[] {
    const tid = Number(typeId) || 0;
    return this.lookupOptionsMap[tid] || [];
  }

  loadLookupOptionsForField(typeId: any): void {
    const tid = Number(typeId) || 0;
    if (!tid || this.lookupOptionsMap[tid]) return;
    this.portfolioService.getMasterByType({
      typeId: 2,
      filterId: tid,
      filterText: '',
      filterText1: '',
    }).subscribe({
      next: (res: any) => {
        if (res?.statusCode === '200' && res.objResult?.table) {
          this.lookupOptionsMap[tid] = res.objResult.table.map((item: any) => ({
            id: item.id ?? item.country_id ?? item.state_id ?? item.city_id ?? 0,
            name: item.name || item.lookup_name || item.code || '',
            code: item.code || '',
          }));
        }
      },
      error: (err: any) => console.error('Failed to load lookup options for field:', err),
    });
  }

  getProbableValuesList(val: string): string[] {
    if (!val) return [];
    return val.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
  }
  initializeForm(){
   this.propertyForm = this.formBuilder.group({

    propertyName: ['', Validators.required],
    prefix: ['', Validators.required],
    reference: ['', Validators.required],

    address1: ['', Validators.required],
    address2: [''],
    country: ['', Validators.required],
    state:['', Validators.required],
    city: ['', Validators.required],

    zipCode: ['', Validators.required],
    latitude: ['', Validators.required],
    longitude: ['', Validators.required],
    community: ['', Validators.required],
    landNo: ['', Validators.required],

    floors: [0, Validators.required],
    totalUnits: [0],
    parkingSpaces: [0, Validators.required],

    tags: ['', Validators.required],
    description: [''],

    // Property Fixed Payments
    selectAccount: ['', Validators.required],
    selectType: ['', Validators.required],
    selectAmount: ['', Validators.required],

    // Right panel
    propertyType: ['', Validators.required],
    purchaseValue: [0, Validators.required],
    tourCode: [''],
    serviceRequest: [true],
    includeAmenities: [false],

    makaniNo: [''],
    payments: this.formBuilder.array([
      this.createPaymentRow()
    ])

  });
  }
  createPaymentRow(): FormGroup {
    return this.formBuilder.group({
      selectAccount: ['', Validators.required],
      selectType: ['', Validators.required],
      selectAmount: ['']
    });
  }
  loadProperty(){
    this.portfolioService.getMasterByType({
      typeId:13,
      filterId: 0,
      filterText: this.propertyCode,
      filterText1: ''
    }).subscribe({next:(res) => {
        this.isLoading = false;
             if (res["statusCode"] == "200") {
               const prop = res.objResult.property?.[0] || res.objResult.table?.[0] || {};
               const propInfo = res.objResult.propertyinfo?.[0] || res.objResult.property_info?.[0] || res.objResult.table1?.[0] || {};
               this.property = { ...propInfo, ...prop };
               console.log("Loaded property details from API:", res.objResult);

               this.existingPropertyImage = this.property.property_image || this.property.image_path || this.property.imageUrl || this.property.image || '';

               const unitsCountFromList = (res.objResult.units && Array.isArray(res.objResult.units)) ? res.objResult.units.length : ((res.objResult.table2 && Array.isArray(res.objResult.table2)) ? res.objResult.table2.length : 0);

               const totalUnitsVal = Number(
                 this.property.total_units ||
                 this.property.totalUnits ||
                 this.property.no_of_units ||
                 this.property.units_count ||
                 this.property.unitsCount ||
                 propInfo.total_units ||
                 propInfo.no_of_units ||
                 (typeof this.property.units === 'number' ? this.property.units : 0) ||
                 unitsCountFromList ||
                 0
               );

               this.propertyForm.patchValue({
                  propertyName: this.property.name || this.property.propertyName || '',
                  prefix: this.property.prefix || '',
                  reference: this.property.reference || '',
                  address1: this.property.address_1 || this.property.address1 || '',
                  address2: this.property.address_2 || this.property.address2 || '',
                  country: this.property.country_id || this.property.country || '',
                  state: this.property.state_id || this.property.state || '',
                  city: this.property.city_id || this.property.city || '',
                  zipCode: this.property.zip_code || this.property.zipcode || '',
                  latitude: this.property.lat ?? this.property.latitude ?? '',
                  longitude: this.property.lon ?? this.property.long ?? this.property.longitude ?? '',
                  community: this.property.community ?? '',
                  landNo: this.property.land_no ?? this.property.landNo ?? '',
                  makaniNo: this.property.makani_no ?? this.property.makaniNo ?? this.property.land_no ?? this.property.landNo ?? '',
                  floors: this.property.no_of_floors || this.property.floors || this.property.noOfFloors || propInfo.no_of_floors || 0,
                  totalUnits: totalUnitsVal,
                  parkingSpaces: this.property.parking_spaces || this.property.parking_floors || this.property.parkingSpaces || propInfo.parking_floors || 0,
                  tags: this.property.tags ?? '',
                  description: this.property.strdesc ?? this.property.desc ?? this.property.description ?? '',
                  propertyType: this.property.property_type ?? this.property.propertyType,
                  tourCode:this.property.tour_code ??'',
                  purchaseValue: this.property.purchase_value ?? this.property.purchage_value ?? this.property.purchaseValue
              });
            this.loadMasterDataByType( 2, 1001, 'states', this.property.country_id.toString(), '', () => { this.propertyForm.patchValue({ state: this.property.state_id }); } );
            this.loadMasterDataByType( 2, 1002, 'cities', this.property.state_id.toString(), '', () => { this.propertyForm.patchValue({ city: this.property.city_id }); } );
          
            const amenities = res.objResult.amenities || [];

            this.selectedAmenities = amenities.map((item: any) => Number(item.id));

            // Enable the switch if there is at least one amenity
            this.propertyForm.patchValue({
              includeAmenities: amenities.length > 0
            });
                          
              const fixedPayments = res.objResult.fixedpayments;

              const paymentsArray = this.propertyForm.get('payments') as FormArray;

              // Clear existing rows
              paymentsArray.clear();

              // Add one FormGroup per payment
              fixedPayments.forEach((payment: any) => {
                paymentsArray.push(
                  this.formBuilder.group({
                    selectAccount: [payment.account_id],
                    selectType: [payment.payment_type],
                    selectAmount: [payment.amount]
                  })
                );
              });
            this.isLoading = false;
          }
        },
        error: (err) => {
          this.isLoading = false;
        },
  });
  }

get payments(): FormArray {
  return this.propertyForm.get('payments') as FormArray;
}

addPayment(): void {
  this.payments.push(this.createPaymentRow());
}

removePayment(index: number): void {
  if (this.payments.length > 1) {
    this.payments.removeAt(index);
  }
}

get allAmenitiesSelected(): boolean {
  const list = this.amenities || [];
  return list.length > 0 && list.every((item: { id: number | string }) => this.isAmenitySelected(item.id));
}

onAmenityChange(event: Event, id: number | string): void {
  const checked = (event.target as HTMLInputElement).checked;
  const amenityId = Number(id);

  if (checked) {
    if (!this.isAmenitySelected(amenityId)) {
      this.selectedAmenities = [...this.selectedAmenities, amenityId];
    }
  } else {
    this.selectedAmenities = this.selectedAmenities.filter((x) => Number(x) !== amenityId);
  }
}

onSelectAllAmenities(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  this.selectedAmenities = checked
    ? (this.amenities || []).map((item: { id: unknown }) => Number(item.id))
    : [];
}

isAmenitySelected(id: number | string): boolean {
  const amenityId = Number(id);
  return this.selectedAmenities.some((x) => Number(x) === amenityId);
}
showValidationError(message: string): void {
  this.toastr.error(message, this.translate.instant('web.common.lblValidation'), {
    timeOut: 3000,
    positionClass: 'toast-top-right'
  });
}
/*validateForm(): boolean {

  const errors: string[] = [];
  if (this.propertyForm.get('propertyName')?.invalid) {
    errors.push('Property Name is required.');
  }
  if (this.propertyForm.get('propertyType')?.invalid) {
    errors.push('Property Type is required.');
  }

  // Payments
  const payments = this.propertyForm.get('payments') as FormArray;

  payments.controls.forEach((payment, index) => {
    const group = payment as FormGroup;

    if (group.get('selectAccount')?.invalid) {
      errors.push(`Payment ${index + 1}: Select Account is required.`);
    }

    if (group.get('selectType')?.invalid) {
      errors.push(`Payment ${index + 1}: Select Type is required.`);
    }
  });

  if (errors.length > 0) {

    this.toastr.error(
      errors.join('<br>'),
      'Validation',
      {
        timeOut: 5000,
        positionClass: 'toast-top-right',
        enableHtml: true
      }
    );

    return false;
  }

  return true;
}*/
validateForm(
  form: FormGroup,
  fieldLabels: { [key: string]: string },
  errors: string[]
): void {

  Object.keys(fieldLabels).forEach(controlName => {

    const control = form.get(controlName);

    if (control?.invalid) {
      errors.push(
        `${fieldLabels[controlName]} ${this.translate.instant('web.common.lblIsRequired')}`
      );
    }

  });

  form.markAllAsTouched();
}
validatePayments(errors: string[]): void {
  const payments = this.propertyForm.get('payments') as FormArray;
  payments.controls.forEach((payment, index) => {
    const group = payment as FormGroup;
    if (group.get('selectAccount')?.invalid) {
      errors.push(
        `Payment ${index + 1}: ${this.translate.instant('web.property.lblSelectAccount')} ${this.translate.instant('web.common.lblIsRequired')}`
      );
    }
    if (group.get('selectType')?.invalid) {
      errors.push(
        `Payment ${index + 1}: ${this.translate.instant('web.property.lblType')} ${this.translate.instant('web.common.lblIsRequired')}`
      );
    }
  });
}
onPropertyImageSelected(files: File[]): void {
  this.propertyImages = files;
}
  onSubmit() {
    if (this.isLoading) return;
    this.isLoading = true;

    const propertyFormLabels = {
      propertyName: this.translate.instant('web.property.lblPropertyName'),
      propertyType: this.translate.instant('web.property.lblPropertyType'),
      // prefix: this.translate.instant('web.property.lblPrefix'),
      // reference: this.translate.instant('web.property.lblReference'),
      // address1: this.translate.instant('web.property.lblAddress1'),
      // address2: this.translate.instant('web.property.lblAddress2'),
      // country: this.translate.instant('web.property.lblCountry'),
      // state: this.translate.instant('web.property.lblState'),
      // city: this.translate.instant('web.property.lblCity'),
      // zipCode: this.translate.instant('web.property.lblZipCode'),
      // latitude: this.translate.instant('web.property.lblLatitude'),
      // longitude: this.translate.instant('web.property.lblLongitude'),
      // community: this.translate.instant('web.property.lblCommunity'),
      // landNo: this.translate.instant('web.property.lblLandNo'),
      // floors: this.translate.instant('web.property.lblFloors'),
      // totalUnits: this.translate.instant('web.property.lblTotalUnits'),
      // parkingSpaces: this.translate.instant('web.property.lblParkingSpaces'),
      // tags: this.translate.instant('web.property.lblTags'),
      // description: this.translate.instant('web.property.lblDescription'),
      // makaniNo: this.translate.instant('web.property.lblMakaniNo'),
      // purchaseValue: this.translate.instant('web.property.lblPurchaseValue'),
      // serviceRequest: this.translate.instant('web.property.lblServiceRequest'),
      // includeAmenities: this.translate.instant('web.property.lblIncludeAmenities'),
      // propertyImage: this.translate.instant('web.property.lblPropertyImage')
    };

    const errors: string[] = [];
    this.validateForm(this.propertyForm, propertyFormLabels, errors);
    this.validatePayments(errors);

    if (errors.length > 0) {
      this.isLoading = false;
      this.toastr.error(errors.join('<br>'), this.translate.instant('web.common.lblValidation'), {
        enableHtml: true,
        timeOut: 5000,
        positionClass: 'toast-top-right'
      });
      return;
    }

    const form = this.propertyForm.value;

    const request = {
      userid: Number(localStorage.getItem('userId')) || 1,
      code: this.propertyCode || '',
      source: 'web',
      company_id: Number(localStorage.getItem('companyId')) || 1,
      tenantId: '',
      clientId: '74BB6922',
      name: form.propertyName,
      prefix: form.prefix,
      reference: form.reference,
      address1: form.address1,
      address2: form.address2,
      country_id: Number(form.country) || 0,
      state_id: Number(form.state) || 0,
      city_id: Number(form.city) || 0,
      total_units: Number(form.totalUnits) || 0,
      totalUnits: Number(form.totalUnits) || 0,
      zipcode: form.zipCode,
      lat: form.latitude || '',
      lon: form.longitude || '',
      long: form.longitude || '',
      longitude: form.longitude || '',
      community: form.community,
      land_no: form.makaniNo || form.landNo || '',
      no_of_floors: Number(form.floors) || 0,
      floors: Number(form.floors) || 0,
      parking_floors: Number(form.parkingSpaces) || 0,
      parking_spaces: Number(form.parkingSpaces) || 0,
      tags: form.tags,
      desc: form.description,
      property_type: Number(form.propertyType) || 0,
      purchage_value: Number(form.purchaseValue) || 0,
      purchase_value: Number(form.purchaseValue) || 0,
      amenities: this.selectedAmenities.join(','),
      tour_code:form.tourCode,
      id: this.property?.id || 0,
      fixedPayments: form.payments.map((payment: any) => ({
        account_id: Number(payment.selectAccount),
        payment_type: payment.selectType,
        amount: Number(payment.selectAmount)
      }))
    };

    const formData = new FormData();
    formData.append('reqObject', JSON.stringify(request));
    if (this.propertyImages.length > 0) {
      formData.append('property_image', this.propertyImages[0]);
    }

    this.propertiesService.addProperty(formData).subscribe({
      next: (res: any) => {
        if (res["statusCode"] == "200") {
          const propCode = this.propertyCode || res.objResult?.code || res.objResult?.table?.[0]?.code || res.objResult?.table?.[0]?.property_code || '';

          if (this.extraFields && this.extraFields.length > 0) {
            const pairs = this.extraFields
              .map((f: any) => {
                const val = (this.extraFieldValues[f.column_name] ?? f.defaultvalue ?? '').toString().replace(/'/g, "''");
                return `${f.column_name}='${val}'`;
              })
              .join(',');

            const extraDataPayload = {
              userid: Number(localStorage.getItem('userId')) || 1,
              company_id: Number(localStorage.getItem('companyId')) || 1,
              clientId: '74BB6922',
              source: 'web',
              languageid: 1,
              entity: 'Property',
              entity_code: propCode,
              extrafields_data: pairs
            };
            this.propertiesService.saveExtraFieldData(extraDataPayload).subscribe({
              next: () => console.log('Extra fields data saved successfully'),
              error: (err) => console.error('Error saving extra fields data:', err)
            });
          }

          const propertyInfoPayload = {
            userid: Number(localStorage.getItem('userId')) || 1,
            company_id: Number(localStorage.getItem('companyId')) || 1,
            clientId: '74BB6922',
            property_code: propCode,
            property_type: Number(form.propertyType) || 0,
            property_category: 0,
            size: 0,
            no_of_floors: Number(form.floors) || 0,
            parking_floors: Number(form.parkingSpaces) || 0,
            land_no: form.makaniNo || form.landNo || ''
          };

          this.propertiesService.updatePropertyInfo(propertyInfoPayload).subscribe({
            next: () => {
              this.isLoading = false;
              this.router.navigate(['/properties']);
            },
            error: () => {
              this.isLoading = false;
              this.router.navigate(['/properties']);
            }
          });
        } else {
          this.isLoading = false;
          this.toastr.error(res["message"] || this.translate.instant('web.property.errFailedToSaveProperty'), this.translate.instant('web.common.lblError'));
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error("Error saving property:", err);
      }
    });
  }

  onCountryChange(countryId: any): void {
  if (countryId) { 
    this.loadMasterDataByType(2,1001,'states',countryId.id,'');
  }
}
onStateChange(stateId: any): void{
  if (stateId) {
    this.loadMasterDataByType(2,1002,"cities",stateId.id,'');
  }
}


private loadMasterDataByType(
  typeId: number,
  filterId: number,
  target: 'propertyTypes' | 'accounts' | 'amenities' | 'countries'| 'states' | 'cities',
  filtertext:string ='',
  filterText1:string ='', 
  callback?:()=>void
) {
  this.portfolioService.getMasterByType({
    typeId: typeId,
    filterId,
    filterText: filtertext,
    filterText1: filterText1 
  }).subscribe({
    next: res => {

      if(res['statusCode'] == 200)
        this[target] = res.objResult.table;
        callback?.();
     
    },
    error: (err) => {
  console.log('Full Error:', err);
}
  });
}
}
