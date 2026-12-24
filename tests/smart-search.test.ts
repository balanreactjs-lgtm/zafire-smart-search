import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/index';
import type { ZafireSmartSearch } from '../src/components/smart-search';
import { BANKING_MOCK_ITEMS } from '../src/demo/mock-data';
import type { SearchItem } from '../src/types';

function createComponent(attrs: Record<string, string> = {}): ZafireSmartSearch {
  const el = document.createElement('zafire-smart-search') as ZafireSmartSearch;
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  el.items = BANKING_MOCK_ITEMS;
  document.body.appendChild(el);
  return el;
}

function getShadowParts<T = unknown>(el: ZafireSmartSearch<T>) {
  const shadow = el.shadowRoot!;
  return {
    input: shadow.querySelector<HTMLInputElement>('.zss-input')!,
    clearBtn: shadow.querySelector<HTMLButtonElement>('.zss-clear-btn')!,
    panel: shadow.querySelector<HTMLDivElement>('.zss-panel')!,
    filters: shadow.querySelectorAll<HTMLButtonElement>('.zss-filter-chip'),
    options: () => shadow.querySelectorAll<HTMLLIElement>('.zss-option'),
    highlights: () => shadow.querySelectorAll<HTMLElement>('mark.zss-highlight'),
    stateBox: () => shadow.querySelector<HTMLDivElement>('.zss-state'),
  };
}

describe('<zafire-smart-search>', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Rendering & Architecture', () => {
    it('renders inside an open Shadow DOM with accessible combobox attributes', () => {
      const el = createComponent({ placeholder: 'Find banking entity' });
      const { input, panel } = getShadowParts(el);

      expect(el.shadowRoot).not.toBeNull();
      expect(input.getAttribute('role')).toBe('combobox');
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(input.placeholder).toBe('Find banking entity');
      expect(panel.getAttribute('popover')).toBe('manual');
    });

    it('supports theme switching via attribute and property', () => {
      const el = createComponent({ theme: 'dark' });
      expect(el.theme).toBe('dark');
      expect(el.getAttribute('theme')).toBe('dark');

      el.theme = 'light';
      expect(el.getAttribute('theme')).toBe('light');
    });

    it('supports custom dataMapper for arbitrary banking payloads', () => {
      interface LegacyAccount {
        acctNo: string;
        holder: string;
        balCents: number;
      }

      const el = document.createElement('zafire-smart-search') as ZafireSmartSearch<LegacyAccount>;
      el.dataMapper = (raw) => ({
        id: raw.acctNo,
        category: 'account',
        title: raw.holder,
        subtitle: `Acct ${raw.acctNo}`,
        meta: `$${(raw.balCents / 100).toFixed(2)}`,
        raw,
      });
      el.items = [{ acctNo: '9988', holder: 'Corporate Escrow', balCents: 250000 }];
      document.body.appendChild(el);

      el.open();
      const { options } = getShadowParts(el);
      expect(options().length).toBe(1);
      expect(options()[0].textContent).toContain('Corporate Escrow');
      expect(options()[0].textContent).toContain('$2500.00');
    });
  });

  describe('User Interactions (Mouse, Keyboard, Filtering, Highlighting)', () => {
    it('filters results on input, highlights matches safely, and clears with clear button', () => {
      const el = createComponent({ 'debounce-ms': '0' });
      const { input, clearBtn, options, highlights } = getShadowParts(el);

      input.focus();
      input.value = 'Stripe';
      input.dispatchEvent(new Event('input', { bubbles: true }));

      expect(clearBtn.hidden).toBe(false);
      expect(options().length).toBe(1);
      expect(options()[0].textContent).toContain('Stripe Payout Settlement');
      expect(highlights().length).toBeGreaterThan(0);
      expect(highlights()[0].textContent?.toLowerCase()).toBe('stripe');

      const clearSpy = vi.fn();
      el.addEventListener('search-clear', clearSpy);
      clearBtn.click();

      expect(input.value).toBe('');
      expect(clearBtn.hidden).toBe(true);
      expect(clearSpy).toHaveBeenCalledTimes(1);
    });

    it('navigates options with ArrowDown, ArrowUp, Enter, and closes on Escape', () => {
      const el = createComponent({ 'debounce-ms': '0' });
      const { input, panel, options } = getShadowParts(el);
      const selectSpy = vi.fn();
      el.addEventListener('result-select', selectSpy);

      input.focus();
      expect(panel.classList.contains('is-open')).toBe(true);

      // Index starts at 0; ArrowDown moves to index 1
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(options()[1].getAttribute('aria-selected')).toBe('true');

      // ArrowUp moves back to index 0
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      expect(options()[0].getAttribute('aria-selected')).toBe('true');

      // Enter selects index 0
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(selectSpy).toHaveBeenCalledTimes(1);
      expect(selectSpy.mock.calls[0][0].detail.item.id).toBe(BANKING_MOCK_ITEMS[0].id);
      expect(panel.classList.contains('is-open')).toBe(false);

      // Reopen and close via Escape
      el.open();
      expect(panel.classList.contains('is-open')).toBe(true);
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(panel.classList.contains('is-open')).toBe(false);
    });

    it('refines results when filter chips are clicked and emits filter-change', () => {
      const el = createComponent({ 'debounce-ms': '0' });
      const { filters, options } = getShadowParts(el);
      const filterSpy = vi.fn();
      el.addEventListener('filter-change', filterSpy);

      el.open();
      const customersChip = Array.from(filters).find((btn) => btn.dataset.filterId === 'customer')!;
      customersChip.click();

      expect(filterSpy).toHaveBeenCalledTimes(1);
      expect(filterSpy.mock.calls[0][0].detail.filter).toBe('customer');
      expect(options().length).toBe(4);
      expect(options()[0].textContent).toContain('Priya Nair');
    });

    it('closes dropdown on outside pointerdown', () => {
      const el = createComponent();
      const { panel } = getShadowParts(el);

      el.open();
      expect(panel.classList.contains('is-open')).toBe(true);

      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(panel.classList.contains('is-open')).toBe(false);
    });
  });

  describe('Async Provider, Edge Cases & Error Scenarios', () => {
    it('supports async searchProvider and displays error state with retry on failure', async () => {
      const el = createComponent({ 'debounce-ms': '0' });
      const errorSpy = vi.fn();
      el.addEventListener('search-error', errorSpy);

      el.searchProvider = vi.fn().mockRejectedValueOnce(new Error('Network offline'));
      el.open();

      await vi.waitFor(() => {
        const { stateBox } = getShadowParts(el);
        expect(stateBox()?.textContent).toContain('Network offline');
      });

      expect(errorSpy).toHaveBeenCalledTimes(1);

      // Retry succeeds
      const recovered: SearchItem[] = [
        { id: 'acc-999', category: 'account', title: 'Recovered Account', meta: '$100.00' },
      ];
      el.searchProvider = vi.fn().mockResolvedValueOnce(recovered);
      const retryBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.zss-retry-btn')!;
      retryBtn.click();

      await vi.waitFor(() => {
        const { options } = getShadowParts(el);
        expect(options().length).toBe(1);
        expect(options()[0].textContent).toContain('Recovered Account');
      });
    });

    it('prevents XSS injection when highlighting queries with HTML characters', () => {
      const el = createComponent({ 'debounce-ms': '0' });
      el.items = [
        {
          id: 'xss-1',
          category: 'transaction',
          title: '<img src=x onerror=alert(1)> Wire',
          subtitle: 'Safe text rendering test',
        },
      ];
      const { input, options } = getShadowParts(el);

      input.focus();
      input.value = '<img';
      input.dispatchEvent(new Event('input', { bubbles: true }));

      expect(options().length).toBe(1);
      expect(el.shadowRoot!.querySelector('img')).toBeNull();
    });

    it('respects min-chars and shows empty state when nothing matches', () => {
      const el = createComponent({ 'debounce-ms': '0', 'min-chars': '3' });
      const { input, stateBox } = getShadowParts(el);

      input.focus();
      input.value = 'ab';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(stateBox()?.textContent).toContain('at least 3 characters');

      input.value = 'zzzz-no-match';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(stateBox()?.textContent).toContain('No results found');
    });
  });
});
