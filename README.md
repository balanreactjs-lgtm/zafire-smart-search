# Zafire Smart Search Web Component (`<zafire-smart-search>`)

A zero-dependency, framework-agnostic **Smart Search Web Component** built with native Web Standards (Custom Elements, Shadow DOM, Popover API, ResizeObserver, and WAI-ARIA) for searching banking accounts, transactions, customers, and arbitrary financial entities.

## Features

- **Zero Runtime Dependencies**: Pure TypeScript compiled to standard ES/UMD modules. Works natively in HTML, React, Angular, Vue, and Svelte.
- **Strict Style Isolation & Theming**: Encapsulated in Shadow DOM with CSS Custom Properties (`--zss-*`), `::part()` selectors, and built-in `light`, `dark`, and `auto` themes.
- **Modern Overlay & Dynamic Positioning**: Uses the native **Popover API** (`popover="manual"`) to render in the browser's Top Layer (escaping parent `overflow: hidden` and `z-index` contexts) with a graceful fallback, plus viewport-aware auto-flipping on scroll and resize.
- **Flexible Banking Data Model**: Accepts normalized `SearchItem` records directly, custom `dataMapper` adapters for legacy backend shapes, or an async `searchProvider` with `AbortController` request cancellation.
- **Full Accessibility & Mobile Support**: Implements the WAI-ARIA `combobox` + `listbox` pattern, `aria-live` announcements, full keyboard navigation (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Escape`), XSS-safe term highlighting, and `>=44px` touch targets on mobile.

---

## Local Setup & Running

### Prerequisites
- **Node.js** `>= 18.x` (includes `npm`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Interactive Demo Locally
```bash
npm run dev
```
Open the local URL shown in your terminal (typically `http://localhost:5173`).

### 3. Run the Test Suite
```bash
npm test
```
Or run in watch mode:
```bash
npm run test:watch
```

### 4. Type-Check & Build
```bash
# Type-check only
npm run typecheck

# Build the reusable Web Component library (ES + UMD bundles in dist/)
npm run build:lib

# Build the static demo application (in dist-demo/) (IF Build is not working by cross site origin use "npm run preview")
npm run build
```

---

## Usage Examples

### Vanilla HTML / JavaScript
```html
<zafire-smart-search
  id="search"
  placeholder="Search accounts, wires, customers..."
  theme="light"
  debounce-ms="150"
  highlight-matches="true"
></zafire-smart-search>

<script type="module">
  import 'zafire-smart-search';

  const el = document.getElementById('search');
  el.items = [
    {
      id: 'acc-1',
      category: 'account',
      title: 'Premier Checking',
      subtitle: '•••• 4821',
      meta: '$18,420.55',
      badge: 'Active',
      badgeTone: 'success',
    },
  ];

  el.addEventListener('result-select', (e) => {
    console.log('Selected:', e.detail.item);
  });
</script>
```

### React (18/19)
```tsx
import { useEffect, useRef } from 'react';
import 'zafire-smart-search';

export function BankingHeaderSearch({ items, onSelect }) {
  const ref = useRef<any>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.items = items;
    const handler = (e: CustomEvent) => onSelect(e.detail.item);
    el.addEventListener('result-select', handler);
    return () => el.removeEventListener('result-select', handler);
  }, [items, onSelect]);

  return <zafire-smart-search ref={ref} theme="auto" />;
}
```

### Angular
Add `CUSTOM_ELEMENTS_SCHEMA` to your component/module and bind properties & events directly:
```html
<zafire-smart-search
  [items]="bankingItems"
  theme="light"
  (result-select)="onSelect($event)"
></zafire-smart-search>
```

---

## API Reference

### Attributes & Properties
| Attribute | Property | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `placeholder` | `string` | `'Search accounts, transactions, customers...'` | Input placeholder text |
| `theme` | `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Built-in color theme |
| `debounce-ms` | `debounceMs` | `number` | `180` | Input debounce delay in milliseconds |
| `min-chars` | `minChars` | `number` | `0` | Minimum characters before searching |
| `max-results` | `maxResults` | `number` | `8` | Maximum visible results |
| `highlight-matches` | `highlightMatches` | `boolean` | `true` | Highlights matching terms safely |
| `show-recent` | `showRecent` | `boolean` | `true` | Shows recent selections on empty focus |
| `disabled` | `disabled` | `boolean` | `false` | Disables the search input |
| — | `items` | `SearchItem[]` | `[]` | Client-side searchable items |
| — | `filters` | `SearchFilterOption[]` | All/Accounts/Transactions/Customers | Filter chip options |
| — | `dataMapper` | `(raw) => SearchItem` | `undefined` | Adapts custom banking payloads |
| — | `searchProvider` | `(query, filter, signal) => Promise<...>` | `undefined` | Async search backend hook |

### Custom Events (`bubbles: true, composed: true`)
| Event Name | `event.detail` Payload | When Fired |
| --- | --- | --- |
| `search-input` | `{ query, activeFilter }` | User types in the search box |
| `result-select` | `{ item, query }` | User selects a result via click, tap, or `Enter` |
| `filter-change` | `{ filter, query }` | User toggles a category filter chip |
| `search-clear` | `{}` | User clicks the clear button or presses `Escape` |
| `dropdown-toggle` | `{ open }` | Dropdown opens or closes |
| `search-error` | `{ error, query }` | Async `searchProvider` rejects |

### CSS Custom Properties (Theming)
Override any token on `zafire-smart-search` to match your bank's design system:
`--zss-bg`, `--zss-surface`, `--zss-surface-hover`, `--zss-surface-active`, `--zss-text`, `--zss-text-muted`, `--zss-border`, `--zss-accent`, `--zss-highlight-bg`, `--zss-radius`, `--zss-shadow`.

---

## Architecture Decisions (ADR)

1. **Vanilla Web Components + TypeScript (Zero Runtime Dependencies)**: Chosen over Lit/Stencil to keep the bundle minimal, eliminate framework version drift across banking micro-frontends, and satisfy the minimal-dependency requirement.
2. **Popover API (`popover="manual"`) with Graceful Fallback**: Promotes the dropdown to the browser Top Layer so host containers with `overflow: hidden` or nested `z-index` contexts never clip search results, while still working in older browsers and Happy-DOM tests.
3. **DOM-Node Highlighting**: Highlighting constructs `Text` and `<mark>` nodes directly rather than using `innerHTML`, eliminating XSS risks when rendering untrusted merchant or customer names.
4. **Adapter-First Data Model**: Separating the internal `SearchItem` contract from host schemas via `dataMapper` and `searchProvider` lets retail, wealth, and commercial banking teams reuse one component without backend rewrites.
