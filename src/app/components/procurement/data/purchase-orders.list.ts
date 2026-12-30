import { ListConfig } from '../procurement.models';

/** Sample rows copied from Figma 571:14051. */
export const PURCHASE_ORDER_LIST: ListConfig = {
  title: 'purchaseOrder',
  subtitle: 'purchaseOrderSub',
  search: 'searchPurchaseOrders',
  viewAll: 'allPurchaseOrders',
  createLabel: 'newPurchaseOrder',
  createPath: '/procurement/purchase-orders/create',
  detailPath: '/procurement/purchase-orders',
  viewKey: 'status',
  filters: ['vendor', 'storeroom', 'invoiceStatus'],
  total: 5011,
  columns: [
    { key: 'id', label: 'id', width: 46, kind: 'link', nowrap: true },
    { key: 'name', label: 'name', width: 188, kind: 'link', grow: true },
    { key: 'vendor', label: 'vendor', width: 188, kind: 'link', grow: true },
    { key: 'storeroom', label: 'storeroom', width: 98, kind: 'link', nowrap: true },
    { key: 'orderedDate', label: 'orderedDate', width: 86 },
    { key: 'requiredDate', label: 'requiredDate', width: 90 },
    { key: 'status', label: 'status', width: 84, kind: 'badge' },
    { key: 'totalCost', label: 'totalCost', width: 96, kind: 'strong', nowrap: true },
    { key: 'invoiceStatus', label: 'invoiceStatus', width: 92 },
  ],
  rows: [
    { id: '#5211', name: 'Inventory Request from Work Order #24777517', vendor: 'Al Jusoor Bldg. Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 2,271.15', invoiceStatus: 'Yet to Invoice' },
    { id: '#5210', name: 'Inventory Request from Work Order #24777517', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 204.75', invoiceStatus: 'Yet to Invoice' },
    { id: '#5209', name: 'Inventory Request from Work Order #24285914', vendor: 'Al Nasr Cement Products LLC', storeroom: 'GH Warehouse', orderedDate: '24-12-2026', requiredDate: 'N/A', status: 'PO Issued', totalCost: 'AED 1,019.00', invoiceStatus: 'Yet to Invoice' },
    { id: '#5208', name: 'Inventory Request from Work Order #24885994', vendor: 'Qcon General Trading LLC', storeroom: 'GH Warehouse', orderedDate: '24-12-2026', requiredDate: 'N/A', status: 'PO Issued', totalCost: 'AED 892.50', invoiceStatus: 'Yet to Invoice' },
    { id: '#5207', name: 'Inventory Request from Work Order #24885994', vendor: 'Sabir Khan Land Transport LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'PO Issued', totalCost: 'AED 560.00', invoiceStatus: 'Yet to Invoice' },
    { id: '#5206', name: 'Inventory Request from Work Order #23971384', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 238.88', invoiceStatus: 'Yet to Invoice' },
    { id: '#5205', name: 'OVAL TOWER - PROJECT - PARTITION MATERIAL', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 110.25', invoiceStatus: 'Yet to Invoice' },
    { id: '#5204', name: 'Inventory Request from Work Order #24885889', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 21.00', invoiceStatus: 'Yet to Invoice' },
    { id: '#5203', name: 'OVAL TOWER - PROJECT - PARTITION MATERIAL', vendor: 'ALRAHMANIA BUILDING & CONSTRUCTION MATERIALS TRADING', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 2,598.75', invoiceStatus: 'Yet to Invoice' },
    { id: '#5202', name: 'Inventory Request from Work Order #23043617', vendor: 'Didar Alam Building And Construction Materials Trading LLC', storeroom: 'GH Warehouse', orderedDate: '25-12-2026', requiredDate: 'N/A', status: 'Draft', totalCost: 'AED 34.65', invoiceStatus: 'Yet to Invoice' },
  ],
};
