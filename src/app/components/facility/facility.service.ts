import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store'; 
import { selectCurrentUser } from '../common/store/login-auth-params/auth.selectors';
import { environment } from '../../../environments/environment';
 import { CommonService } from '../../services/common.service';
@Injectable({
  providedIn: 'root'
})

export class FacilityService {

    loginUserData : any;
 
   constructor(private http: HttpClient, private store: Store,private commonservice:CommonService) {
      this.store.select(selectCurrentUser).subscribe(user => {
         this.loginUserData = user;
       });
    }
 
   save_update_quotation(payload: any): Observable<any> { 
    return this.http.post(environment.apiurl+'api/Accounting/save_update_quotation', payload, { headers: this.commonservice.updateHeaders() });
   }
   save_update_purchase_order(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Accounting/save_update_purchase_order', payload, { headers: this.commonservice.updateHeaders() });
     }
   saveWorkOrder(payload: any): Observable<any> { 
    return this.http.post(environment.apiurl+'api/Application/save_update_workorder', payload, { headers: this.commonservice.updateHeaders() });
   }
   saveInventoryItem(payload: any): Observable<any> { 
    return this.http.post(environment.apiurl+'api/Inventory/save_update_inventoryitem', payload, { headers: this.commonservice.updateHeaders() });
   }
   saveStockTransfers(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Inventory/save_stock_transfers', payload, { headers: this.commonservice.updateHeaders() });
     }
   saveInventoryRequest(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Inventory/save_inventory_request', payload, { headers: this.commonservice.updateHeaders() });
     }
   saveTicket(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Application/save_update_ticket', payload, { headers: this.commonservice.updateHeaders() });
     }
     accept_reject_ticket(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Application/accept_reject_ticket', payload, { headers: this.commonservice.updateHeaders() });
     }
     update_workorder_status(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Application/update_workorder_status', payload, { headers: this.commonservice.updateHeaders() });
     }
     save_chat_messages(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Masters/save_chat_messages', payload, { headers: this.commonservice.updateHeaders() });
     }
     savePreventiveMaintenence(payload: any): Observable<any> { 
      return this.http.post(environment.apiurl+'api/Application/save_update_preventive_maintenance', payload, { headers: this.commonservice.updateHeaders() });
     }

   private postInventory(url: string, payload: any): Observable<any> {
      let headers = this.commonservice.updateHeaders();
      if (payload instanceof FormData) {
         headers = headers.delete('Content-Type').set('Accept', '*/*');
      }
      return this.http.post(url, payload, { headers });
   }

   saveInventoryItemType(payload: FormData): Observable<any> {
      return this.postInventory(environment.apiurl + 'api/Inventory/save_update_item_types', payload);
   }

   saveInventoryStoreRoom(payload: any): Observable<any> {
      return this.postInventory(environment.apiurl + 'api/Inventory/save_update_store_room', payload);
   }

   saveInventoryToolType(payload: FormData): Observable<any> {
      return this.postInventory(environment.apiurl + 'api/Inventory/save_update_tool_types', payload);
   }

   saveInventoryTool(payload: FormData): Observable<any> {
      return this.postInventory(environment.apiurl + 'api/Inventory/save_update_tools', payload);
   }

   saveInventoryService(payload: any): Observable<any> {
      return this.postInventory(environment.apiurl + 'api/Inventory/save_update_services', payload);
   }
}