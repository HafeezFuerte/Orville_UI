import { Injectable } from '@angular/core';

export interface AttachmentFieldOptions {
  hasIssueDate: boolean;
  hasExpiryDate: boolean;
  hasNumber: boolean;
  hasIssuingAuthority: boolean;
  hasFutureIssueDate: boolean;
  renewAttachment: boolean;
}

export interface AttachmentTypeRow extends AttachmentFieldOptions {
  id: number;
  name: string;
  attachmentsCount: number;
  expiryReminderDays: number;
}

const STORAGE_KEY = 'orville_attachment_types_v1';

const DEFAULT_ATTACHMENT_TYPES: AttachmentTypeRow[] = [
  {
    id: 929,
    name: 'Tenancy Contract',
    hasIssueDate: true,
    hasExpiryDate: true,
    hasNumber: true,
    hasIssuingAuthority: true,
    hasFutureIssueDate: true,
    renewAttachment: false,
    attachmentsCount: 5479,
    expiryReminderDays: 0,
  },
  {
    id: 1018,
    name: 'Visa',
    hasIssueDate: true,
    hasExpiryDate: true,
    hasNumber: true,
    hasIssuingAuthority: true,
    hasFutureIssueDate: true,
    renewAttachment: false,
    attachmentsCount: 234,
    expiryReminderDays: 0,
  },
  {
    id: 1019,
    name: 'Passport',
    hasIssueDate: true,
    hasExpiryDate: true,
    hasNumber: true,
    hasIssuingAuthority: true,
    hasFutureIssueDate: true,
    renewAttachment: false,
    attachmentsCount: 412,
    expiryReminderDays: 0,
  },
  {
    id: 1020,
    name: 'ID',
    hasIssueDate: true,
    hasExpiryDate: true,
    hasNumber: true,
    hasIssuingAuthority: true,
    hasFutureIssueDate: true,
    renewAttachment: false,
    attachmentsCount: 891,
    expiryReminderDays: 0,
  },
  {
    id: 1021,
    name: 'Photo',
    hasIssueDate: false,
    hasExpiryDate: false,
    hasNumber: false,
    hasIssuingAuthority: false,
    hasFutureIssueDate: false,
    renewAttachment: false,
    attachmentsCount: 156,
    expiryReminderDays: 0,
  },
  {
    id: 1022,
    name: 'Document',
    hasIssueDate: false,
    hasExpiryDate: false,
    hasNumber: false,
    hasIssuingAuthority: false,
    hasFutureIssueDate: false,
    renewAttachment: false,
    attachmentsCount: 3201,
    expiryReminderDays: 0,
  },
  {
    id: 1023,
    name: 'After Image',
    hasIssueDate: false,
    hasExpiryDate: false,
    hasNumber: false,
    hasIssuingAuthority: false,
    hasFutureIssueDate: false,
    renewAttachment: false,
    attachmentsCount: 88,
    expiryReminderDays: 0,
  },
  {
    id: 1024,
    name: 'Before Image',
    hasIssueDate: false,
    hasExpiryDate: false,
    hasNumber: false,
    hasIssuingAuthority: false,
    hasFutureIssueDate: false,
    renewAttachment: false,
    attachmentsCount: 92,
    expiryReminderDays: 0,
  },
  {
    id: 1025,
    name: 'Trade License',
    hasIssueDate: true,
    hasExpiryDate: true,
    hasNumber: true,
    hasIssuingAuthority: true,
    hasFutureIssueDate: true,
    renewAttachment: false,
    attachmentsCount: 67,
    expiryReminderDays: 0,
  },
];

@Injectable({
  providedIn: 'root',
})
export class AttachmentTypesConfigService {
  getRows(): AttachmentTypeRow[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors and return defaults
    }
    return DEFAULT_ATTACHMENT_TYPES.map((row) => ({ ...row }));
  }

  saveRows(rows: AttachmentTypeRow[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // Ignore storage errors
    }
  }

  getFieldOptionsForDocType(
    docTypeId: unknown,
    apiDocType?: Record<string, any> | null
  ): AttachmentFieldOptions | null {
    if (docTypeId === null || docTypeId === undefined || docTypeId === '') {
      return null;
    }

    const rows = this.getRows();
    const idStr = String(docTypeId).trim();
    const apiName = typeof apiDocType?.['name'] === 'string' ? apiDocType['name'].trim().toLowerCase() : '';

    const matched =
      rows.find((r) => String(r.id) === idStr) ||
      (apiName ? rows.find((r) => r.name.trim().toLowerCase() === apiName) : undefined);

    if (matched) {
      return {
        hasIssueDate: !!matched.hasIssueDate,
        hasExpiryDate: !!matched.hasExpiryDate,
        hasNumber: !!matched.hasNumber,
        hasIssuingAuthority: !!matched.hasIssuingAuthority,
        hasFutureIssueDate: !!matched.hasFutureIssueDate,
        renewAttachment: !!matched.renewAttachment,
      };
    }

    if (apiDocType && ('has_issue_date' in apiDocType || 'hasIssueDate' in apiDocType)) {
      return {
        hasIssueDate: Boolean(apiDocType['has_issue_date'] ?? apiDocType['hasIssueDate']),
        hasExpiryDate: Boolean(apiDocType['has_expiry_date'] ?? apiDocType['hasExpiryDate']),
        hasNumber: Boolean(apiDocType['has_number'] ?? apiDocType['hasNumber']),
        hasIssuingAuthority: Boolean(apiDocType['has_issuing_authority'] ?? apiDocType['hasIssuingAuthority']),
        hasFutureIssueDate: Boolean(apiDocType['has_future_issue_date'] ?? apiDocType['hasFutureIssueDate']),
        renewAttachment: Boolean(apiDocType['has_renew_attachment'] ?? apiDocType['renewAttachment']),
      };
    }

    return {
      hasIssueDate: false,
      hasExpiryDate: false,
      hasNumber: false,
      hasIssuingAuthority: false,
      hasFutureIssueDate: false,
      renewAttachment: false,
    };
  }
}
