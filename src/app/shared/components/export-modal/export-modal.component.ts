import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { FlowbiteDatepickerDirective } from '../../directives/flowbite-datepicker.directive';
import {
  ExportFormat,
  ExportModalConfig,
  ExportService,
  ExportStatusFilter
} from '../../services/export.service';

@Component({
  selector: 'app-export-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, FlowbiteDatepickerDirective],
  templateUrl: './export-modal.component.html',
  styleUrls: ['./export-modal.component.scss']
})
export class ExportModalComponent implements OnInit, OnDestroy {
  private exportService = inject(ExportService);
  private toastr = inject(ToastrService);

  private sub?: Subscription;
  config: ExportModalConfig | null = null;

  selectedFormat: ExportFormat = 'excel';
  startDate = '';
  endDate = '';
  selectedStatus: ExportStatusFilter = 'both';
  filterCondition = '';
  rowCount: number | null = 5000;
  isExporting = false;

  readonly formats: { id: ExportFormat; label: string; ext: string; icon: string }[] = [
    { id: 'excel', label: 'Excel', ext: '.xlsx', icon: 'ri-file-excel-2-line' },
    { id: 'pdf', label: 'PDF', ext: '.pdf', icon: 'ri-file-pdf-2-line' },
    { id: 'json', label: 'JSON', ext: '.json', icon: 'ri-braces-line' }
  ];

  readonly statusOptions: { id: ExportStatusFilter; label: string }[] = [
    { id: 'both', label: 'Both' },
    { id: 'active', label: 'Active' },
    { id: 'inactive', label: 'Inactive' }
  ];

  ngOnInit(): void {
    this.sub = this.exportService.activeConfig$.subscribe((cfg) => {
      this.config = cfg;
      if (cfg) {
        this.selectedFormat = 'excel';
        this.startDate = '';
        this.endDate = '';
        this.selectedStatus = 'both';
        this.filterCondition = cfg.filter_condition ?? '';
        this.rowCount = 5000;
        this.isExporting = false;
        document.body.classList.add('ov-modal-open');
      } else {
        document.body.classList.remove('ov-modal-open');
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    document.body.classList.remove('ov-modal-open');
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.config && !this.isExporting) {
      this.close();
    }
  }

  close(): void {
    if (this.isExporting) return;
    document.body.classList.remove('ov-modal-open');
    this.exportService.close();
  }

  onExport(): void {
    if (!this.config || this.isExporting) return;

    const startMs = this.parseDateMs(this.startDate);
    const endMs = this.parseDateMs(this.endDate);
    if (startMs !== null && endMs !== null && startMs > endMs) {
      this.toastr.error('Start date cannot be after End date');
      return;
    }

    const requestedRows = Number(this.rowCount);
    this.isExporting = true;
    this.exportService
      .executeExport(this.config, {
        format: this.selectedFormat,
        startDate: this.startDate,
        endDate: this.endDate,
        status: this.selectedStatus,
        filter_condition: this.filterCondition || '',
        rowCount: requestedRows > 0 ? requestedRows : 5000
      })
      .subscribe({
        next: (res) => {
          this.isExporting = false;
          if (res.count === 0) {
            this.toastr.warning('No matching records found for the selected filters');
            return;
          }
          this.toastr.success(`Exported ${res.count} record(s) as ${res.format.toUpperCase()}`);
          this.exportService.close();
        },
        error: (err) => {
          this.isExporting = false;
          console.error('Export error:', err);
          this.toastr.error('Failed to export records');
        }
      });
  }

  private parseDateMs(value: string): number | null {
    if (!value || !value.trim()) return null;
    const raw = value.trim();
    const dmy = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(raw);
    if (dmy) {
      const dt = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
      return isNaN(dt.getTime()) ? null : dt.getTime();
    }
    const dt = new Date(raw);
    return isNaN(dt.getTime()) ? null : dt.getTime();
  }
}
