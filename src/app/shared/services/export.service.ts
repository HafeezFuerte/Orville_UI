import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { TranslateService } from '@ngx-translate/core';
import { Common_TabsService } from '../../components/portfolio/services/common_tabs.service';
import { CommonService } from '../../services/common.service';

export type ExportFormat = 'excel' | 'pdf' | 'json';
export type ExportStatusFilter = 'both' | 'active' | 'inactive';

export interface ExportColumnDef {
  key: string;
  label?: string;
  labelKey?: string;
  visible?: boolean;
}

export interface ExportModalConfig {
  title: string;
  fileName?: string;
  featureId?: string;
  resultKey?: string;
  rows?: any[];
  columns?: ExportColumnDef[];
  dateField?: string;
  statusField?: string;
  filter_condition?: string;
  searchKeyword?: string;
  extraFilterList?: { key: string; value: any }[];
}

export interface ExportOptions {
  format: ExportFormat;
  startDate: string;
  endDate: string;
  status: ExportStatusFilter;
  filter_condition: string;
  rowCount?: number;
}

export interface ExportResult {
  count: number;
  format: ExportFormat;
  fileName: string;
  fileSize: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private commonTabsService = inject(Common_TabsService);
  private commonService = inject(CommonService);
  private translate = inject(TranslateService);

  private activeConfigSubject = new BehaviorSubject<ExportModalConfig | null>(null);
  public readonly activeConfig$ = this.activeConfigSubject.asObservable();

  open(config: ExportModalConfig): void {
    this.activeConfigSubject.next({
      ...config,
      filter_condition: config.filter_condition ?? ''
    });
  }

  close(): void {
    this.activeConfigSubject.next(null);
  }

  executeExport(config: ExportModalConfig, options: ExportOptions): Observable<ExportResult> {
    return this.fetchRows(config, options).pipe(
      map((rawRows) => {
        const filtered = this.applyFilters(rawRows, config, options);
        if (!filtered || filtered.length === 0) {
          return {
            count: 0,
            format: options.format,
            fileName: '',
            fileSize: '0 B'
          };
        }
        const mapped = this.mapRowsToColumns(filtered, config.columns);
        const result = this.downloadFile(mapped, config, options);
        this.logDownload(config.title, options.format, result.fileSize);
        return result;
      })
    );
  }

  private fetchRows(config: ExportModalConfig, options: ExportOptions): Observable<any[]> {
    const fallbackRows = Array.isArray(config.rows) ? config.rows : [];
    if (!config.featureId) {
      return of(fallbackRows);
    }

    const filterList: { key: string; value: any }[] = [...(config.extraFilterList || [])];

    if (options.startDate && options.endDate) {
      const startSql = this.formatSqlDate(options.startDate);
      const endSql = this.formatSqlDate(options.endDate);
      if (startSql && endSql) {
        filterList.push({
          key: 'P.created_date',
          value: ` between '${startSql}' and '${endSql}'`
        });
      }
    }

    if (options.status === 'active' || options.status === 'inactive') {
      filterList.push({
        key: 'P.is_active',
        value: options.status === 'active' ? 1 : 0
      });
    }

    const pageCount = options.rowCount && options.rowCount > 0 ? options.rowCount : 5000;

    const user = this.commonService.getCurrentUser();
    const payload = {
      userid: user?.userId || 1,
      company_id: user?.companyId || 1,
      clientId: user?.clientId || '74BB6922',
      clientID: user?.clientId || '74BB6922',
      source: 'web',
      languageid: 1,
      page_no: 0,
      seqno: 0,
      search_keyword: config.searchKeyword || '',
      pagecount: pageCount,
      filter_by: '',
      filter_list: JSON.stringify(filterList),
      featureid: config.featureId
    };

    return this.commonTabsService.getCommonGrid(payload).pipe(
      map((res: any) => {
        if (res && (res.statusCode == 200 || res.statusCode === '200') && res.objResult) {
          const obj = res.objResult;
          const exactKey = config.resultKey || config.featureId!.toLowerCase();
          if (Array.isArray(obj[exactKey]) && obj[exactKey].length > 0) {
            return obj[exactKey];
          }
          const firstArray = Object.entries(obj)
            .filter(([k, v]) => k !== 'rows_info' && Array.isArray(v))
            .map(([, v]) => v as any[])
            .find((arr) => arr.length > 0);
          if (firstArray && firstArray.length > 0) {
            return firstArray;
          }
        }
        return fallbackRows;
      }),
      catchError(() => of(fallbackRows))
    );
  }

  private applyFilters(rows: any[], config: ExportModalConfig, options: ExportOptions): any[] {
    const startMs = this.parseDateStartMs(options.startDate);
    const endMs = this.parseDateEndMs(options.endDate);
    const condition = (options.filter_condition || '').trim();

    return (rows || []).filter((row) => {
      if (!row || typeof row !== 'object') return false;

      if (startMs !== null || endMs !== null) {
        const rowDateMs = this.extractRowDateMs(row, config.dateField);
        if (rowDateMs !== null) {
          if (startMs !== null && rowDateMs < startMs) return false;
          if (endMs !== null && rowDateMs > endMs) return false;
        }
      }

      if (options.status !== 'both' && !this.matchesStatus(row, options.status, config.statusField)) {
        return false;
      }

      if (condition && !this.matchesFilterCondition(row, condition)) {
        return false;
      }

      return true;
    });
  }

  private extractRowDateMs(row: any, explicitField?: string): number | null {
    const candidates = [
      explicitField,
      'created_date',
      'createdDate',
      'created_at',
      'createdAt',
      'start_date',
      'startDate',
      'reservation_date',
      'invoice_date',
      'due_date',
      'date',
      'created'
    ].filter(Boolean) as string[];

    for (const key of candidates) {
      if (row[key]) {
        const parsed = this.parseDateStartMs(String(row[key]));
        if (parsed !== null) return parsed;
      }
    }
    return null;
  }

  private parseDateStartMs(value: string): number | null {
    if (!value || !String(value).trim()) return null;
    const raw = String(value).trim();

    // Handle DD/MM/YYYY or DD-MM-YYYY
    const dmy = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(raw);
    if (dmy) {
      const dt = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), 0, 0, 0, 0);
      return isNaN(dt.getTime()) ? null : dt.getTime();
    }

    // Handle YYYY-MM-DD (prefix or full)
    const ymd = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(raw);
    if (ymd) {
      const dt = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 0, 0, 0, 0);
      return isNaN(dt.getTime()) ? null : dt.getTime();
    }

    const dt = new Date(raw);
    if (isNaN(dt.getTime())) return null;
    return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0).getTime();
  }

  private parseDateEndMs(value: string): number | null {
    const start = this.parseDateStartMs(value);
    if (start === null) return null;
    return start + 24 * 60 * 60 * 1000 - 1;
  }

  private matchesStatus(row: any, expected: 'active' | 'inactive', explicitField?: string): boolean {
    if (row.is_active !== undefined && row.is_active !== null) {
      const isAct = row.is_active === true || row.is_active === 1 || String(row.is_active) === '1';
      return expected === 'active' ? isAct : !isAct;
    }

    const statusKeys = [explicitField, 'status_nm', 'status', 'internal_status', 'is_published'].filter(Boolean) as string[];
    let rawStatus = '';
    for (const key of statusKeys) {
      if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
        if (key === 'is_published') {
          const pub = row[key] === true || row[key] === 1 || String(row[key]) === '1';
          return expected === 'active' ? pub : !pub;
        }
        rawStatus = String(row[key]).toLowerCase();
        break;
      }
    }

    if (!rawStatus) {
      return expected === 'active';
    }

    const inactiveTokens = ['inactive', 'blocked', 'closed', 'cancelled', 'canceled', 'rejected', 'expired', 'disabled', 'down', 'archived'];
    const isInactive = inactiveTokens.some((tok) => rawStatus.includes(tok));
    return expected === 'active' ? !isInactive : isInactive;
  }

  private matchesFilterCondition(row: any, condition: string): boolean {
    const clauses = condition
      .split(/\s+(?:and|&&)\s+|[,;]+/i)
      .map((c) => c.trim())
      .filter(Boolean);

    return clauses.every((clause) => {
      const kv = /^([a-zA-Z0-9_.\s]+?)\s*[:=]\s*(.+)$/.exec(clause);
      if (kv) {
        const keyHint = kv[1].trim().toLowerCase().replace(/\s+/g, '_');
        const valHint = kv[2].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
        const matchingKey = Object.keys(row).find(
          (k) => k.toLowerCase() === keyHint || k.toLowerCase().includes(keyHint)
        );
        if (!matchingKey) return false;
        return String(row[matchingKey] ?? '').toLowerCase().includes(valHint);
      }
      const q = clause.toLowerCase();
      return Object.values(row).some((val) => val !== null && val !== undefined && String(val).toLowerCase().includes(q));
    });
  }

  private mapRowsToColumns(rows: any[], columns?: ExportColumnDef[]): Record<string, any>[] {
    if (!rows || rows.length === 0) return [];

    const activeCols = (columns || []).filter(
      (c) => c.visible !== false && c.key && !['action', 'actions'].includes(c.key.toLowerCase())
    );

    if (activeCols.length === 0) {
      return rows.map((row) => {
        const clean: Record<string, any> = {};
        for (const [k, v] of Object.entries(row)) {
          if (v === null || v === undefined || typeof v !== 'object') {
            clean[k] = v ?? '';
          }
        }
        return clean;
      });
    }

    return rows.map((row) => {
      const out: Record<string, any> = {};
      for (const col of activeCols) {
        const labelSource = col.labelKey || col.label || col.key;
        const translated = labelSource ? this.translate.instant(labelSource) : col.key;
        const header = translated && translated !== labelSource ? translated : (col.label || col.key);
        const val = row[col.key];
        out[header] = val !== null && val !== undefined && typeof val !== 'object' ? val : (val ? JSON.stringify(val) : '');
      }
      return out;
    });
  }

  private downloadFile(mappedRows: Record<string, any>[], config: ExportModalConfig, options: ExportOptions): ExportResult {
    const baseName = (config.fileName || config.title || 'export')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (options.format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(mappedRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, (config.title || 'Export').slice(0, 31));
      const fileName = `${baseName}_${dateStamp}.xlsx`;
      const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
      XLSX.writeFile(wb, fileName);
      return {
        count: mappedRows.length,
        format: 'excel',
        fileName,
        fileSize: this.formatBytes(buffer?.byteLength || 0)
      };
    }

    if (options.format === 'json') {
      const jsonText = JSON.stringify(mappedRows, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const fileName = `${baseName}_${dateStamp}.json`;
      this.triggerBlobDownload(blob, fileName);
      return {
        count: mappedRows.length,
        format: 'json',
        fileName,
        fileSize: this.formatBytes(blob.size)
      };
    }

    // PDF via clean styled print window/iframe (supports Arabic/RTL + English)
    const html = this.buildPrintableHtml(mappedRows, config, options);
    this.printHtmlAsPdf(html, `${baseName}_${dateStamp}`);
    const byteSize = new Blob([html], { type: 'text/html' }).size;
    return {
      count: mappedRows.length,
      format: 'pdf',
      fileName: `${baseName}_${dateStamp}.pdf`,
      fileSize: this.formatBytes(byteSize)
    };
  }

  private triggerBlobDownload(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private buildPrintableHtml(rows: Record<string, any>[], config: ExportModalConfig, options: ExportOptions): string {
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    const escapeHtml = (val: any) =>
      String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const headCells = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
    const bodyRows = rows
      .map(
        (r) =>
          `<tr>${headers.map((h) => `<td>${escapeHtml(r[h])}</td>`).join('')}</tr>`
      )
      .join('');

    const dir = document.documentElement.getAttribute('dir') || 'ltr';
    const metaParts = [
      `Status: ${options.status.toUpperCase()}`,
      options.startDate ? `From: ${options.startDate}` : '',
      options.endDate ? `To: ${options.endDate}` : '',
      options.filter_condition ? `Filter: ${options.filter_condition}` : '',
      `Records: ${rows.length}`
    ].filter(Boolean);

    return `<!doctype html>
<html dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(config.title)} Export</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; margin: 20px; color: #1e293b; font-size: 12px; }
    h1 { font-size: 18px; margin: 0 0 6px; color: #0f172a; }
    .meta { font-size: 11px; color: #64748b; margin-bottom: 14px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: start; word-break: break-word; }
    th { background: #f1f5f9; font-weight: 600; color: #0f172a; }
    tr:nth-child(even) td { background: #f8fafc; }
    @media print { body { margin: 10px; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(config.title)}</h1>
  <div class="meta">${escapeHtml(metaParts.join('  |  '))}</div>
  <table>
    <thead><tr>${headCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;
  }

  private printHtmlAsPdf(html: string, docTitle: string): void {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
    doc.title = docTitle;

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    }, 300);
  }

  private logDownload(reportName: string, format: ExportFormat, fileSize: string): void {
    const user = this.commonService.getCurrentUser();
    const payload = {
      report_name: reportName || 'Export Report',
      requested_by: Number(user?.userId) || 1,
      format: format.toUpperCase(),
      status: 'Completed',
      file_size: fileSize,
      company_id: Number(user?.companyId) || 1,
      clientId: user?.clientId || '74BB6922'
    };
    this.commonTabsService.saveDownloads(payload).pipe(catchError(() => of(null))).subscribe();
  }

  private formatSqlDate(value: string): string {
    if (!value || !value.trim()) return '';
    const raw = value.trim();
    const dmy = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(raw);
    if (dmy) {
      const dd = dmy[1].padStart(2, '0');
      const mm = dmy[2].padStart(2, '0');
      return `${dmy[3]}-${mm}-${dd}`;
    }
    const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
    if (ymd) {
      return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
    }
    const dt = new Date(raw);
    if (isNaN(dt.getTime())) return '';
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private formatBytes(bytes: number): string {
    if (!bytes || bytes <= 0) return '1 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
}
