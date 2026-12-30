import { ListConfig } from '../procurement.models';

/** Sample rows copied from Figma 579:15006. */
export const RECEIVABLE_LIST: ListConfig = {
  title: 'receivables',
  subtitle: 'receivablesSub',
  search: 'searchReceivables',
  viewAll: 'allReceivables',
  viewKey: 'status',
  filters: ['vendor', 'storeroom'],
  total: 5011,
  columns: [
    { key: 'id', label: 'id', width: 50, kind: 'link', nowrap: true },
    { key: 'purchaseOrder', label: 'purchaseOrder', width: 253, kind: 'link', grow: true },
    { key: 'vendor', label: 'vendor', width: 220, kind: 'link', nowrap: true },
    { key: 'storeroom', label: 'storeroom', width: 120, kind: 'link', nowrap: true },
    { key: 'status', label: 'status', width: 125, kind: 'badge' },
    { key: 'receivedCost', label: 'receivedCost', width: 100 },
    { key: 'createdTime', label: 'createdTime', width: 120 },
  ],
  rows: [
    { id: '#8980', purchaseOrder: 'Inventory Request from Work Order #24777517', vendor: 'Al Jusoor Bldg. Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 15:34' },
    { id: '#8979', purchaseOrder: 'Inventory Request from Work Order #24777517', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 15:29' },
    { id: '#8978', purchaseOrder: 'Inventory Request from Work Order #24285914', vendor: 'Al Nasr Cement Products LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 15:19' },
    { id: '#8977', purchaseOrder: 'Inventory Request from Work Order #24885994', vendor: 'Qcon General Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 14:26' },
    { id: '#8976', purchaseOrder: 'Inventory Request from Work Order #24885994', vendor: 'Sabir Khan Land Transport LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 14:10' },
    { id: '#8975', purchaseOrder: 'Inventory Request from Work Order #23971384', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 12:08' },
    { id: '#8974', purchaseOrder: 'OVAL TOWER - PROJECT - PARTITION MATERIAL REQUEST', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 11:30' },
    { id: '#8973', purchaseOrder: 'Inventory Request from Work Order #24885889', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 11:29' },
    { id: '#8972', purchaseOrder: 'OVAL TOWER - PROJECT - PARTITION MATERIAL REQUEST', vendor: 'ALRAHMANIA BUILDING & CONSTRUCTION MATERIALS TRADING', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 11:24' },
    { id: '#8971', purchaseOrder: 'Inventory Request from Work Order #23043617', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', status: 'Yet To Receive', receivedCost: 'N/A', createdTime: '25-12-2026 10:54' },
  ],
};
