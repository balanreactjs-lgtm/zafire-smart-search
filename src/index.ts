import { registerSmartSearch, TAG_NAME, ZafireSmartSearch } from './components/smart-search';

// Auto-register <zafire-smart-search> when imported
registerSmartSearch();

export { ZafireSmartSearch, registerSmartSearch, TAG_NAME };
export type {
  DataMapper,
  DropdownToggleEventDetail,
  FilterChangeEventDetail,
  ResultSelectEventDetail,
  SearchErrorEventDetail,
  SearchFilterOption,
  SearchInputEventDetail,
  SearchItem,
  SearchProvider,
  ThemeMode,
} from './types';
