import { DetailConfig, DetailPopup, DetailSection, RelatedList } from '../procurement.models';
import { PURCHASE_REQUEST_LIST } from './purchase-requests.list';

/** Sample details copied from Figma 582:15600, 582:16333, 582:16552, 582:16771, 582:17844. {id} and {name} are filled from the opened record. */
const PR_INFO: DetailSection[] = [
  {
    title: 'generalInformation',
    fields: [
      { label: 'id', value: '{id}' },
      { label: 'description', value: 'Buhaleeba Warehouse 8 - Project' },
      { label: 'requestedBy', value: 'Mohammed Ashkar' },
      { label: 'storeroom', value: 'GH Warehouse', kind: 'link' },
      { label: 'vendor', value: '' },
      { label: 'requestedTime', value: '25-12-2026' },
      { label: 'requiredTime', value: '25-12-2026' },
      { label: 'isPoCreated', value: 'Yes' },
      { label: 'workOrder', value: 'Buhaleeba Warehouse 8 - Project', kind: 'link' },
      { label: 'site', value: 'Al Kabaisi', kind: 'link' },
    ],
    more: true,
  },
  {
    title: 'recordDetails',
    fields: [
      { label: 'createdBy', value: 'Mohammed Ashkar' },
      { label: 'createdTime', value: '25-12-2026 15:27' },
      { label: 'modifiedBy', value: 'Mohammed Ashkar' },
      { label: 'modifiedTime', value: '25-12-2026 15:34' },
    ],
  },
];

const PR_POPUP: DetailPopup = {
  title: 'purchaseRequestDetails',
  sections: [
    {
      title: 'generalInformation',
      description: 'Buhaleeba Warehouse 8 - Project',
      fields: [
        { label: 'requestedBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'storeroom', value: 'GH Warehouse', kind: 'link' },
        { label: 'vendor', value: '' },
        { label: 'requestedTime', value: '25-12-2026' },
        { label: 'requiredTime', value: '25-12-2026' },
        { label: 'isPoCreated', value: 'Yes' },
        { label: 'workOrder', value: 'Buhaleeba Warehouse 8 - Project', kind: 'link' },
        { label: 'site', value: 'Al Kabaisi', kind: 'link' },
        { label: 'quotation', value: '' },
        { label: 'inventoryRequest', value: '{name}', kind: 'link' },
        { label: 'building', value: '' },
      ],
    },
    {
      title: 'recordDetails',
      fields: [
        { label: 'createdBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'createdTime', value: '25-12-2026 15:27' },
        { label: 'modifiedBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'modifiedTime', value: '25-12-2026 15:34' },
      ],
    },
  ],
};

const PR_RELATED: RelatedList[] = [
  {
    title: 'purchaseRequestLineItems',
    columns: [
      { key: 'id', label: 'id', width: 80, kind: 'strong' },
      { key: 'cost', label: 'cost', width: 95, kind: 'strong' },
      { key: 'description', label: 'description', width: 85 },
      { key: 'enteredQuantity', label: 'enteredQuantity', width: 115 },
      { key: 'inventoryType', label: 'inventoryType', width: 100 },
      { key: 'item', label: 'item', width: 250, kind: 'link' },
      { key: 'modifiedBy', label: 'modifiedBy', width: 125 },
      { key: 'modifiedTime', label: 'modifiedTime', width: 120 },
      { key: 'purchaseRequest', label: 'purchaseRequest', width: 115, kind: 'link' },
      { key: 'quantity', label: 'quantity', width: 65 },
    ],
    rows: [
      { id: '#1099241', cost: 'AED 195.00', description: 'N/A', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Thinner 18Ltr National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:27', purchaseRequest: 'N/A', quantity: '1.00' },
      { id: '#1099240', cost: 'AED 325.00', description: 'A+B', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Guard Epoxy Primer Clear National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:27', purchaseRequest: 'N/A', quantity: '1.00' },
      { id: '#1099239', cost: 'AED 1,275.00', description: 'N/A', enteredQuantity: '3.00', inventoryType: 'Item', item: 'Paint Epoxy Grey 18Ltrs RAL 7035', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:27', purchaseRequest: 'N/A', quantity: '54.00' },
      { id: '#1099238', cost: 'AED 236.00', description: 'N/A', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:27', purchaseRequest: 'N/A', quantity: '1.00' },
      { id: '#1099237', cost: 'AED 327.00', description: 'N/A', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Paint Fenomastic W/B White Matt 9918 Jotun', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:27', purchaseRequest: 'N/A', quantity: '18.00' },
    ],
  },
];

export const PURCHASE_REQUEST_DETAIL: DetailConfig = {
  module: 'purchaseRequest',
  listPath: '/procurement/purchase-requests',
  editLabel: 'editPurchaseRequest',
  infoTitle: 'purchaseRequestInformation',
  id: '4493',
  name: 'Inventory Request from Work Order #24777517',
  badge: { label: 'PR Created', tone: 'info' },
  actions: [
    { label: 'createPo', path: '/procurement/purchase-orders/create' },
    { label: 'convertToRfq', primary: true, path: '/procurement/rfqs/create' },
  ],
  tabs: ['summary', 'notesDocuments', 'related', 'history'],
  document: {
    heading: 'summary',
    title: 'purchaseRequest',
    layout: 'request',
    company: ['Good Hand Technical Services LLC', 'Dubai', 'United Arab Emirates'],
    meta: [{ value: '#{id}' }, { label: 'prDate', value: '25-12-2026' }],
    parties: [
      { title: 'to', lines: ['N/A', 'N/A'] },
      { title: 'shipTo', lines: ['GH Warehouse', 'N/A'], strong: 0 },
    ],
    subject: [{ title: 'subject', lines: ['{name}', 'Buhaleeba Warehouse 8 - Project', 'N/A'] }],
    columns: [
      { key: 'no', label: 'sNo', width: 56 },
      { key: 'item', label: 'itemAndDescription' },
      { key: 'qty', label: 'qty', width: 70, end: true },
      { key: 'uom', label: 'uom', width: 120, end: true },
    ],
    rows: [
      { no: '1', item: 'Paint Fenomastic W/B White Matt 9918 Jotun', note: 'N/A', qty: '1', uom: 'Drum' },
      { no: '2', item: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National', note: 'N/A', qty: '1', uom: 'Drum' },
      { no: '3', item: 'Paint Epoxy Grey 18Ltrs RAL 7035', note: 'N/A', qty: '3', uom: 'Drum' },
      { no: '4', item: 'Guard Epoxy Primer Clear National', note: 'A+B', qty: '1', uom: 'Imperial gallon' },
      { no: '5', item: 'Thinner 18Ltr National', note: 'N/A', qty: '1', uom: 'Drum' },
    ],
    createdBy: 'Mohammed Ashkar',
    modifiedTime: '25-12-2026 15:34',
  },
  history: [
    {
      by: 'Mohammed Ashkar',
      text: '*Mohammed Ashkar* updated Purchase Order as *{name}*, Is PO Created as *True*',
      time: '25-12-2026 15:29',
    },
    { by: 'Mohammed Ashkar', text: '*Mohammed Ashkar* approved the Purchase Request', time: '25-12-2026 15:27' },
    {
      by: 'Mohammed Ashkar',
      text: '*Mohammed Ashkar* initiated Approval process *(Procurement Manager Approval)*',
      time: '25-12-2026 15:27',
    },
    { by: 'Mohammed Ashkar', text: '*Mohammed Ashkar* added the record', time: '25-12-2026 15:27' },
  ],
  info: PR_INFO,
  popup: PR_POPUP,
  related: PR_RELATED,
  records: PURCHASE_REQUEST_LIST.rows,
};
