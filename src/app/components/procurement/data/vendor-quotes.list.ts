import { ListConfig } from '../procurement.models';

/** Sample rows copied from Figma 579:15583. */
export const VENDOR_QUOTE_LIST: ListConfig = {
  title: 'vendorQuote',
  subtitle: 'vendorQuoteSub',
  search: 'searchVendorQuotes',
  viewAll: 'allVendorQuotes',
  viewKey: 'moduleState',
  filters: ['vendor', 'createdBy'],
  total: 1,
  columns: [
    { key: 'id', label: 'id', width: 46, pinned: true, kind: 'link', nowrap: true },
    { key: 'requestForQuotation', label: 'requestForQuotation', width: 150, pinned: true, kind: 'link', nowrap: true },
    { key: 'vendor', label: 'vendor', width: 220, kind: 'link', nowrap: true },
    { key: 'expectedReplyDate', label: 'expectedReplyDate', width: 135 },
    { key: 'moduleState', label: 'moduleState', width: 170, kind: 'badge' },
    { key: 'purchaseOrder', label: 'purchaseOrder', width: 110 },
    { key: 'replyDate', label: 'replyDate', width: 90 },
    { key: 'createdBy', label: 'createdBy', width: 90 },
    { key: 'createdTime', label: 'createdTime', width: 125 },
    { key: 'modifiedBy', label: 'modifiedBy', width: 90 },
    { key: 'modifiedTime', label: 'modifiedTime', width: 125 },
  ],
  rows: [
    { id: '#974', requestForQuotation: 'Test Quotation', vendor: 'Kalams Vision Technical Services', expectedReplyDate: 'N/A', moduleState: 'Awaiting Vendor Quote', purchaseOrder: 'N/A', replyDate: 'N/A', createdBy: 'Orville', createdTime: '12-11-2026 11:53', modifiedBy: 'Orville', modifiedTime: '12-11-2026 11:53' },
  ],
};
