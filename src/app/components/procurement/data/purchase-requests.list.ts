import { ListConfig } from '../procurement.models';

/** Sample rows copied from Figma 576:14408. */
export const PURCHASE_REQUEST_LIST: ListConfig = {
  title: 'purchaseRequest',
  subtitle: 'purchaseRequestSub',
  search: 'searchPurchaseRequests',
  viewAll: 'allPurchaseRequests',
  createLabel: 'newPurchaseRequest',
  createPath: '/procurement/purchase-requests/create',
  detailPath: '/procurement/purchase-requests',
  viewKey: 'status',
  filters: ['createdBy', 'vendor'],
  total: 4331,
  columns: [
    { key: 'id', label: 'id', width: 46, kind: 'link', nowrap: true },
    { key: 'name', label: 'name', width: 158, kind: 'link', grow: true },
    { key: 'requestedDate', label: 'requestedDate', width: 97 },
    { key: 'requiredDate', label: 'requiredDate', width: 90 },
    { key: 'status', label: 'status', width: 92, kind: 'badge' },
    { key: 'createdBy', label: 'createdBy', width: 114 },
    { key: 'totalCost', label: 'totalCost', width: 92, kind: 'strong', nowrap: true },
    { key: 'vendor', label: 'vendor', width: 113, kind: 'link' },
    { key: 'building', label: 'building', width: 54 },
    { key: 'workOrder', label: 'workOrder', width: 102, kind: 'link' },
  ],
  rows: [
    { id: '#4488', name: 'Widad building CA CCTV cameras not working', requestedDate: '24-12-2026', requiredDate: '25-12-2026', status: 'PR Created', createdBy: 'Muhammed Azamuddin Qureshi', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'N/A' },
    { id: '#4487', name: 'Inventory Request from Work Order #24777517', requestedDate: '24-12-2026', requiredDate: '24-12-2026', status: 'PR Created', createdBy: 'Mohammed Ashkar', totalCost: 'AED 1,568.70', vendor: 'Noor Al Madeena Air Condition & Refrigeration Spare Parts', building: 'N/A', workOrder: 'Buhaleeba Warehouse 8 - Project' },
    { id: '#4486', name: 'Buhaleeba warehouse/Factory waste removal', requestedDate: '24-12-2026', requiredDate: '22-12-2026', status: 'PR Created', createdBy: 'Orville Real Estate Maintenance', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'Buhaleeba warehouse/Factory waste removal' },
    { id: '#4485', name: 'Buhaleeba warehouse/Factory waste removal', requestedDate: '24-12-2026', requiredDate: '17-12-2026', status: 'PR Created', createdBy: 'Orville Real Estate Maintenance', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'Buhaleeba warehouse/Factory waste removal' },
    { id: '#4484', name: 'Buhaleeba warehouse/Factory waste removal', requestedDate: '24-12-2026', requiredDate: '08-12-2026', status: 'PR Created', createdBy: 'Orville Real Estate Maintenance', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'Buhaleeba warehouse/Factory waste removal' },
    { id: '#4483', name: 'Rolla debris removal - ref to 12/12/2026 trip', requestedDate: '24-12-2026', requiredDate: '12-12-2026', status: 'PR Created', createdBy: 'Orville Real Estate Maintenance', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'Rolla debris removal - ref to 12/12/2026 trip' },
    { id: '#4482', name: 'Inventory Request from Work Order #24777517', requestedDate: '24-12-2026', requiredDate: '24-12-2026', status: 'PR Created', createdBy: 'Mohammed Ashkar', totalCost: 'AED 353.59', vendor: 'Mohammad Burhanuddin Building Materials Trading LLC', building: 'N/A', workOrder: 'Buhaleeba Warehouse 8 - Project' },
    { id: '#4481', name: 'Hamriya Debris removal - ref date 11/12/2026', requestedDate: '24-12-2026', requiredDate: '11-12-2026', status: 'PR Created', createdBy: 'Orville Real Estate Maintenance', totalCost: 'AED 0.00', vendor: 'N/A', building: 'N/A', workOrder: 'Hamriya Debris removal - ref date 11/12/2026' },
    { id: '#4480', name: 'OVAL TOWER - PROJECT - PARTITION MATERIAL', requestedDate: '24-12-2026', requiredDate: '24-12-2026', status: 'PR Created', createdBy: 'James', totalCost: 'AED 16,082.85', vendor: 'N/A', building: 'N/A', workOrder: 'N/A' },
    { id: '#4479', name: 'Inventory Request from Work Order #24979197', requestedDate: '24-12-2026', requiredDate: '24-12-2026', status: 'PR Created', createdBy: 'Ali Raza', totalCost: 'AED 189.00', vendor: 'Mohammad Burhanuddin Building Materials Trading LLC', building: 'N/A', workOrder: 'Al Falasi Muhaisnah CA 1st floor' },
  ],
};
