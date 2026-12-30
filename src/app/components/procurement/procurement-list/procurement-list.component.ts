import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BADGE_TONES, ListColumn, ListConfig, ListRow } from '../procurement.models';

/** Figma Portals lists: 571:14051, 576:14408, 578:14716, 579:15006, 579:15583, 579:16013. */
@Component({
  selector: 'app-procurement-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './procurement-list.component.html',
  styleUrl: './procurement-list.component.scss',
})
export class ProcurementListComponent {
  private router = inject(Router);
  private translate = inject(TranslateService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  config!: ListConfig;
  search = '';
  view = '';
  filterValues: Record<string, string> = {};
  hidden = new Set<string>();
  selected = new Set<ListRow>();
  openPanel: 'filter' | 'column' | null = null;
  pageSize = 10;
  page = 1;

  constructor() {
    inject(ActivatedRoute)
      .data.pipe(takeUntilDestroyed())
      .subscribe((data) => {
        this.config = data['list'];
        this.search = '';
        this.view = '';
        this.filterValues = {};
        this.hidden.clear();
        this.selected.clear();
        this.openPanel = null;
        this.page = 1;
      });
  }

  get pinned(): ListColumn[] {
    return this.config.columns.filter((c) => c.pinned);
  }

  get scrolling(): ListColumn[] {
    return this.config.columns.filter((c) => !c.pinned && !this.hidden.has(c.key));
  }

  /** Figma column widths, 10px gaps, checkbox and side padding; growing columns may give 20px before the table scrolls. */
  get tableWidth(): number {
    const cols = this.scrolling.reduce((sum, c) => sum + (c.grow ? c.width - 20 : c.width) + 10, 0);
    return cols + (this.pinned.length ? 258 + 4 + 16 : 16 + 16 + 16);
  }

  /** ID and Name style columns stay visible so a row can always be identified. */
  get hideable(): ListColumn[] {
    return this.config.columns.filter((c, i) => !c.pinned && i > 0);
  }

  get filtered(): ListRow[] {
    const q = this.search.trim().toLowerCase();
    return this.config.rows.filter(
      (row) =>
        (!q || Object.values(row).some((v) => v.toLowerCase().includes(q))) &&
        (!this.view || row[this.config.viewKey!] === this.view) &&
        Object.entries(this.filterValues).every(([key, value]) => !value || row[key] === value)
    );
  }

  get isFiltered(): boolean {
    return !!this.search.trim() || !!this.view || Object.values(this.filterValues).some(Boolean);
  }

  get rows(): ListRow[] {
    return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize);
  }

  get total(): number {
    return this.isFiltered ? this.filtered.length : this.config.total;
  }

  get pages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get start(): number {
    return this.rows.length ? (this.page - 1) * this.pageSize + 1 : 0;
  }

  get end(): number {
    return this.rows.length ? this.start + this.rows.length - 1 : 0;
  }

  /** Only the sample rows can be paged; the total mirrors the design. */
  get hasNext(): boolean {
    return this.page * this.pageSize < this.filtered.length;
  }

  get allSelected(): boolean {
    return this.rows.length > 0 && this.rows.every((r) => this.selected.has(r));
  }

  options(key: string): string[] {
    return [...new Set(this.config.rows.map((r) => r[key]))].sort();
  }

  columnLabel(key: string): string {
    return this.config.columns.find((c) => c.key === key)?.label ?? key;
  }

  flex(col: ListColumn): string {
    return `${col.grow ? 1 : 0} 1 ${col.width}px`;
  }

  tone(value: string): string {
    return 'pr-badge--' + (BADGE_TONES[value] ?? 'neutral');
  }

  toggleAll(): void {
    const select = !this.allSelected;
    this.rows.forEach((r) => (select ? this.selected.add(r) : this.selected.delete(r)));
  }

  toggleRow(row: ListRow): void {
    if (!this.selected.delete(row)) {
      this.selected.add(row);
    }
  }

  toggleColumn(key: string): void {
    if (!this.hidden.delete(key)) {
      this.hidden.add(key);
    }
  }

  open(row: ListRow): void {
    if (this.config.detailPath) {
      void this.router.navigate([this.config.detailPath, row['id'].replace('#', '')]);
    }
  }

  create(): void {
    void this.router.navigate([this.config.createPath]);
  }

  /** Browser-side CSV of the rows and columns currently shown. */
  exportCsv(): void {
    const cols = [...this.pinned, ...this.scrolling];
    const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      cols.map((c) => cell(this.translate.instant('web.procurement.' + c.label))),
      ...this.filtered.map((r) => cols.map((c) => cell(r[c.key]))),
    ];
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\r\n')], { type: 'text/csv' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.config.title}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  @HostListener('document:click', ['$event'])
  closePanel(event: MouseEvent): void {
    const pop = (event.target as HTMLElement).closest?.('.pr-pop');
    if (!pop || !this.host.nativeElement.contains(pop)) {
      this.openPanel = null;
    }
  }

  @HostListener('document:keydown.escape')
  escape(): void {
    this.openPanel = null;
  }
}
