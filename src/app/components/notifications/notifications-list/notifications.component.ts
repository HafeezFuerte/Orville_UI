import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  AppNotification,
  NOTIFICATION_ROWS,
  NOTIFICATION_TYPES,
  NotificationTypeId,
} from '../notifications.data';
import { AuthPayload } from '../../../components/common/store/login-auth-params/auth.models';
import { CommonService } from '../../../services/common.service';
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent {
  types :any=[]; 
  activeType: NotificationTypeId = 'all';
  rows: any=[];
  currentUser=this.commonservice.getCurrentUser(); 
  constructor( 
    private commontabservice:Common_TabsService,
    private commonservice:CommonService,
    private toastr:ToastrService
  ) {
     
    this.loadLookup(105,1000,'',this.currentUser?.roleCode);
    
  }

  get unreadCount(): number {
    return this.rows.filter((row:any) => !row.is_read).length;
  }

  get unreadLabel(): string {
    const count = this.unreadCount;
    return count === 1
      ? 'You have 1 unread notification'
      : `You have ${count} unread notifications`;
  }
  loadLookup(typeId:number,filterId: number, filterText?: string, filterText1?: string) {
    this.commontabservice.getMasterByType({
      typeId: typeId,
      filterId: filterId,
      filterText: filterText,
      filterText1: filterText1
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult.table) {  
          if (typeId==105){
            this.rows=res.objResult.table; 
            this.types = [...Object.values(
              this.rows.reduce((acc: any, item: any) => {
                if (!acc[item.entity]) {
                  acc[item.entity] = {
                    label: item.entity,
                    count: 0
                  };
                } 
                //if(!item.is_read)
                acc[item.entity].count++;
            
                return acc;
              }, {})
            ) ];

           // this.notificationCount= this.notifications.filter((n) => !n.is_read).length
          }
          else if (typeId==135)
          {
            this.toastr.success("Successfully marked as read");
            setTimeout(() => {
              this.loadLookup(105,1000,'',this.currentUser?.roleCode);
            }, 2000);
          }
         
        }
        
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }
  get filteredRows(): any {
    if (this.activeType === 'all') {
      return this.rows;
    }
    return this.rows.filter((row:any) => row.entity === this.activeType);
  }

  typeCount(typeId: any): number {
    if (typeId === 'all') {
      return this.rows.filter((row:any) => row.is_read).length;
    }
    return this.rows.filter((row:any) => row.entity === typeId && row.is_read).length;
  }

  setType(typeId: any): void {
    this.activeType = typeId;
  }

  markAllAsRead(): void {
    this.rows = this.rows.map((row:any) => ({ ...row, is_read: false }));
    let selected_codes='';
    this.rows.map((row:any) => 
      selected_codes += !row.is_read ? row.code + "," : ''
  );
  this.loadLookup(135,0,'',selected_codes);
  }

  markOneRead(item: any): void {
    this.rows = this.rows.map((row:any) =>
      row.code === item.code ? { ...row, is_read: false } : row
    );
    this.loadLookup(135,0,'',item.code);
  }
}
