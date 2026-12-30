import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

/** Figma "Select Container" with chevron, divider and search icon: a searchable picker. */
@Component({
  selector: 'app-procurement-lookup',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <button #box type="button" class="lk__box" [disabled]="disabled" aria-haspopup="listbox"
      [attr.aria-expanded]="open" [attr.aria-label]="label" (click)="toggle()">
      <span class="lk__value" [class.lk__value--empty]="!value.length">{{ value.join(', ') || placeholder }}</span>
      <img class="pr-ico" src="assets/images/procurement/chevron.svg" alt="" width="14" height="14" />
      <i></i>
      <img class="pr-ico" src="assets/images/procurement/search.svg" alt="" width="14" height="14" />
    </button>
    <div *ngIf="open" class="lk__panel" [ngStyle]="position">
      <input #search type="search" [(ngModel)]="query" [placeholder]="'web.procurement.search' | translate"
        [attr.aria-label]="'web.procurement.search' | translate" />
      <ul role="listbox" [attr.aria-multiselectable]="multiple">
        <li *ngFor="let o of matches" role="option" [attr.aria-selected]="value.includes(o)">
          <button type="button" [class.is-on]="value.includes(o)" (click)="pick(o)">{{ o }}</button>
        </li>
        <li *ngIf="!matches.length" class="lk__none">{{ 'web.procurement.noRecords' | translate }}</li>
      </ul>
    </div>
  `,
  styleUrl: './procurement-lookup.component.scss',
})
export class ProcurementLookupComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input() options: string[] = [];
  @Input() placeholder = '';
  @Input() label = '';
  @Input() multiple = false;
  @Input() disabled = false;
  @Input() value: string[] = [];
  @Output() valueChange = new EventEmitter<string[]>();
  @ViewChild('box', { static: true }) box!: ElementRef<HTMLButtonElement>;
  @ViewChild('search') set searchInput(el: ElementRef<HTMLInputElement> | undefined) {
    el?.nativeElement.focus({ preventScroll: true });
  }

  open = false;
  query = '';
  position: Record<string, string> = {};

  get matches(): string[] {
    const q = this.query.trim().toLowerCase();
    return this.options.filter((o) => o.toLowerCase().includes(q));
  }

  /** Fixed to the viewport so scrolling containers cannot clip the panel. */
  toggle(): void {
    this.open = !this.open;
    this.query = '';
    const r = this.box.nativeElement.getBoundingClientRect();
    const above = r.bottom + 270 > window.innerHeight && r.top > 270;
    this.position = {
      left: `${r.left}px`,
      width: `${Math.max(r.width, 220)}px`,
      ...(above ? { bottom: `${window.innerHeight - r.top + 4}px` } : { top: `${r.bottom + 4}px` }),
    };
  }

  pick(option: string): void {
    if (this.multiple) {
      this.value = this.value.includes(option)
        ? this.value.filter((v) => v !== option)
        : [...this.value, option];
    } else {
      this.value = [option];
      this.close();
    }
    this.valueChange.emit(this.value);
  }

  close(): void {
    this.open = false;
    this.box.nativeElement.focus({ preventScroll: true });
  }

  @HostListener('document:click', ['$event'])
  outside(event: MouseEvent): void {
    if (!event.composedPath().includes(this.host.nativeElement)) {
      this.open = false;
    }
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  dismiss(): void {
    this.open = false;
  }

  @HostListener('keydown.escape')
  escape(): void {
    if (this.open) {
      this.close();
    }
  }
}
