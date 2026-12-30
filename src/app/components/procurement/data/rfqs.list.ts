import { ListConfig } from '../procurement.models';

/** Sample rows copied from Figma 578:14716. */
export const RFQ_LIST: ListConfig = {
  title: 'rfq',
  subtitle: 'rfqSub',
  search: 'searchRfqs',
  viewAll: 'allRfqs',
  createLabel: 'newRfq',
  createPath: '/procurement/rfqs/create',
  detailPath: '/procurement/rfqs',
  filters: ['awarded', 'poCreated', 'quoteReceived', 'rfqFinalized'],
  total: 2,
  columns: [
    { key: 'id', label: 'id', width: 60, kind: 'link', nowrap: true },
    { key: 'name', label: 'name', width: 228, kind: 'link', grow: true },
    { key: 'description', label: 'description', width: 150 },
    { key: 'awarded', label: 'awarded', width: 100, kind: 'chip' },
    { key: 'poCreated', label: 'poCreated', width: 110, kind: 'chip' },
    { key: 'quoteReceived', label: 'quoteReceived', width: 130, kind: 'chip' },
    { key: 'rfqFinalized', label: 'rfqFinalized', width: 120, kind: 'chip' },
    { key: 'localId', label: 'localId', width: 80 },
  ],
  rows: [
    { id: '#573', name: 'Request For Quotation Civil', description: 'N/A', awarded: 'No', poCreated: 'No', quoteReceived: 'No', rfqFinalized: 'No', localId: '31' },
    { id: '#559', name: 'Test Quotation', description: 'N/A', awarded: 'No', poCreated: 'No', quoteReceived: 'No', rfqFinalized: 'Yes', localId: '30' },
  ],
};
