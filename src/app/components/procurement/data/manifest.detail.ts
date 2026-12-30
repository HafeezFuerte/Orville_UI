import { DetailConfig, DetailPopup, DetailSection, RelatedList } from '../procurement.models';
import { MANIFEST_LIST } from './manifests.list';

/** Sample details copied from Figma 587:17639, 587:18214, 587:18789, 587:19375, 587:20183. {id} and {name} are filled from the opened record. */
const MANIFEST_INFO: DetailSection[] = [
  {
    title: 'generalInformation',
    fields: [
      { label: 'id', value: '{id}' },
      { label: 'name', value: '{name}' },
      { label: 'site', value: '' },
      { label: 'createdBy', value: 'Ali Raza' },
      { label: 'createdTime', value: '25-12-2026 17:48' },
      { label: 'modifiedBy', value: 'Ali Raza' },
      { label: 'modifiedTime', value: '25-12-2026 17:48' },
    ],
    more: true,
  },
];

const MANIFEST_POPUP: DetailPopup = {
  title: 'manifestSummary',
  sections: [
    {
      title: 'generalInformation',
      fields: [
        { label: 'site', value: '' },
        { label: 'name', value: '{name}' },
        { label: 'createdBy', value: 'Ali Raza', kind: 'person' },
        { label: 'createdTime', value: '25-12-2026 17:48' },
        { label: 'modifiedBy', value: 'Ali Raza', kind: 'person' },
        { label: 'modifiedTime', value: '25-12-2026 17:48' },
      ],
    },
    {
      title: 'irPo',
      fields: [
        { label: 'irNo', value: '28049' },
        { label: 'lpo', value: '2' },
        { label: 'cp', value: '' },
        { label: 'inventoryRequest', value: 'Inventory Request from Work Order #24856238', kind: 'link' },
        { label: 'workType', value: 'Materials' },
        { label: 'supplier', value: 'Didar Alam Building And Construction Materials Trading LLC' },
        { label: 'purchaseRequest', value: '' },
        { label: 'purchaseOrder', value: 'Inventory Request from Work Order #24856238', kind: 'link' },
        { label: 'prNo', value: '' },
        { label: 'poDate', value: '23-12-2026' },
        { label: 'poNo', value: '5159' },
        { label: 'orderValue', value: 'AED 109.20' },
        { label: 'numberOfItems', value: '9' },
        { label: 'date', value: '25-12-2026' },
      ],
    },
    {
      title: 'workOrder',
      fields: [
        { label: 'property', value: 'Alfalasi Port Saeed' },
        { label: 'workOrder', value: 'Port Saeed renovation flat 201', kind: 'link' },
        { label: 'supervisor', value: 'Muhammed Azamuddin Qureshi' },
        { label: 'woNo', value: '121579' },
        { label: 'unit', value: 'APS33-02-201' },
      ],
    },
  ],
};

const MANIFEST_RELATED: RelatedList[] = [
  {
    title: 'relatedList',
    hideCount: true,
    empty: 'relatedListIsNotConfigured',
    columns: [],
    rows: [],
  },
];

export const MANIFEST_DETAIL: DetailConfig = {
  module: 'manifest',
  listPath: '/procurement/manifests',
  editLabel: 'editManifest',
  infoTitle: 'manifestInformation',
  id: '5628197',
  name: 'IR 28049 / PO 5159',
  actions: [{ label: 'refresh', primary: true }],
  tabs: ['summary', 'metrics', 'related', 'history'],
  /** Same IR / PO and Work Order cards as the popup. */
  summary: MANIFEST_POPUP.sections.slice(1),
  statusLog: [
    { state: 'Open', startTime: '25-12-2026 17:48', endTime: 'N/A', performedBy: 'N/A', duration: 'N/A' },
  ],
  history: [{ by: 'Ali Raza', text: '*Ali Raza* added the record', time: '25-12-2026 17:48' }],
  info: MANIFEST_INFO,
  popup: MANIFEST_POPUP,
  related: MANIFEST_RELATED,
  records: MANIFEST_LIST.rows,
};
