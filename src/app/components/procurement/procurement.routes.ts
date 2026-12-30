import { Routes } from '@angular/router';
import { MANIFEST_FORM, PURCHASE_ORDER_FORM, PURCHASE_REQUEST_FORM, RFQ_FORM } from './data/forms';
import { MANIFEST_DETAIL } from './data/manifest.detail';
import { MANIFEST_LIST } from './data/manifests.list';
import { PURCHASE_ORDER_DETAIL } from './data/purchase-order.detail';
import { PURCHASE_ORDER_LIST } from './data/purchase-orders.list';
import { PURCHASE_REQUEST_DETAIL } from './data/purchase-request.detail';
import { PURCHASE_REQUEST_LIST } from './data/purchase-requests.list';
import { RECEIVABLE_LIST } from './data/receivables.list';
import { RFQ_DETAIL } from './data/rfq.detail';
import { RFQ_LIST } from './data/rfqs.list';
import { VENDOR_QUOTE_LIST } from './data/vendor-quotes.list';

const list = () =>
  import('./procurement-list/procurement-list.component').then((m) => m.ProcurementListComponent);
const form = () =>
  import('./procurement-form/procurement-form.component').then((m) => m.ProcurementFormComponent);
const detail = () =>
  import('./procurement-detail/procurement-detail.component').then((m) => m.ProcurementDetailComponent);

export const procurementRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'purchase-requests' },
  { path: 'purchase-requests', loadComponent: list, data: { list: PURCHASE_REQUEST_LIST } },
  { path: 'purchase-requests/create', loadComponent: form, data: { form: PURCHASE_REQUEST_FORM } },
  { path: 'purchase-requests/:id', loadComponent: detail, data: { detail: PURCHASE_REQUEST_DETAIL } },
  { path: 'rfqs', loadComponent: list, data: { list: RFQ_LIST } },
  { path: 'rfqs/create', loadComponent: form, data: { form: RFQ_FORM } },
  { path: 'rfqs/:id', loadComponent: detail, data: { detail: RFQ_DETAIL } },
  { path: 'purchase-orders', loadComponent: list, data: { list: PURCHASE_ORDER_LIST } },
  { path: 'purchase-orders/create', loadComponent: form, data: { form: PURCHASE_ORDER_FORM } },
  { path: 'purchase-orders/:id', loadComponent: detail, data: { detail: PURCHASE_ORDER_DETAIL } },
  { path: 'receivables', loadComponent: list, data: { list: RECEIVABLE_LIST } },
  { path: 'vendor-quotes', loadComponent: list, data: { list: VENDOR_QUOTE_LIST } },
  { path: 'manifests', loadComponent: list, data: { list: MANIFEST_LIST } },
  { path: 'manifests/create', loadComponent: form, data: { form: MANIFEST_FORM } },
  { path: 'manifests/:id', loadComponent: detail, data: { detail: MANIFEST_DETAIL } },
];
