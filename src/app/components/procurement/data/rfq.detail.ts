import { DetailConfig, DetailSection, RelatedList } from '../procurement.models';
import { RFQ_LIST } from './rfqs.list';

/** Sample details copied from Figma 584:16177, 584:16805, 584:17341, 584:17877, 584:18563. {id} and {name} are filled from the opened record. */
const RFQ_INFO: DetailSection[] = [
  {
    title: 'primaryDetails',
    fields: [
      { label: 'id', value: '{id}' },
      { label: 'localId', value: '31' },
      { label: 'storeroom', value: '' },
      { label: 'vendor', value: 'Datong Shuntan Commercial FZCO', kind: 'link' },
      { label: 'requestedDate', value: '28-11-2026' },
      { label: 'rfqType', value: 'Open Bid' },
      { label: 'expectedReplyDate', value: '' },
      { label: 'purchaseRequest', value: '' },
      { label: 'requestedBy', value: 'Orville' },
    ],
  },
  {
    title: 'otherDetails',
    fields: [
      { label: 'createdBy', value: 'Orville' },
      { label: 'createdTime', value: '28-11-2026 11:05' },
      { label: 'modifiedBy', value: 'Orville' },
      { label: 'modifiedTime', value: '28-11-2026 11:05' },
    ],
  },
];

const RFQ_RELATED: RelatedList[] = [
  {
    title: 'requestForQuotationLineItems',
    columns: [
      { key: 'id', label: 'id', width: 55, kind: 'strong' },
      { key: 'awardedPrice', label: 'awardedPrice', width: 95 },
      { key: 'awardedTo', label: 'awardedTo', width: 80 },
      { key: 'description', label: 'description', width: 210 },
      { key: 'enteredQuantity', label: 'enteredQuantity', width: 110 },
      { key: 'inventoryType', label: 'inventoryType', width: 100 },
      { key: 'item', label: 'item', width: 215, kind: 'link' },
      { key: 'modifiedBy', label: 'modifiedBy', width: 85 },
      { key: 'modifiedTime', label: 'modifiedTime', width: 120 },
      { key: 'quantity', label: 'quantity', width: 65 },
    ],
    rows: [
      { id: '#1424', awardedPrice: 'N/A', awardedTo: 'N/A', description: 'Tile Glue Pegoland Pedilite Puma', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Tile Glue Pegoland Pedilite Puma', modifiedBy: 'Orville', modifiedTime: '28-11-2026 11:05', quantity: '1.00' },
    ],
  },
  {
    title: 'requestForQuotationEligibleVendors',
    empty: 'noRequestForQuotationEligibleVendorsAssociated',
    columns: [],
    rows: [],
  },
];

export const RFQ_DETAIL: DetailConfig = {
  module: 'rfq',
  listPath: '/procurement/rfqs',
  editLabel: 'editRfq',
  infoTitle: 'rfqInformation',
  id: '573',
  name: 'Request For Quotation Civil',
  badge: { label: 'Unpublished', tone: 'neutral' },
  actions: [{ label: 'publishRfq', primary: true }],
  tabs: ['summary', 'vendors', 'notesDocuments', 'related', 'history'],
  document: {
    heading: 'requestForQuotation',
    title: 'requestForQuotation',
    layout: 'quotation',
    company: ['Good Hand Technical Services', 'Dubai'],
    meta: [{ value: '#31' }],
    parties: [
      { title: 'shippingAddress', lines: ['N/A'] },
      { title: 'storeroom', lines: ['N/A'] },
    ],
    details: [
      { label: 'requestedDate', value: '28-11-2026' },
      { label: 'rfqType', value: 'Open Bid' },
    ],
    subject: [
      { title: 'subject', lines: ['{name}'] },
      { title: 'description', lines: ['N/A'] },
    ],
    columns: [
      { key: 'no', label: 'sNo', width: 34 },
      { key: 'item', label: 'itemAndDescription' },
      { key: 'qty', label: 'qty', width: 28, end: true },
      { key: 'uom', label: 'uom', width: 38 },
      { key: 'awardedTo', label: 'awardedTo', width: 74 },
      { key: 'awardedPrice', label: 'awardedPriceAed', width: 96, end: true },
      { key: 'taxAmount', label: 'taxAmountAed', width: 84, end: true },
      { key: 'amount', label: 'amountAed', width: 60, end: true },
    ],
    rows: [
      { no: '1', item: 'Tile Glue Pegoland Pedilite Puma', note: 'Tile Glue Pegoland Pedilite Puma', qty: '1', uom: 'Each', awardedTo: 'N/A', awardedPrice: 'N/A', taxAmount: 'N/A', amount: 'N/A' },
    ],
    createdBy: 'Orville',
    modifiedTime: '28-11-2026 11:05',
  },
  vendors: [
    { name: 'Datong Shuntan Commercial FZCO', contact: 'Datong Shuntan Commercial FZCO', email: 'N/A' },
  ],
  history: [{ by: 'Orville', text: '*Orville* added the record', time: '28-11-2026 11:05' }],
  info: RFQ_INFO,
  related: RFQ_RELATED,
  records: RFQ_LIST.rows,
};
