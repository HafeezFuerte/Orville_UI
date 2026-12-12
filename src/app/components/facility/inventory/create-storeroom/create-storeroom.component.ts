import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-create-storeroom',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './create-storeroom.component.html',
  styleUrl: './create-storeroom.component.scss'
})
export class CreateStoreroomComponent {
  private router = inject(Router);

  name = '';
  description = '';

  locatedSite: string | null = null;
  locatedSiteOptions = ['Test Site', 'Al Barsha 1', 'Abu Hail', 'Dubai Marina', 'JLT Cluster Y'];

  storekeeper: string | null = null;
  storekeeperOptions = ['Ali Raza', 'Ahmed Hassan', 'Prashanth', 'Unassigned'];

  servingSiteOptions = ['Test Site', 'Abu Hail', 'Al Barsha 1', 'Nada Rigga', 'Dubai Marina'];
  servingSites: string[] = ['Test Site', 'Abu Hail'];
  servingSitePick: string | null = null;

  approvalNeeded = false;
  gatePassNeeded = false;

  goBack(): void {
    void this.router.navigate(['/facility/inventory/storerooms']);
  }

  save(): void {
    void this.router.navigate(['/facility/inventory/storerooms']);
  }

  removeServingSite(site: string): void {
    this.servingSites = this.servingSites.filter((s) => s !== site);
  }

  addServingSite(): void {
    const site = this.servingSitePick?.trim();
    if (!site || this.servingSites.includes(site)) {
      return;
    }
    this.servingSites = [...this.servingSites, site];
    this.servingSitePick = null;
  }
}