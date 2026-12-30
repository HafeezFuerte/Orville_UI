import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { FormConfig, FormField, FormSection } from '../procurement.models';
import { SAMPLE_ITEMS } from '../data/options';
import { ProcurementLookupComponent } from '../procurement-lookup/procurement-lookup.component';

interface LineItem {
  type: string;
  name: string[];
  description: string;
  price: number | null;
  qty: number | null;
  tax: string;
}

const PLACEHOLDERS: Record<FormField['type'], string> = {
  text: 'enterText',
  number: 'enterNumber',
  amount: 'enterAmount',
  textarea: 'enterDescriptionHere',
  date: 'datePlaceholder',
  select: 'selectOption',
  lookup: 'selectOption',
  multi: 'selectOptions',
};

/** Figma Portals create forms: 573:14207, 576:15216, 578:15338, 579:16939. Nothing is saved. */
@Component({
  selector: 'app-procurement-form',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, ProcurementLookupComponent],
  templateUrl: './procurement-form.component.html',
  styleUrl: './procurement-form.component.scss',
})
export class ProcurementFormComponent {
  private router = inject(Router);
  private translate = inject(TranslateService);
  private toastr = inject(ToastrService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly items = SAMPLE_ITEMS;
  readonly itemNames = SAMPLE_ITEMS.map((i) => i.name);

  config!: FormConfig;
  /** Keyed by section and field, because address sections share field names. */
  values: Record<string, string> = {};
  picks: Record<string, string[]> = {};
  files: Record<string, string> = {};
  lines: LineItem[] = [];
  addDiscount = false;
  discount: number | null = null;
  submitted = false;
  active = '';

  constructor() {
    inject(ActivatedRoute)
      .data.pipe(takeUntilDestroyed())
      .subscribe((data) => this.reset(data['form']));
  }

  private reset(config: FormConfig): void {
    this.config = config;
    this.values = {};
    this.picks = {};
    this.files = {};
    this.lines = [this.newLine()];
    this.addDiscount = false;
    this.discount = null;
    this.submitted = false;
    this.active = this.nav[0].title;
    for (const s of config.sections) {
      for (const f of s.fields ?? []) {
        if (f.type === 'lookup' || f.type === 'multi') {
          this.picks[this.id(s, f)] = f.value ? [f.value] : [];
        } else {
          this.values[this.id(s, f)] = f.value ?? '';
        }
      }
    }
  }

  get nav(): FormSection[] {
    return this.config.sections.filter((s) => !s.hideInNav);
  }

  id(section: FormSection, field: FormField): string {
    return `${section.title}-${field.key}`;
  }

  placeholder(field: FormField): string {
    return 'web.procurement.' + (field.placeholder ?? PLACEHOLDERS[field.type]);
  }

  private newLine(): LineItem {
    return { type: 'Item', name: [], description: '', price: null, qty: null, tax: '' };
  }

  addLine(): void {
    this.lines.push(this.newLine());
  }

  removeLine(index: number): void {
    this.lines.splice(index, 1);
    if (!this.lines.length) {
      this.addLine();
    }
  }

  unit(line: LineItem): string {
    return this.items.find((i) => i.name === line.name[0])?.unit ?? '—';
  }

  lineTotal(line: LineItem): number {
    return (line.price ?? 0) * (line.qty ?? 0) * (1 + Number(line.tax || 0) / 100);
  }

  get subTotal(): number {
    return this.lines.reduce((sum, l) => sum + this.lineTotal(l), 0);
  }

  get grandTotal(): number {
    return Math.max(0, this.subTotal - (this.addDiscount ? this.discount ?? 0 : 0));
  }

  /** Date picked in the native calendar, shown as DD-MM-YYYY like the design. */
  setDate(id: string, iso: string): void {
    this.values[id] = iso.split('-').reverse().join('-');
  }

  /** Error key of a field once the user tried to submit. */
  error(section: FormSection, field: FormField): string | null {
    if (!this.submitted) {
      return null;
    }
    const id = this.id(section, field);
    const value = this.picks[id]?.length ? 'picked' : (this.values[id] ?? '').toString().trim();
    if (field.required && !value) {
      return 'fieldRequired';
    }
    return field.type === 'date' && value && !this.isDate(value) ? 'dateInvalid' : null;
  }

  private isDate(value: string): boolean {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
    if (!m) {
      return false;
    }
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1;
  }

  pickFile(slot: string, input: HTMLInputElement): void {
    this.files[slot] = input.files?.[0]?.name ?? '';
  }

  goTo(section: FormSection): void {
    this.active = section.title;
    document.getElementById('pf-' + section.title)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Highlight the last section whose top has passed the header. */
  @HostListener('window:scroll')
  trackSection(): void {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const passed = this.nav.filter(
      (s) => (document.getElementById('pf-' + s.title)?.getBoundingClientRect().top ?? 0) < 160
    );
    const current = atEnd && window.scrollY > 0 ? this.nav[this.nav.length - 1] : passed[passed.length - 1];
    this.active = (current ?? this.nav[0]).title;
  }

  back(): void {
    void this.router.navigate([this.config.listPath]);
  }

  submit(): void {
    this.submitted = true;
    const invalid = this.config.sections.some((s) => s.fields?.some((f) => this.error(s, f)));
    if (invalid) {
      setTimeout(() => {
        const first = this.host.nativeElement.querySelector('.pf__field--error');
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        first?.querySelector<HTMLElement>('input, textarea, select, button')?.focus({ preventScroll: true });
      });
      return;
    }
    this.toastr.info(this.translate.instant('web.procurement.designOnly'));
    this.back();
  }
}
