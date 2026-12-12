import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface ServiceRow {
  id: string;
  name: string;
  description: string;
  durationHr: string;
  paymentType: string;
  status: string;
}

@Component({
  selector: 'app-service-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './service-list.component.html',
  styleUrl: './service-list.component.scss'
})
export class ServiceListComponent {
  private router = inject(Router);

  searchQuery = '';
  pageSize = 10;

  readonly demoTotalRecords = 42;
  readonly demoTotalPages = 5;

  rows: ServiceRow[] = [
    {
      id: '2327',
      name: 'AC AMC Service',
      description: 'N/A',
      durationHr: '1',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2334',
      name: 'Ac Ducting indoor Service Grill & Diffuser Works',
      description: 'N/A',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '1026',
      name: 'AC Fan Motor Repair',
      description: 'AC Fan Motor Repair Service - Get your fan motor fixed quickly',
      durationHr: '1',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '1027',
      name: 'AC PCB Board Repair',
      description: 'AC PCB Board Repair',
      durationHr: '1',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2332',
      name: 'AC Service and Repair',
      description: 'N/A',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2333',
      name: 'Aluminium kitchen cabinet work',
      description: 'Aluminium kitchen cabinet fabrication and install',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2337',
      name: 'Aluminum door Need to repair',
      description: 'N/A',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2348',
      name: 'AMC Generator',
      description: 'N/A',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '1868',
      name: 'Bathtub Repair',
      description: 'Bathtub Repair',
      durationHr: '1',
      paymentType: 'Fixed',
      status: 'N/A'
    },
    {
      id: '2375',
      name: 'CHILLER SYSTEM',
      description: 'Chiller system for Buildings',
      durationHr: '0',
      paymentType: 'Fixed',
      status: 'N/A'
    }
  ];

  get filteredRows(): ServiceRow[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.rows;
    }
    return this.rows.filter(
      (row) =>
        row.id.includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.paymentType.toLowerCase().includes(q)
    );
  }

  get startRecord(): number {
    return 1;
  }

  get endRecord(): number {
    return Math.min(this.pageSize, this.filteredRows.length);
  }

  createService(): void {
    void this.router.navigate(['/facility/inventory/services/create']);
  }

  openDetail(id: string): void {
    void this.router.navigate(['/facility/inventory/services', id]);
  }
}
