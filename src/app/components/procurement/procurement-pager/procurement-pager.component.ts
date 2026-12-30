import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

/** Footer of the short tables on the record pages; their sample rows always fit on one page. */
@Component({
  selector: 'app-procurement-pager',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <footer class="pr-foot">
      <div class="pr-foot__side">
        <span>{{ 'web.procurement.show' | translate }}</span>
        <span class="pr-select">
          <select [attr.aria-label]="'web.procurement.show' | translate">
            <option>10</option>
            <option>25</option>
          </select>
          <img class="pr-ico" src="assets/images/procurement/chevron-sm.svg" alt="" width="12" height="12" />
        </span>
        <span *ngIf="total === 1; else range">{{ 'web.procurement.showingOne' | translate }}</span>
        <ng-template #range>
          <span>{{ 'web.procurement.showingRange' | translate : { start: total ? 1 : 0, end: total, total: total } }}</span>
        </ng-template>
      </div>
      <div class="pr-foot__side">
        <span>{{ 'web.procurement.pageOf' | translate : { page: 1, pages: 1 } }}</span>
        <button type="button" class="pr-page pr-page--off" disabled [attr.aria-label]="'web.procurement.previousPage' | translate">‹</button>
        <button type="button" class="pr-page pr-page--active" aria-current="page">1</button>
        <button type="button" class="pr-page" disabled [attr.aria-label]="'web.procurement.nextPage' | translate">›</button>
      </div>
    </footer>
  `,
  styles: `
    @use '../procurement' as pr;
    @include pr.base;
  `,
})
export class ProcurementPagerComponent {
  @Input({ required: true }) total!: number;
}
