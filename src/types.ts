/**
 * Normalized search result item rendered by <zafire-smart-search>.
 * Banking platforms can pass items in this shape directly OR supply
 * a custom `dataMapper` function to adapt any raw backend entity.
 */
export interface SearchItem<TRaw = unknown> {
  /** Unique identifier for the entity */
  id: string;
  /** Entity category used for filtering and grouping (e.g., 'account', 'transaction', 'customer') */
  category: string;
  /** Primary display label (e.g., Account Name, Merchant Name, Customer Full Name) */
  title: string;
  /** Secondary context line (e.g., masked account number, date, CIF ID) */
  subtitle?: string;
  /** Right-aligned metadata value (e.g., '$14,250.00', '-$82.40', 'Premier Tier') */
  meta?: string;
  /** Optional status or type badge (e.g., 'Active', 'Pending', 'VIP') */
  badge?: string;
  /** Semantic tone for badge styling */
  badgeTone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  /** Extra searchable keywords not shown directly in title/subtitle */
  keywords?: string[];
  /** Original unmapped payload preserved for parent application handlers */
  raw?: TRaw;
}

export interface SearchFilterOption {
  /** Value matched against SearchItem.category ('all' matches every category) */
  id: string;
  /** Human-readable chip label */
  label: string;
}

/**
 * Optional adapter that converts arbitrary domain records into a SearchItem.
 */
export type DataMapper<TRaw = unknown> = (rawItem: TRaw) => SearchItem<TRaw>;

/**
 * Optional async search provider for server-side or federated banking search.
 */
export type SearchProvider<TRaw = unknown> = (
  query: string,
  activeFilter: string,
  signal: AbortSignal
) => Promise<Array<SearchItem<TRaw> | TRaw>>;

export type ThemeMode = 'light' | 'dark' | 'auto';

export interface SearchInputEventDetail {
  query: string;
  activeFilter: string;
}

export interface ResultSelectEventDetail<TRaw = unknown> {
  item: SearchItem<TRaw>;
  query: string;
}

export interface FilterChangeEventDetail {
  filter: string;
  query: string;
}

export interface DropdownToggleEventDetail {
  open: boolean;
}

export interface SearchErrorEventDetail {
  error: Error;
  query: string;
}
