import { Component, ElementRef, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { DetailDocument } from '../procurement.models';

/** Printable summary: Figma 582:17428 (request), 586:17106 (order), 584:16397 (quotation). */
@Component({
  selector: 'app-procurement-document',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './procurement-document.component.html',
  styleUrl: './procurement-document.component.scss',
})
export class ProcurementDocumentComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input({ required: true }) doc!: DetailDocument;

  /** Prints a copy placed directly in the body, so menus and other cards stay out of the page.
   *  The browser's print dialog also covers "Save as PDF". */
  print(): void {
    const copy = this.host.nativeElement.cloneNode(true) as HTMLElement;
    copy.classList.add('procurement-print');
    document.body.append(copy);
    window.addEventListener('afterprint', () => copy.remove(), { once: true });
    window.print();
  }
}
