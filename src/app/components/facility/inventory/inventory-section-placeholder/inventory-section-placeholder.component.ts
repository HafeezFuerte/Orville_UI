import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-inventory-section-placeholder',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="inv-placeholder">
      <h1>{{ title }}</h1>
      <p class="inv-placeholder__crumb">
        Inventory / <span>{{ title }}</span>
      </p>
      <div class="inv-placeholder__card">
        <p>{{ title }} screen will match its Figma frame next. Menu and routing are ready.</p>
      </div>
    </div>
  `,
  styles: [
    `
      .inv-placeholder {
        padding-bottom: 28px;
      }
      h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 700;
        color: #252536;
      }
      .inv-placeholder__crumb {
        margin: 4px 0 0;
        font-size: 12.5px;
        color: #6b6b7d;
      }
      .inv-placeholder__crumb span {
        font-weight: 600;
        color: #252536;
      }
      .inv-placeholder__card {
        margin-top: 24px;
        padding: 24px;
        border: 1px solid #e4e4ec;
        border-radius: 12px;
        background: #fff;
        color: #6b6b7d;
        font-size: 14px;
      }
    `
  ]
})
export class InventorySectionPlaceholderComponent implements OnInit {
  private route = inject(ActivatedRoute);
  title = 'Inventory';

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.title = String(data['title'] || 'Inventory');
    });
  }
}
