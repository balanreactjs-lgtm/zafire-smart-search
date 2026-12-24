import '../index';
import type { ZafireSmartSearch } from '../components/smart-search';
import { BANKING_MOCK_ITEMS } from './mock-data';
import { filterAndRankItems } from '../utils/search-engine';

const searchEl = document.getElementById('banking-search') as ZafireSmartSearch;
const bottomSearchEl = document.getElementById('bottom-flip-search') as ZafireSmartSearch;
const themeToggleBtn = document.getElementById('theme-toggle') as HTMLButtonElement;
const asyncToggleEl = document.getElementById('async-mode-toggle') as HTMLInputElement;
const errorToggleEl = document.getElementById('simulate-error-toggle') as HTMLInputElement;
const highlightToggleEl = document.getElementById('highlight-toggle') as HTMLInputElement;
const eventLogEl = document.getElementById('event-log') as HTMLUListElement;
const clearLogBtn = document.getElementById('clear-log-btn') as HTMLButtonElement;
const selectedCardEl = document.getElementById('selected-detail') as HTMLDivElement;

// Populate both demo instances
searchEl.items = BANKING_MOCK_ITEMS;
bottomSearchEl.items = BANKING_MOCK_ITEMS;

function appendLog(eventName: string, detail: unknown): void {
  const li = document.createElement('li');
  const time = new Date().toLocaleTimeString();
  li.innerHTML = `<span class="log-time">${time}</span> <strong class="log-event">${eventName}</strong> <code>${JSON.stringify(detail)}</code>`;
  eventLogEl.prepend(li);
  while (eventLogEl.children.length > 25) {
    eventLogEl.lastElementChild?.remove();
  }
}

// Listen to CustomEvents crossing Shadow DOM boundary
searchEl.addEventListener('search-input', (e) => {
  appendLog('search-input', (e as CustomEvent).detail);
});

searchEl.addEventListener('filter-change', (e) => {
  appendLog('filter-change', (e as CustomEvent).detail);
});

searchEl.addEventListener('search-clear', () => {
  appendLog('search-clear', {});
});

searchEl.addEventListener('dropdown-toggle', (e) => {
  appendLog('dropdown-toggle', (e as CustomEvent).detail);
});


searchEl.addEventListener('search-error', (e) => {
  const detail = (e as CustomEvent).detail;
  appendLog('search-error', { message: detail.error?.message, query: detail.query });
});

searchEl.addEventListener('result-select', (e) => {
  const { item } = (e as CustomEvent).detail;
  appendLog('result-select', { id: item.id, category: item.category, title: item.title });
  selectedCardEl.innerHTML = `
    <div class="selected-header">
      <span class="selected-cat">${item.category.toUpperCase()}</span>
      <span class="selected-meta">${item.meta ?? ''}</span>
    </div>
    <h3>${item.title}</h3>
    <p>${item.subtitle ?? ''}</p>
  `;
});

// Theme toggle
let isDark = false;
themeToggleBtn.addEventListener('click', () => {
  isDark = !isDark;
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  searchEl.theme = isDark ? 'dark' : 'light';
  bottomSearchEl.theme = isDark ? 'dark' : 'light';
  themeToggleBtn.textContent = isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme';
});

// Highlight toggle
highlightToggleEl.addEventListener('change', () => {
  searchEl.highlightMatches = highlightToggleEl.checked;
});

// Async provider mode (simulates network latency & optional failure)
function syncSearchProvider(): void {
  if (!asyncToggleEl.checked) {
    searchEl.searchProvider = undefined;
    return;
  }

  searchEl.searchProvider = async (query, activeFilter, signal) => {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 420);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });

    if (errorToggleEl.checked) {
      throw new Error('Banking search API timed out (504). Please retry.');
    }

    return filterAndRankItems(BANKING_MOCK_ITEMS, query, activeFilter, searchEl.maxResults);
  };
}

asyncToggleEl.addEventListener('change', syncSearchProvider);
errorToggleEl.addEventListener('change', () => {
  if (errorToggleEl.checked && !asyncToggleEl.checked) {
    asyncToggleEl.checked = true;
  }
  syncSearchProvider();
});

clearLogBtn.addEventListener('click', () => {
  eventLogEl.innerHTML = '';
});
