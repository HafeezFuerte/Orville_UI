/** Sample choices for the form pickers (values taken from the Figma sample rows). */
import { MANIFEST_LIST } from './manifests.list';
import { PURCHASE_ORDER_LIST } from './purchase-orders.list';
import { PURCHASE_REQUEST_LIST } from './purchase-requests.list';
import { ListRow } from '../procurement.models';

const unique = (rows: ListRow[], key: string) => [...new Set(rows.map((r) => r[key]))].filter((v) => v !== 'N/A');
const named = (rows: ListRow[]) => rows.map((r) => `${r['id']} ${r['name']}`);

export const VENDORS = unique(PURCHASE_ORDER_LIST.rows, 'vendor');
export const STOREROOMS = unique(PURCHASE_ORDER_LIST.rows, 'storeroom');
export const PURCHASE_REQUESTS = named(PURCHASE_REQUEST_LIST.rows);
export const PURCHASE_ORDERS = named(PURCHASE_ORDER_LIST.rows);
export const WORK_ORDERS = unique(MANIFEST_LIST.rows, 'woNo').map((n) => `#${n}`);
export const INVENTORY_REQUESTS = unique(MANIFEST_LIST.rows, 'irNo').map((n) => `#${n}`);
export const SITES = unique(MANIFEST_LIST.rows, 'property');
export const COUNTRIES = ['United Arab Emirates', 'Bahrain', 'Kuwait', 'Oman', 'Qatar', 'Saudi Arabia'];
export const YES_NO = ['Yes', 'No'];

export const SAMPLE_ITEMS = [
  { name: 'Paint Fenomastic W/B White Matt 9918 Jotun', unit: 'Drum' },
  { name: 'Paint Synthetic Enamel Gloss Oil Base Ral 7035 National', unit: 'Drum' },
  { name: 'Paint Epoxy Grey 18Ltrs RAL 7035', unit: 'Drum' },
  { name: 'Guard Epoxy Primer Clear National', unit: 'Gal' },
  { name: 'Thinner 18Ltr National', unit: 'Drum' },
];
