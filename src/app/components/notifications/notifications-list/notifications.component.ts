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
import { Common_TabsService } from '../../portfolio/services/common_tabs.service';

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

  
  constructor( 
    private commontabservice:Common_TabsService
  ) {
    this.loadLookup(105,1000,'','');
    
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
  loadLookup(typeId:number,filterId: number, targetProperty: string, nameField: string) {
    this.commontabservice.getMasterByType({
      typeId: typeId,
      filterId: filterId,
      filterText: '',
      filterText1: ''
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
                acc[item.entity].count++;
            
                return acc;
              }, {})
            ) ];

           // this.notificationCount= this.notifications.filter((n) => !n.is_read).length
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
  }

  markOneRead(item: any): void {
    this.rows = this.rows.map((row:any) =>
      row.code === item.code ? { ...row, is_read: false } : row
    );
  }
}
