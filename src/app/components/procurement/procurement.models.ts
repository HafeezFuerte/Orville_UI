/** Presentation-only models for the Procurement pages (sample data, no API). */
export type BadgeTone = 'neutral' | 'info' | 'warning' | 'success';

/** `label` values are suffixes of `web.procurement.*` translation keys. */
export interface ListColumn {
  key: string;
  label: string;
  /** Figma column width in px. */
  width: number;
  /** Column shares the free width of the table. */
  grow?: boolean;
  kind?: 'link' | 'strong' | 'badge' | 'chip';
  /** Keep to one line with an ellipsis (default is two lines). */
  nowrap?: boolean;
  /** Stays in place while the other columns scroll. */
  pinned?: boolean;
}

export type ListRow = Record<string, string>;

export interface ListConfig {
  title: string;
  subtitle: string;
  search: string;
  viewAll: string;
  createLabel?: string;
  createPath?: string;
  /** Route prefix of the record page; rows are plain when omitted. */
  detailPath?: string;
  /** Column behind the "All …" view select. */
  viewKey?: string;
  /** Columns offered in the Filter panel. */
  filters: string[];
  columns: ListColumn[];
  rows: ListRow[];
  /** Record count shown in the Figma footer. */
  total: number;
}

export const BADGE_TONES: Record<string, BadgeTone> = {
  'Draft': 'neutral',
  'PO Issued': 'info',
  'PR Created': 'info',
  'Yet To Receive': 'warning',
  'Awaiting Vendor Quote': 'info',
};

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'amount' | 'textarea' | 'date' | 'select' | 'lookup' | 'multi';
  /** Defaults to the Figma placeholder of the field type. */
  placeholder?: string;
  required?: boolean;
  /** Spans both columns. */
  full?: boolean;
  disabled?: boolean;
  options?: string[];
  value?: string;
}

export interface FormSection {
  title: string;
  kind: 'fields' | 'photo' | 'lineItems';
  fields?: FormField[];
  /** Line items with price, tax and totals (otherwise name and quantity only). */
  priced?: boolean;
  /** Left out of the Sections menu. */
  hideInNav?: boolean;
}

export interface FormConfig {
  title: string;
  /** Module name in the breadcrumb. */
  module: string;
  formType: string;
  listPath: string;
  sections: FormSection[];
}

export interface DetailField {
  label: string;
  /** Empty shows a dash. */
  value: string;
  kind?: 'link' | 'person';
}

export interface DetailSection {
  title: string;
  fields: DetailField[];
  /** Shaded block above the fields (popup only). */
  description?: string;
  /** Shows "View more details", which opens the popup. */
  more?: boolean;
}

export interface DetailPopup {
  title: string;
  sections: DetailSection[];
}

export interface RelatedList {
  title: string;
  columns: ListColumn[];
  rows: ListRow[];
  /** Message when there are no rows. */
  empty?: string;
  hideCount?: boolean;
}

export interface HistoryEvent {
  by: string;
  /** Parts between asterisks are bold. */
  text: string;
  time: string;
}

export interface DocumentBlock {
  title: string;
  lines: string[];
  /** Index of a line shown in bold. */
  strong?: number;
}

export interface DocumentColumn {
  key: string;
  label: string;
  width?: number;
  end?: boolean;
}

export interface DetailDocument {
  heading: string;
  title: string;
  /** First line is the company name. */
  company: string[];
  /** Lines below the document title; `label` is optional. */
  meta: { label?: string; value: string }[];
  layout: 'request' | 'order' | 'quotation';
  parties: DocumentBlock[];
  details?: { label: string; value: string }[];
  subject: DocumentBlock[];
  columns: DocumentColumn[];
  rows: Record<string, string>[];
  totals?: { label: string; value: string; strong?: boolean }[];
  note?: string;
  createdBy: string;
  modifiedTime: string;
}

export interface PriceHistory {
  item: string;
  rows: { date: string; price: string }[];
  average?: string;
}

export type DetailTab =
  | 'summary'
  | 'vendors'
  | 'previousPurchaseHistory'
  | 'metrics'
  | 'notesDocuments'
  | 'related'
  | 'history';

export interface DetailConfig {
  /** Module label, also the breadcrumb. */
  module: string;
  listPath: string;
  editLabel: string;
  infoTitle: string;
  id: string;
  name: string;
  badge?: { label: string; tone: BadgeTone };
  actions: { label: string; primary?: boolean; path?: string }[];
  tabs: DetailTab[];
  info: DetailSection[];
  popup?: DetailPopup;
  document?: DetailDocument;
  /** Field cards on the Summary tab when there is no document. */
  summary?: DetailSection[];
  vendors?: ListRow[];
  priceHistory?: PriceHistory[];
  supplier?: string;
  statusLog?: ListRow[];
  related: RelatedList[];
  history: HistoryEvent[];
  /** List rows, used to show the opened record's own name and status. */
  records: ListRow[];
}
