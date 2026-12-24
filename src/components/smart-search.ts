import { smartSearchStyles } from '../styles/smart-search.styles';
import type {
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
} from '../types';
import { createHighlightedFragment } from '../utils/highlight';
import { updateDropdownPosition } from '../utils/positioning';
import { debounce, filterAndRankItems, normalizeItems } from '../utils/search-engine';

const DEFAULT_FILTERS: SearchFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'account', label: 'Accounts' },
  { id: 'transaction', label: 'Transactions' },
  { id: 'customer', label: 'Customers' },
];

/**
 * <zafire-smart-search>
 * Framework-agnostic Smart Search Web Component for banking applications.
 */
export class ZafireSmartSearch<TRaw = unknown> extends HTMLElement {
  static get observedAttributes(): string[] {
    return [
      'placeholder',
      'debounce-ms',
      'min-chars',
      'max-results',
      'highlight-matches',
      'theme',
      'disabled',
      'label',
      'show-recent',
      'no-results-text',
    ];
  }

  private readonly shadow: ShadowRoot;
  private inputWrapperEl!: HTMLDivElement;
  private inputEl!: HTMLInputElement;
  private clearBtnEl!: HTMLButtonElement;
  private spinnerEl!: HTMLSpanElement;
  private panelEl!: HTMLDivElement;
  private filtersEl!: HTMLDivElement;
  private resultsContainerEl!: HTMLDivElement;
  private statusEl!: HTMLDivElement;

  private _rawItems: Array<SearchItem<TRaw> | TRaw> = [];
  private _normalizedItems: SearchItem<TRaw>[] = [];
  private _filters: SearchFilterOption[] = [...DEFAULT_FILTERS];
  private _dataMapper?: DataMapper<TRaw>;
  private _searchProvider?: SearchProvider<TRaw>;

  private _query = '';
  private _activeFilter = 'all';
  private _results: SearchItem<TRaw>[] = [];
  private _recentItems: SearchItem<TRaw>[] = [];
  private _activeIndex = -1;
  private _isOpen = false;
  private _isLoading = false;
  private _errorMessage: string | null = null;

  private _abortController: AbortController | null = null;
  private _resizeObserver: ResizeObserver | null = null;
  private _debouncedSearch = debounce(() => this.executeSearch(), 180);
  private _uid = `zss-${Math.random().toString(36).slice(2, 9)}`;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
    this.renderSkeleton();
  }

  // ---------- Lifecycle ----------

  connectedCallback(): void {
    this.syncAttributesToDOM();
    this.attachListeners();
    this.renderFilters();
  }

  disconnectedCallback(): void {
    this.detachListeners();
    this._debouncedSearch.cancel();
    this._abortController?.abort();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (name === 'debounce-ms') {
      this._debouncedSearch.cancel();
      this._debouncedSearch = debounce(() => this.executeSearch(), this.debounceMs);
    }
    this.syncAttributesToDOM();
    if (this._isOpen && (name === 'highlight-matches' || name === 'max-results')) {
      this.renderResults();
    }
  }

  // ---------- Public Properties ----------

  get items(): Array<SearchItem<TRaw> | TRaw> {
    return this._rawItems;
  }

  set items(value: Array<SearchItem<TRaw> | TRaw>) {
    this._rawItems = Array.isArray(value) ? value : [];
    this._normalizedItems = normalizeItems(this._rawItems, this._dataMapper);
    if (this._isOpen) {
      void this.executeSearch();
    }
  }

  get dataMapper(): DataMapper<TRaw> | undefined {
    return this._dataMapper;
  }

  set dataMapper(mapper: DataMapper<TRaw> | undefined) {
    this._dataMapper = mapper;
    this._normalizedItems = normalizeItems(this._rawItems, this._dataMapper);
    if (this._isOpen) {
      void this.executeSearch();
    }
  }

  get searchProvider(): SearchProvider<TRaw> | undefined {
    return this._searchProvider;
  }

  set searchProvider(provider: SearchProvider<TRaw> | undefined) {
    this._searchProvider = provider;
  }

  get filters(): SearchFilterOption[] {
    return this._filters;
  }

  set filters(value: SearchFilterOption[]) {
    this._filters = Array.isArray(value) ? value : [];
    if (!this._filters.some((f) => f.id === this._activeFilter)) {
      this._activeFilter = this._filters[0]?.id ?? 'all';
    }
    this.renderFilters();
    if (this._isOpen) {
      void this.executeSearch();
    }
  }

  get value(): string {
    return this._query;
  }

  set value(val: string) {
    this._query = val ?? '';
    if (this.inputEl) {
      this.inputEl.value = this._query;
      this.updateClearButtonVisibility();
    }
  }

  get activeFilter(): string {
    return this._activeFilter;
  }

  set activeFilter(filterId: string) {
    this.selectFilter(filterId, false);
  }

  get placeholder(): string {
    return this.getAttribute('placeholder') ?? 'Search accounts, transactions, customers...';
  }

  set placeholder(val: string) {
    this.setAttribute('placeholder', val);
  }

  get debounceMs(): number {
    const parsed = Number(this.getAttribute('debounce-ms'));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 180;
  }

  set debounceMs(val: number) {
    this.setAttribute('debounce-ms', String(val));
  }

  get minChars(): number {
    const parsed = Number(this.getAttribute('min-chars'));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }

  set minChars(val: number) {
    this.setAttribute('min-chars', String(val));
  }

  get maxResults(): number {
    const parsed = Number(this.getAttribute('max-results'));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 8;
  }

  set maxResults(val: number) {
    this.setAttribute('max-results', String(val));
  }

  get highlightMatches(): boolean {
    return this.getAttribute('highlight-matches') !== 'false';
  }

  set highlightMatches(val: boolean) {
    this.setAttribute('highlight-matches', val ? 'true' : 'false');
  }

  get showRecent(): boolean {
    return this.getAttribute('show-recent') !== 'false';
  }

  set showRecent(val: boolean) {
    this.setAttribute('show-recent', val ? 'true' : 'false');
  }

  get theme(): ThemeMode {
    const attr = this.getAttribute('theme');
    if (attr === 'dark' || attr === 'auto') return attr;
    return 'light';
  }

  set theme(val: ThemeMode) {
    this.setAttribute('theme', val);
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }

  set disabled(val: boolean) {
    if (val) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  // ---------- Public Methods ----------

  open(): void {
    if (this.disabled || this._isOpen) return;
    this._isOpen = true;
    this.inputEl.setAttribute('aria-expanded', 'true');

    this.showOverlay();
    this.reposition();
    void this.executeSearch();
    this.emit<DropdownToggleEventDetail>('dropdown-toggle', { open: true });
  }

  close(): void {
    if (!this._isOpen) return;
    this._isOpen = false;
    this._activeIndex = -1;
    this.inputEl.setAttribute('aria-expanded', 'false');
    this.inputEl.removeAttribute('aria-activedescendant');

    this.hideOverlay();
    this.emit<DropdownToggleEventDetail>('dropdown-toggle', { open: false });
  }

  clear(): void {
    this._query = '';
    this._errorMessage = null;
    this._activeIndex = -1;
    this.inputEl.value = '';
    this.updateClearButtonVisibility();
    this.inputEl.focus();
    this.emit('search-clear', {});
    if (this._isOpen) {
      void this.executeSearch();
    }
  }

  focusInput(): void {
    this.inputEl.focus();
  }

  // ---------- Rendering ----------

  private renderSkeleton(): void {
    const listboxId = `${this._uid}-listbox`;

    this.shadow.innerHTML = `
      <style>${smartSearchStyles}</style>
      <div class="zss-root" part="container">
        <div class="zss-input-wrapper" part="input-wrapper">
          <span class="zss-search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input
            type="text"
            class="zss-input"
            part="input"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-haspopup="listbox"
            aria-controls="${listboxId}"
          />
          <span class="zss-spinner" part="spinner" hidden aria-hidden="true"></span>
          <button
            type="button"
            class="zss-clear-btn"
            part="clear-button"
            aria-label="Clear search"
            hidden
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="zss-panel" part="dropdown" popover="manual">
          <div class="zss-filters" part="filters" role="group" aria-label="Filter search results"></div>
          <div class="zss-results-container" part="results-container" id="${listboxId}-scroll"></div>
          <div class="zss-footer" part="footer" aria-hidden="true">
            <span><kbd class="zss-kbd">↑</kbd> <kbd class="zss-kbd">↓</kbd> navigate</span>
            <span><kbd class="zss-kbd">Enter</kbd> select · <kbd class="zss-kbd">Esc</kbd> close</span>
          </div>
        </div>

        <div class="zss-sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
    `;

    this.inputWrapperEl = this.shadow.querySelector('.zss-input-wrapper')!;
    this.inputEl = this.shadow.querySelector('.zss-input')!;
    this.clearBtnEl = this.shadow.querySelector('.zss-clear-btn')!;
    this.spinnerEl = this.shadow.querySelector('.zss-spinner')!;
    this.panelEl = this.shadow.querySelector('.zss-panel')!;
    this.filtersEl = this.shadow.querySelector('.zss-filters')!;
    this.resultsContainerEl = this.shadow.querySelector('.zss-results-container')!;
    this.statusEl = this.shadow.querySelector('.zss-sr-only')!;
  }

  private syncAttributesToDOM(): void {
    if (!this.inputEl) return;
    this.inputEl.placeholder = this.placeholder;
    this.inputEl.disabled = this.disabled;
    this.inputEl.setAttribute(
      'aria-label',
      this.getAttribute('label') ?? 'Smart banking search'
    );
    this.updateClearButtonVisibility();
  }

  private updateClearButtonVisibility(): void {
    this.clearBtnEl.hidden = this._query.length === 0 || this.disabled;
  }

  private renderFilters(): void {
    this.filtersEl.innerHTML = '';
    if (this._filters.length === 0) {
      this.filtersEl.hidden = true;
      return;
    }

    this.filtersEl.hidden = false;
    for (const filter of this._filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zss-filter-chip';
      btn.setAttribute('part', 'filter-chip');
      btn.dataset.filterId = filter.id;
      btn.setAttribute('aria-pressed', String(this._activeFilter === filter.id));
      btn.textContent = filter.label;
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => this.selectFilter(filter.id, true));
      this.filtersEl.appendChild(btn);
    }
  }

  private renderResults(): void {
    this.resultsContainerEl.innerHTML = '';

    if (this._isLoading) {
      this.spinnerEl.hidden = false;
      const state = document.createElement('div');
      state.className = 'zss-state';
      state.textContent = 'Searching banking records...';
      this.resultsContainerEl.appendChild(state);
      this.announce('Searching banking records');
      return;
    }

    this.spinnerEl.hidden = true;

    if (this._errorMessage) {
      const state = document.createElement('div');
      state.className = 'zss-state zss-state-error';
      state.setAttribute('role', 'alert');

      const msg = document.createElement('span');
      msg.textContent = this._errorMessage;

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'zss-retry-btn';
      retryBtn.textContent = 'Try again';
      retryBtn.addEventListener('click', () => void this.executeSearch());

      state.append(msg, retryBtn);
      this.resultsContainerEl.appendChild(state);
      this.announce(`Search error: ${this._errorMessage}`);
      return;
    }

    const trimmed = this._query.trim();
    const isShowingRecent =
      trimmed.length === 0 && this.showRecent && this._recentItems.length > 0 && this._activeFilter === 'all';

    if (trimmed.length > 0 && trimmed.length < this.minChars) {
      const state = document.createElement('div');
      state.className = 'zss-state';
      state.textContent = `Type at least ${this.minChars} characters to search.`;
      this.resultsContainerEl.appendChild(state);
      return;
    }

    const displayItems = isShowingRecent ? this._recentItems : this._results;

    if (displayItems.length === 0) {
      const state = document.createElement('div');
      state.className = 'zss-state';
      state.textContent =
        this.getAttribute('no-results-text') ??
        (trimmed ? `No results found for "${trimmed}".` : 'No banking items available.');
      this.resultsContainerEl.appendChild(state);
      this.announce('No results found');
      return;
    }

    const sectionLabel = document.createElement('div');
    sectionLabel.className = 'zss-section-label';
    sectionLabel.textContent = isShowingRecent
      ? 'Recent Searches'
      : `${displayItems.length} ${displayItems.length === 1 ? 'Result' : 'Results'}`;
    this.resultsContainerEl.appendChild(sectionLabel);

    const ul = document.createElement('ul');
    ul.className = 'zss-listbox';
    ul.id = `${this._uid}-listbox`;
    ul.setAttribute('role', 'listbox');
    ul.setAttribute('part', 'listbox');

    displayItems.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'zss-option';
      li.id = `${this._uid}-opt-${index}`;
      li.setAttribute('role', 'option');
      li.setAttribute('part', 'option');
      li.setAttribute('aria-selected', String(index === this._activeIndex));
      if (index === this._activeIndex) {
        li.classList.add('is-active');
      }

      const main = document.createElement('div');
      main.className = 'zss-option-main';

      const titleEl = document.createElement('div');
      titleEl.className = 'zss-option-title';
      titleEl.appendChild(
        createHighlightedFragment(item.title, this._query, this.highlightMatches)
      );
      main.appendChild(titleEl);

      if (item.subtitle) {
        const subEl = document.createElement('div');
        subEl.className = 'zss-option-subtitle';
        subEl.appendChild(
          createHighlightedFragment(item.subtitle, this._query, this.highlightMatches)
        );
        main.appendChild(subEl);
      }

      li.appendChild(main);

      if (item.meta || item.badge) {
        const aside = document.createElement('div');
        aside.className = 'zss-option-aside';

        if (item.meta) {
          const metaEl = document.createElement('span');
          metaEl.className = 'zss-option-meta';
          metaEl.appendChild(
            createHighlightedFragment(item.meta, this._query, this.highlightMatches)
          );
          aside.appendChild(metaEl);
        }

        if (item.badge) {
          const badgeEl = document.createElement('span');
          badgeEl.className = 'zss-badge';
          badgeEl.setAttribute('part', 'badge');
          badgeEl.dataset.tone = item.badgeTone ?? 'neutral';
          badgeEl.textContent = item.badge;
          aside.appendChild(badgeEl);
        }

        li.appendChild(aside);
      }

      li.addEventListener('mousedown', (e) => e.preventDefault());
      li.addEventListener('mouseenter', () => this.setActiveIndex(index, false));
      li.addEventListener('click', () => this.selectItem(item));

      ul.appendChild(li);
    });

    this.resultsContainerEl.appendChild(ul);
    this.announce(`${displayItems.length} results available`);
  }

  // ---------- Search Execution ----------

  private async executeSearch(): Promise<void> {
    const trimmed = this._query.trim();
    this._errorMessage = null;

    if (trimmed.length > 0 && trimmed.length < this.minChars) {
      this._results = [];
      this._activeIndex = -1;
      this.renderResults();
      return;
    }

    if (this._searchProvider) {
      this._abortController?.abort();
      this._abortController = new AbortController();
      const { signal } = this._abortController;

      this._isLoading = true;
      this.renderResults();

      try {
        const rawResults = await this._searchProvider(trimmed, this._activeFilter, signal);
        if (signal.aborted) return;
        this._results = normalizeItems(rawResults, this._dataMapper).slice(0, this.maxResults);
        this._isLoading = false;
        this._activeIndex = this._results.length > 0 ? 0 : -1;
        this.renderResults();
        this.syncActiveDescendant();
      } catch (err) {
        if (signal.aborted) return;
        const error = err instanceof Error ? err : new Error(String(err));
        this._isLoading = false;
        this._results = [];
        this._activeIndex = -1;
        this._errorMessage = error.message || 'Unable to fetch search results.';
        this.renderResults();
        this.emit<SearchErrorEventDetail>('search-error', { error, query: this._query });
      }
      return;
    }

    this._results = filterAndRankItems(
      this._normalizedItems,
      trimmed,
      this._activeFilter,
      this.maxResults
    );
    this._activeIndex = this._results.length > 0 ? 0 : -1;
    this.renderResults();
    this.syncActiveDescendant();
  }

  // ---------- Selection & Keyboard Navigation ----------

  private getCurrentDisplayItems(): SearchItem<TRaw>[] {
    const trimmed = this._query.trim();
    if (trimmed.length === 0 && this.showRecent && this._recentItems.length > 0 && this._activeFilter === 'all') {
      return this._recentItems;
    }
    return this._results;
  }

  private selectFilter(filterId: string, emitEvent: boolean): void {
    if (this._activeFilter === filterId) return;
    this._activeFilter = filterId;
    this.renderFilters();
    if (emitEvent) {
      this.emit<FilterChangeEventDetail>('filter-change', {
        filter: this._activeFilter,
        query: this._query,
      });
    }
    if (this._isOpen) {
      void this.executeSearch();
    }
  }

  private selectItem(item: SearchItem<TRaw>): void {
    this._recentItems = [
      item,
      ...this._recentItems.filter((existing) => existing.id !== item.id),
    ].slice(0, 5);

    this._query = item.title;
    this.inputEl.value = item.title;
    this.updateClearButtonVisibility();

    this.emit<ResultSelectEventDetail<TRaw>>('result-select', {
      item,
      query: this._query,
    });
    this.close();
  }

  private setActiveIndex(index: number, scrollIntoView: boolean): void {
    const options = this.resultsContainerEl.querySelectorAll<HTMLLIElement>('.zss-option');
    if (options.length === 0) {
      this._activeIndex = -1;
      this.syncActiveDescendant();
      return;
    }

    this._activeIndex = ((index % options.length) + options.length) % options.length;

    options.forEach((opt, i) => {
      const isActive = i === this._activeIndex;
      opt.classList.toggle('is-active', isActive);
      opt.setAttribute('aria-selected', String(isActive));
      if (isActive && scrollIntoView && typeof opt.scrollIntoView === 'function') {
        opt.scrollIntoView({ block: 'nearest' });
      }
    });

    this.syncActiveDescendant();
  }

  private syncActiveDescendant(): void {
    if (this._activeIndex >= 0) {
      this.inputEl.setAttribute('aria-activedescendant', `${this._uid}-opt-${this._activeIndex}`);
    } else {
      this.inputEl.removeAttribute('aria-activedescendant');
    }
  }

  // ---------- Overlay & Positioning ----------

  private showOverlay(): void {
    this.panelEl.classList.add('is-open');
    const popoverEl = this.panelEl as HTMLElement & { showPopover?: () => void };
    if (typeof popoverEl.showPopover === 'function') {
      try {
        popoverEl.showPopover();
      } catch {
        // Already open or unsupported in test runner
      }
    }
  }

  private hideOverlay(): void {
    this.panelEl.classList.remove('is-open');
    const popoverEl = this.panelEl as HTMLElement & { hidePopover?: () => void };
    if (typeof popoverEl.hidePopover === 'function') {
      try {
        popoverEl.hidePopover();
      } catch {
        // Already closed or unsupported in test runner
      }
    }
  }

  private reposition = (): void => {
    if (!this._isOpen) return;
    updateDropdownPosition(this.inputWrapperEl, this.panelEl);
  };

  // ---------- Event Listeners ----------

  private onInput = (): void => {
    this._query = this.inputEl.value;
    this.updateClearButtonVisibility();

    this.emit<SearchInputEventDetail>('search-input', {
      query: this._query,
      activeFilter: this._activeFilter,
    });

    if (!this._isOpen) {
      this.open();
    }
    this._debouncedSearch();
  };

  private onFocus = (): void => {
    if (!this._isOpen) {
      this.open();
    }
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    const items = this.getCurrentDisplayItems();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this._isOpen) {
          this.open();
        } else {
          this.setActiveIndex(this._activeIndex + 1, true);
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (!this._isOpen) {
          this.open();
        } else {
          this.setActiveIndex(this._activeIndex - 1, true);
        }
        break;

      case 'Home':
        if (this._isOpen && items.length > 0) {
          event.preventDefault();
          this.setActiveIndex(0, true);
        }
        break;

      case 'End':
        if (this._isOpen && items.length > 0) {
          event.preventDefault();
          this.setActiveIndex(items.length - 1, true);
        }
        break;

      case 'Enter':
        if (this._isOpen && this._activeIndex >= 0 && items[this._activeIndex]) {
          event.preventDefault();
          this.selectItem(items[this._activeIndex]);
        }
        break;

      case 'Escape':
        if (this._isOpen) {
          event.preventDefault();
          this.close();
        } else if (this._query) {
          event.preventDefault();
          this.clear();
        }
        break;

      case 'Tab':
        if (this._isOpen) {
          this.close();
        }
        break;
    }
  };

  private onDocumentPointerDown = (event: Event): void => {
    if (!this._isOpen) return;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    if (!path.includes(this)) {
      this.close();
    }
  };

  private attachListeners(): void {
    this.inputEl.addEventListener('input', this.onInput);
    this.inputEl.addEventListener('focus', this.onFocus);
    this.inputEl.addEventListener('keydown', this.onKeyDown);
    this.clearBtnEl.addEventListener('click', () => this.clear());

    document.addEventListener('pointerdown', this.onDocumentPointerDown);
    window.addEventListener('resize', this.reposition, { passive: true });
    window.addEventListener('scroll', this.reposition, { passive: true, capture: true });

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.reposition());
      this._resizeObserver.observe(this.inputWrapperEl);
    }
  }

  private detachListeners(): void {
    this.inputEl.removeEventListener('input', this.onInput);
    this.inputEl.removeEventListener('focus', this.onFocus);
    this.inputEl.removeEventListener('keydown', this.onKeyDown);

    document.removeEventListener('pointerdown', this.onDocumentPointerDown);
    window.removeEventListener('resize', this.reposition);
    window.removeEventListener('scroll', this.reposition, { capture: true });

    this._resizeObserver?.disconnect();
    this._resizeObserver = null;
  }

  private announce(message: string): void {
    this.statusEl.textContent = '';
    requestAnimationFrame(() => {
      this.statusEl.textContent = message;
    });
  }

  private emit<TDetail>(eventName: string, detail: TDetail): void {
    this.dispatchEvent(
      new CustomEvent<TDetail>(eventName, {
        detail,
        bubbles: true,
        composed: true,
      })
    );
  }
}

export const TAG_NAME = 'zafire-smart-search';

export function registerSmartSearch(tagName: string = TAG_NAME): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, ZafireSmartSearch);
  }
}
