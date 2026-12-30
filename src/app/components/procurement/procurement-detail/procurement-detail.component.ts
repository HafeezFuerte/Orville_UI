import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { combineLatest } from 'rxjs';
import { BADGE_TONES, DetailConfig, DetailTab, ListRow } from '../procurement.models';
import { ProcurementDocumentComponent } from '../procurement-document/procurement-document.component';
import { ProcurementPagerComponent } from '../procurement-pager/procurement-pager.component';
import { ProcurementRelatedComponent } from '../procurement-related/procurement-related.component';

/** Figma Portals record pages: 582:15600, 584:16177, 586:16886, 587:17639. Sample data only. */
@Component({
  selector: 'app-procurement-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TranslateModule,
    ProcurementDocumentComponent,
    ProcurementPagerComponent,
    ProcurementRelatedComponent,
  ],
  templateUrl: './procurement-detail.component.html',
  styleUrl: './procurement-detail.component.scss',
})
export class ProcurementDetailComponent {
  private router = inject(Router);
  private translate = inject(TranslateService);
  private toastr = inject(ToastrService);

  @ViewChild('popup') popup?: ElementRef<HTMLDialogElement>;

  config!: DetailConfig;
  tab: DetailTab = 'summary';
  notesTab: 'notes' | 'documents' = 'notes';
  slaTab: 'active' | 'history' = 'active';
  section = 0;
  vendorQuery = '';
  picked = new Set<string>();

  constructor() {
    const route = inject(ActivatedRoute);
    combineLatest([route.data, route.paramMap])
      .pipe(takeUntilDestroyed())
      .subscribe(([data, params]) => this.open(data['detail'], params.get('id') ?? ''));
  }

  /** Every record shows the Figma sample, with its own number, name and status from the list. */
  private open(sample: DetailConfig, id: string): void {
    const row = sample.records.find((r) => r['id'] === '#' + id);
    const name = row?.['name'] ?? sample.name;
    const { records, ...rest } = sample;
    const filled = this.fill(rest, { '{id}': id || sample.id, '{name}': name });
    const status = id !== sample.id ? row?.['status'] : undefined;
    this.config = {
      ...filled,
      records,
      id: id || sample.id,
      name,
      badge: status ? { label: status, tone: BADGE_TONES[status] ?? 'neutral' } : sample.badge,
    };
    this.tab = 'summary';
    this.notesTab = 'notes';
    this.slaTab = 'active';
    this.vendorQuery = '';
    this.picked.clear();
  }

  private fill<T>(value: T, tokens: Record<string, string>): T {
    if (typeof value === 'string') {
      return Object.entries(tokens).reduce((s, [k, v]) => s.split(k).join(v), value as string) as T;
    }
    if (Array.isArray(value)) {
      return value.map((v) => this.fill(v, tokens)) as T;
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.fill(v, tokens)])) as T;
    }
    return value;
  }

  get vendors(): ListRow[] {
    const q = this.vendorQuery.trim().toLowerCase();
    return (this.config.vendors ?? []).filter((v) => !q || Object.values(v).some((x) => x.toLowerCase().includes(q)));
  }

  get allPicked(): boolean {
    return this.vendors.length > 0 && this.vendors.every((v) => this.picked.has(v['name']));
  }

  pick(name: string): void {
    if (!this.picked.delete(name)) {
      this.picked.add(name);
    }
  }

  pickAll(): void {
    const all = this.allPicked;
    this.vendors.forEach((v) => (all ? this.picked.delete(v['name']) : this.picked.add(v['name'])));
  }

  initials(name: string): string {
    const words = name.split(' ');
    return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : name.slice(0, 2)).toUpperCase();
  }

  run(path?: string): void {
    if (path) {
      void this.router.navigate([path]);
    } else {
      this.preview();
    }
  }

  /** Buttons that need the backend, which is out of scope for these pages. */
  preview(): void {
    this.toastr.info(this.translate.instant('web.procurement.designOnly'));
  }

  moveTab(event: KeyboardEvent, step: number): void {
    const rtl = getComputedStyle(event.target as HTMLElement).direction === 'rtl';
    const tabs = this.config.tabs;
    const index = (tabs.indexOf(this.tab) + (rtl ? -step : step) + tabs.length) % tabs.length;
    this.tab = tabs[index];
    const list = (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="tab"]');
    list[index].focus();
    event.preventDefault();
  }

  openPopup(): void {
    this.section = 0;
    this.popup?.nativeElement.showModal();
  }

  closePopup(): void {
    this.popup?.nativeElement.close();
  }

  goSection(index: number, body: HTMLElement): void {
    this.section = index;
    const target = body.children[index] as HTMLElement;
    body.scrollTo({ top: target.offsetTop - body.offsetTop - 20, behavior: 'smooth' });
  }
}
