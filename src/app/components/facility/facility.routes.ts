import { Routes } from '@angular/router';

export const facilityRoutingModule: Routes = [
  {
    path: 'requests',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./requests/requests-list/requests.component').then((m) => m.FacilityRequestsComponent),
      }
    ]
  },
  {
    path: 'tickets',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./tickets/tickets-list/tickets.component').then((m) => m.FacilityTicketsComponent),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./tickets/create-ticket/create-ticket.component').then((m) => m.CreateTicketComponent),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
          import('./tickets/create-ticket/create-ticket.component').then((m) => m.CreateTicketComponent),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./tickets/ticket-detail/ticket-detail.component').then((m) => m.TicketDetailComponent),
      }
    ]
  },
  {
    path: 'work-orders',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./work-orders/work-order-list/work-order-list.component').then((m) => m.WorkOrderListComponent),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./work-orders/create-work-order/create-work-order.component').then((m) => m.CreateWorkOrderComponent),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
          import('./work-orders/create-work-order/create-work-order.component').then((m) => m.CreateWorkOrderComponent),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./work-orders/work-order-detail/work-order-detail.component').then((m) => m.WorkOrderDetailComponent),
      }
    ]
  },
  {
    path: 'quotations',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./quotations/quotations-list/quotations-list.component').then((m) => m.QuotationsListComponent),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./quotations/create-quotation/create-quotation.component').then((m) => m.CreateQuotationComponent),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
          import('./quotations/create-quotation/create-quotation.component').then((m) => m.CreateQuotationComponent),
      },
      {
        path: 'request',
        loadComponent: () =>
          import('./quotations/request-quotation/request-quotation.component').then((m) => m.RequestQuotationComponent),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./quotations/quotation-detail/quotation-detail.component').then((m) => m.QuotationDetailComponent),
      }
    ]
  },
  {
    path: 'preventive-maintenance',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./preventive-maintenance/preventive-maintenance-list/preventive-maintenance-list.component').then(
            (m) => m.PreventiveMaintenanceListComponent
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./preventive-maintenance/create-preventive-maintenance/create-preventive-maintenance.component').then(
            (m) => m.CreatePreventiveMaintenanceComponent
          ),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./preventive-maintenance/preventive-maintenance-detail/preventive-maintenance-detail.component').then((m) => m.PreventiveMaintenanceDetailComponent),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
          import('./preventive-maintenance/create-preventive-maintenance/create-preventive-maintenance.component').then(
            (m) => m.CreatePreventiveMaintenanceComponent
          ),
      },
    ]
  },
  {
    path: 'inventory',
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'items',
      },
      {
        path: 'items',
        loadComponent: () =>
          import('./inventory/inventory-list/inventory-list.component').then((m) => m.InventoryListComponent),
      },
      {
        path: 'items/create',
        loadComponent: () =>
          import('./inventory/create-inventory/create-inventory.component').then((m) => m.CreateInventoryComponent),
      },
      {
        path: 'items/:code',
        loadComponent: () =>
          import('./inventory/inventory-detail/inventory-detail.component').then((m) => m.InventoryDetailComponent),
      },
      {
        path: 'items/edit/:code',
        loadComponent: () =>
          import('./inventory/create-inventory/create-inventory.component').then((m) => m.CreateInventoryComponent),
      }, 
      {
        path: 'requests/create',
        loadComponent: () =>
        import('./inventory/create-inventory-request/create-inventory-request.component').then(
          (m) => m.CreateInventoryRequestComponent
        ),
      },
      {
        path: 'requests/edit/:code',
        loadComponent: () =>
          import('./inventory/create-inventory-request/create-inventory-request.component').then(
            (m) => m.CreateInventoryRequestComponent
          ),
      }, 
      {
        path: 'requests/create/:wo',
        loadComponent: () =>
          import('./inventory/create-inventory-request/create-inventory-request.component').then(
            (m) => m.CreateInventoryRequestComponent
          ),
      },
      {
        path: 'requests/:code',
        loadComponent: () =>
          import('./inventory/inventory-request-detail/inventory-request-detail.component').then(
            (m) => m.InventoryRequestDetailComponent
          ),
      },
      {
        path: 'requests',
        loadComponent: () =>
          import('./inventory/inventory-requests-list/inventory-requests-list.component').then(
            (m) => m.InventoryRequestsListComponent
          ),
      },
      {
        path: 'storerooms/create',
        loadComponent: () =>
          import('./inventory/create-storeroom/create-storeroom.component').then((m) => m.CreateStoreroomComponent),
      },
      {
        path: 'storerooms/:id',
        loadComponent: () =>
          import('./inventory/storeroom-detail/storeroom-detail.component').then((m) => m.StoreroomDetailComponent),
      },
      {
        path: 'storerooms',
        loadComponent: () =>
          import('./inventory/storeroom-list/storeroom-list.component').then((m) => m.StoreroomListComponent),
      },
      {
        path: 'item-types/create',
        loadComponent: () =>
          import('./inventory/create-item-type/create-item-type.component').then((m) => m.CreateItemTypeComponent),
      },
      {
        path: 'item-types/:id',
        loadComponent: () =>
          import('./inventory/item-type-detail/item-type-detail.component').then((m) => m.ItemTypeDetailComponent),
      },
      {
        path: 'item-types',
        loadComponent: () =>
          import('./inventory/item-type-list/item-type-list.component').then((m) => m.ItemTypeListComponent),
      },
      {
        path: 'tool-types/create',
        loadComponent: () =>
          import('./inventory/create-tool-type/create-tool-type.component').then((m) => m.CreateToolTypeComponent),
      },
      {
        path: 'tool-types/:id',
        loadComponent: () =>
          import('./inventory/tool-type-detail/tool-type-detail.component').then((m) => m.ToolTypeDetailComponent),
      },
      {
        path: 'tool-types',
        loadComponent: () =>
          import('./inventory/tool-type-list/tool-type-list.component').then((m) => m.ToolTypeListComponent),
      },
      {
        path: 'tools/create',
        loadComponent: () =>
          import('./inventory/create-tool/create-tool.component').then((m) => m.CreateToolComponent),
      },
      {
        path: 'tools/:id',
        loadComponent: () =>
          import('./inventory/tool-detail/tool-detail.component').then((m) => m.ToolDetailComponent),
      },
      {
        path: 'tools',
        loadComponent: () =>
          import('./inventory/tool-list/tool-list.component').then((m) => m.ToolListComponent),
      },
      {
        path: 'services/create',
        loadComponent: () =>
          import('./inventory/create-service/create-service.component').then((m) => m.CreateServiceComponent),
      },
      {
        path: 'services/:id',
        loadComponent: () =>
          import('./inventory/service-detail/service-detail.component').then((m) => m.ServiceDetailComponent),
      },
      {
        path: 'services',
        loadComponent: () =>
          import('./inventory/service-list/service-list.component').then((m) => m.ServiceListComponent),
      },
      {
        path: 'item-transactions',
        loadComponent: () =>
          import('./inventory/item-transaction-list/item-transaction-list.component').then(
            (m) => m.ItemTransactionListComponent
          ),
      },
      {
        path: 'tool-transactions',
        loadComponent: () =>
          import('./inventory/tool-transaction-list/tool-transaction-list.component').then(
            (m) => m.ToolTransactionListComponent
          ),
      },
      {
        path: 'stock-transfer/edit/:code',
        loadComponent: () =>
          import('./inventory/create-stock-transfer/create-stock-transfer.component').then(
            (m) => m.CreateStockTransferComponent
          ),
      },
      {
        path: 'stock-transfer/create',
        loadComponent: () =>
          import('./inventory/create-stock-transfer/create-stock-transfer.component').then(
            (m) => m.CreateStockTransferComponent
          ),
      },
      {
        path: 'stock-transfer',
        loadComponent: () =>
          import('./inventory/stock-transfer-list/stock-transfer-list.component').then(
            (m) => m.StockTransferListComponent
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./inventory/inventory-detail/inventory-detail.component').then((m) => m.InventoryDetailComponent),
      },
    ]
  },
  {
    path: 'purchase-order',
    pathMatch: 'full',
    redirectTo: 'purchase-orders',
  },
  {
    path: 'purchase-order/:code',
    redirectTo: 'purchase-orders/:code',
  },
  {
    path: 'purchase-orders',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./purchase-orders/purchase-order-list/purchase-order-list.component').then(
            (m) => m.PurchaseOrderListComponent
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./purchase-orders/create-purchase-order/create-purchase-order.component').then(
            (m) => m.CreatePurchaseOrderComponent
          ),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
        import('./purchase-orders/create-purchase-order/create-purchase-order.component').then(
          (m) => m.CreatePurchaseOrderComponent
        ),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./purchase-orders/purchase-order-detail/purchase-order-detail.component').then(
            (m) => m.PurchaseOrderDetailComponent
          ),
      },
    ]
  },
  {
    path: 'assets',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./asset-management/asset-list/asset-list.component').then((m) => m.AssetListComponent),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./asset-management/create-asset/create-asset.component').then((m) => m.CreateAssetComponent),
      },
      {
        path: 'edit/:code',
        loadComponent: () =>
          import('./asset-management/create-asset/create-asset.component').then((m) => m.CreateAssetComponent),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./asset-management/asset-detail/asset-detail.component').then((m) => m.AssetDetailComponent),
      }
    ]
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'requests'
  }
];
