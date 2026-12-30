import { FormConfig, FormField, FormSection } from '../procurement.models';
import {
  COUNTRIES,
  INVENTORY_REQUESTS,
  PURCHASE_ORDERS,
  PURCHASE_REQUESTS,
  SITES,
  STOREROOMS,
  VENDORS,
  WORK_ORDERS,
  YES_NO,
} from './options';

const field = (
  key: string,
  type: FormField['type'],
  extra: Partial<FormField> = {}
): FormField => ({ key, label: key, type, ...extra });

const required = { required: true };
const full = { full: true };

const address = (title: string): FormSection => ({
  title,
  kind: 'fields',
  fields: [
    field('street', 'text', { placeholder: 'enterStreet' }),
    field('cityDistrict', 'text', { placeholder: 'enterCity' }),
    field('stateProvinceCounty', 'text', { placeholder: 'enterStateProvinceCounty' }),
    field('zipCode', 'text', { placeholder: 'enterZipCode' }),
    field('country', 'select', { ...full, placeholder: 'selectCountry', options: COUNTRIES }),
  ],
});

/** Purchase Order and Purchase Request differ only in their date row. */
const purchaseFields = (dateRow: FormField[]): FormField[] => [
  field('name', 'text', { ...required, ...full }),
  field('description', 'textarea', full),
  field('vendor', 'lookup', { ...required, options: VENDORS }),
  field('storeroom', 'lookup', { ...required, options: STOREROOMS }),
  ...dateRow,
  field('generalRemarks', 'textarea', { ...required, ...full }),
  field('cashPurchase', 'select', { ...required, options: YES_NO }),
];

/** Figma 573:14207 */
export const PURCHASE_ORDER_FORM: FormConfig = {
  title: 'newPurchaseOrder',
  module: 'purchaseOrder',
  formType: 'typePurchaseOrder',
  listPath: '/procurement/purchase-orders',
  sections: [
    {
      title: 'purchaseOrder',
      kind: 'fields',
      fields: purchaseFields([
        field('orderedDate', 'date', required),
        field('pr', 'lookup', { disabled: true }),
      ]),
    },
    { title: 'lineItems', kind: 'lineItems', priced: true },
    address('billingAddress'),
    address('shippingAddress'),
  ],
};

/** Figma 576:15216 */
export const PURCHASE_REQUEST_FORM: FormConfig = {
  title: 'newPurchaseRequest',
  module: 'purchaseRequest',
  formType: 'typePurchaseRequest',
  listPath: '/procurement/purchase-requests',
  sections: [
    {
      title: 'purchaseRequest',
      kind: 'fields',
      fields: purchaseFields([field('requestedDate', 'date', required), field('requiredDate', 'date')]),
    },
    { title: 'lineItems', kind: 'lineItems', priced: true },
    address('billingAddress'),
    address('shippingAddress'),
  ],
};

/** Figma 578:15338 */
export const RFQ_FORM: FormConfig = {
  title: 'newRfq',
  module: 'rfq',
  formType: 'typeRfq',
  listPath: '/procurement/rfqs',
  sections: [
    {
      title: 'requestForQuotation',
      kind: 'fields',
      fields: [
        field('name', 'text', { ...required, ...full }),
        field('description', 'textarea', full),
        field('requestedDate', 'date', { ...required, value: '25-12-2026' }),
        field('requestedBy', 'lookup', { ...required, ...full, value: 'Orville', options: ['Orville'] }),
        field('vendors', 'multi', { ...required, ...full, options: VENDORS }),
        field('storeroom', 'lookup', { options: STOREROOMS }),
        field('requiredDate', 'date', required),
        field('rfqType', 'select', { ...required, value: 'Open Bid', options: ['Open Bid', 'Closed Bid'] }),
        field('purchaseRequest', 'lookup', { ...full, options: PURCHASE_REQUESTS }),
      ],
    },
    address('shippingAddress'),
    { title: 'lineItems', kind: 'lineItems' },
  ],
};

/** Figma 579:16939 */
export const MANIFEST_FORM: FormConfig = {
  title: 'newManifest',
  module: 'manifest',
  formType: 'typeStandard',
  listPath: '/procurement/manifests',
  sections: [
    { title: 'photo', kind: 'photo', hideInNav: true },
    {
      title: 'irPo',
      kind: 'fields',
      fields: [
        field('irNo', 'number'),
        field('name', 'text', full),
        field('prNo', 'number'),
        field('poNo', 'number'),
        field('poDate', 'date'),
        field('supplier', 'text'),
        field('orderValue', 'amount'),
        field('lpo', 'number'),
        field('cp', 'number'),
        field('workType', 'select', { options: ['Maintenance', 'Project'] }),
        field('numberOfItems', 'number'),
        field('purchaseRequest', 'lookup', { options: PURCHASE_REQUESTS }),
        field('date', 'date', { value: '25-12-2026' }),
        field('inventoryRequest', 'lookup', { options: INVENTORY_REQUESTS }),
        field('purchaseOrder', 'lookup', { options: PURCHASE_ORDERS }),
      ],
    },
    {
      title: 'workOrder',
      kind: 'fields',
      fields: [
        field('woNo', 'number'),
        field('supervisor', 'text'),
        field('property', 'text'),
        field('unit', 'text'),
        field('site', 'lookup', { placeholder: 'selectSite', options: SITES }),
        field('workOrder', 'lookup', { ...full, options: WORK_ORDERS }),
      ],
    },
    {
      title: 'deliveryInvoice',
      kind: 'fields',
      fields: [
        field('deliveryDate', 'date', full),
        field('invoiceNo', 'text'),
        field('invoiceDate', 'date'),
        field('invoice', 'lookup', { options: [] }),
      ],
    },
    {
      title: 'manual',
      kind: 'fields',
      fields: [
        field('dept', 'select', { options: ['Maintenance', 'Projects'] }),
        field('dONumber', 'text'),
        field('status', 'select', { options: ['Pending', 'Delivered'] }),
        field('remarks', 'textarea', full),
      ],
    },
  ],
};
