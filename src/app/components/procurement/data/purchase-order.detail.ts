import { DetailConfig, DetailPopup, DetailSection, RelatedList } from '../procurement.models';
import { PURCHASE_ORDER_LIST } from './purchase-orders.list';

/** Sample details copied from Figma 586:16886, 586:17515, 586:18052, 586:18589, 586:19276, 586:20369. {id} and {name} are filled from the opened record. */
const PO_INFO: DetailSection[] = [
  {
    title: 'generalInformation',
    fields: [
      { label: 'id', value: '{id}' },
      { label: 'description', value: 'Buhaleeba Warehouse 8 - Project' },
      { label: 'requestedBy', value: 'Mohammed Ashkar' },
      { label: 'storeroom', value: 'GH Warehouse', kind: 'link' },
      { label: 'vendor', value: 'Al Jusoor Bldg. Materials Trading LLC', kind: 'link' },
      { label: 'orderedTime', value: '25-12-2026' },
      { label: 'expectedDeliveryDate', value: '' },
      { label: 'site', value: 'Al Kabaisi', kind: 'link' },
      { label: 'workOrder', value: 'Buhaleeba Warehouse 8 - Project', kind: 'link' },
      { label: 'quotation', value: '' },
    ],
    more: true,
  },
  {
    title: 'systemInformation',
    fields: [
      { label: 'createdBy', value: 'Mohammed Ashkar' },
      { label: 'createdTime', value: '25-12-2026 15:34' },
      { label: 'modifiedBy', value: 'Mohammed Ashkar' },
      { label: 'modifiedTime', value: '25-12-2026 15:34' },
    ],
  },
];

const PO_POPUP: DetailPopup = {
  title: 'purchaseOrderDetails',
  sections: [
    {
      title: 'generalInformation',
      description: 'Buhaleeba Warehouse 8 - Project',
      fields: [
        { label: 'requestedBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'storeroom', value: 'GH Warehouse', kind: 'link' },
        { label: 'vendor', value: 'Al Jusoor Bldg. Materials Trading LLC', kind: 'link' },
        { label: 'orderedTime', value: '25-12-2026' },
        { label: 'expectedDeliveryDate', value: '' },
        { label: 'site', value: 'Al Kabaisi', kind: 'link' },
        { label: 'workOrder', value: 'Buhaleeba Warehouse 8 - Project', kind: 'link' },
        { label: 'quotation', value: '' },
        { label: 'purchaseRequest', value: '{name}', kind: 'link' },
        { label: 'invoiceStatus', value: 'Yet to Invoice' },
        { label: 'receivableStatus', value: 'Yet To Receive' },
        { label: 'procurementApprovalDue', value: '' },
        { label: 'cashPurchase', value: 'No' },
        { label: 'inventoryRequestId', value: '28369' },
      ],
    },
    {
      title: 'systemInformation',
      fields: [
        { label: 'createdBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'createdTime', value: '25-12-2026 15:34' },
        { label: 'modifiedBy', value: 'Mohammed Ashkar', kind: 'person' },
        { label: 'modifiedTime', value: '25-12-2026 15:34' },
      ],
    },
  ],
};

const PO_RELATED: RelatedList[] = [
  {
    title: 'purchaseOrderLineItems',
    columns: [
      { key: 'id', label: 'id', width: 60, kind: 'strong' },
      { key: 'cost', label: 'cost', width: 95, kind: 'strong' },
      { key: 'description', label: 'description', width: 85 },
      { key: 'enteredQuantity', label: 'enteredQuantity', width: 115 },
      { key: 'inventoryType', label: 'inventoryType', width: 100 },
      { key: 'item', label: 'item', width: 250, kind: 'link' },
      { key: 'modifiedBy', label: 'modifiedBy', width: 125 },
      { key: 'modifiedTime', label: 'modifiedTime', width: 120 },
      { key: 'purchaseOrder', label: 'purchaseOrder', width: 230, kind: 'link' },
      { key: 'quantity', label: 'quantity', width: 65 },
    ],
    rows: [
      { id: '#33364', cost: 'AED 325.00', description: 'A+B', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Guard Epoxy Primer Clear National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:34', purchaseOrder: '{name}', quantity: '1.00' },
      { id: '#33363', cost: 'AED 1,275.00', description: 'N/A', enteredQuantity: '3.00', inventoryType: 'Item', item: 'Top Coat Flooring RAL 7035 18Ltr National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:34', purchaseOrder: '{name}', quantity: '54.00' },
      { id: '#33362', cost: 'AED 236.00', description: 'N/A', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:34', purchaseOrder: '{name}', quantity: '1.00' },
      { id: '#33361', cost: 'AED 327.00', description: 'N/A', enteredQuantity: '1.00', inventoryType: 'Item', item: 'Paint Fenomastic W/B White Matt 9918 Jotun', modifiedBy: 'Mohammed Ashkar', modifiedTime: '25-12-2026 15:34', purchaseOrder: '{name}', quantity: '18.00' },
    ],
  },
  {
    title: 'invoice',
    empty: 'noInvoiceAssociated',
    columns: [],
    rows: [],
  },
];

export const PURCHASE_ORDER_DETAIL: DetailConfig = {
  module: 'purchaseOrder',
  listPath: '/procurement/purchase-orders',
  editLabel: 'editPurchaseOrder',
  infoTitle: 'purchaseOrderInformation',
  id: '5211',
  name: 'Inventory Request from Work Order #24777517',
  badge: { label: 'Draft', tone: 'info' },
  actions: [{ label: 'submit', primary: true }],
  tabs: ['summary', 'previousPurchaseHistory', 'notesDocuments', 'related', 'history'],
  document: {
    heading: 'summary',
    title: 'purchaseOrder',
    layout: 'order',
    company: ['Good Hand Technical Services LLC', 'Dubai', 'United Arab Emirates'],
    meta: [
      { value: '#{id}' },
      { label: 'poDate', value: '25-12-2026' },
      { label: 'inventoryRequestId', value: '28369' },
    ],
    parties: [
      { title: 'to', lines: ['Al Jusoor Bldg. Materials Trading LLC', 'N/A'], strong: 0 },
      { title: 'shipTo', lines: ['GH Warehouse', 'N/A'], strong: 0 },
    ],
    subject: [{ title: 'subject', lines: ['{name}', 'Buhaleeba Warehouse 8 - Project'] }],
    columns: [
      { key: 'no', label: 'sNo', width: 34 },
      { key: 'item', label: 'itemAndDescription' },
      { key: 'price', label: 'unitPriceAed', width: 104, end: true },
      { key: 'qty', label: 'qty', width: 28, end: true },
      { key: 'tax', label: 'taxAed', width: 62, end: true },
      { key: 'uom', label: 'uom', width: 60, end: true },
      { key: 'amount', label: 'amountAed', width: 90, end: true },
    ],
    rows: [
      { no: '1', item: 'Paint Fenomastic W/B White Matt 9918 Jotun', note: 'N/A', price: '327.00', qty: '1', tax: '16.35', uom: 'Drum', amount: '327.00' },
      { no: '2', item: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National', note: 'N/A', price: '236.00', qty: '1', tax: '11.80', uom: 'Drum', amount: '236.00' },
      { no: '3', item: 'Top Coat Flooring RAL 7035 18Ltr National', note: 'N/A', price: '425.00', qty: '3', tax: '63.75', uom: 'Drum', amount: '1,275.00' },
      { no: '4', item: 'Guard Epoxy Primer Clear National', note: 'A+B', price: '325.00', qty: '1', tax: '16.25', uom: 'Imperial gallon', amount: '325.00' },
    ],
    totals: [
      { label: 'subTotalAed', value: '2,163.00' },
      { label: 'discount', value: 'N/A' },
      { label: 'vat', value: '108.15' },
      { label: 'totalTaxAed', value: '108.15' },
      { label: 'grandTotalAed', value: '2,271.15', strong: true },
    ],
    note: 'Ashok / Buhaleeba Warehouse 8 - Project',
    createdBy: 'Mohammed Ashkar',
    modifiedTime: '25-12-2026 15:34',
  },
  supplier: 'Al Jusoor Bldg. Materials Trading LLC',
  priceHistory: [
    { item: 'Paint Fenomastic W/B White Matt 9918 Jotun', rows: [] },
    {
      item: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National',
      rows: [{ date: '16-12-2026', price: '236.00' }],
      average: 'AED 236.00',
    },
    { item: 'Top Coat Flooring RAL 7035 18Ltr National', rows: [] },
    {
      item: 'Guard Epoxy Primer Clear National',
      rows: [{ date: '16-11-2026', price: '380.00' }],
      average: 'AED 380.00',
    },
  ],
  history: [
    {
      by: 'Mohammed Ashkar',
      text: '*Mohammed Ashkar* updated Inventory Request ID as *28369*',
      time: '25-12-2026 15:34',
    },
    { by: 'Mohammed Ashkar', text: '*Mohammed Ashkar* added the record', time: '25-12-2026 15:34' },
  ],
  info: PO_INFO,
  popup: PO_POPUP,
  related: PO_RELATED,
  records: PURCHASE_ORDER_LIST.rows,
};
