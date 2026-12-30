import { Component, ElementRef, HostListener, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ListColumn, ListRow, RelatedList } from '../procurement.models';
import { ProcurementPagerComponent } from '../procurement-pager/procurement-pager.component';

/** Collapsible related-records table: Figma 582:17629, 584:18102, 586:18814. */
@Component({
  selector: 'app-procurement-related',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, ProcurementPagerComponent],
  templateUrl: './procurement-related.component.html',
  styleUrl: './procurement-related.component.scss',
})
export class ProcurementRelatedComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input({ required: true }) list!: RelatedList;

  collapsed = false;
  panel: 'filter' | 'column' | null = null;
  query = '';
  hidden = new Set<string>();

  get columns(): ListColumn[] {
    return this.list.columns.filter((c) => !this.hidden.has(c.key));
  }

  get rows(): ListRow[] {
    const q = this.query.trim().toLowerCase();
    return this.list.rows.filter((r) => !q || Object.values(r).some((v) => v.toLowerCase().includes(q)));
  }

  /** Column widths, 12px gaps and 20px side padding. */
  get width(): number {
    return this.columns.reduce((sum, c) => sum + c.width + 12, 28);
  }

  toggleColumn(key: string): void {
    if (!this.hidden.delete(key)) {
      this.hidden.add(key);
    }
  }

  @HostListener('document:click', ['$event'])
  outside(event: MouseEvent): void {
    const pop = (event.target as HTMLElement).closest?.('.pr-pop');
    if (!pop || !this.host.nativeElement.contains(pop)) {
      this.panel = null;
    }
  }

  @HostListener('document:keydown.escape')
  escape(): void {
    this.panel = null;
  }
}
