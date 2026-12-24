export const smartSearchStyles = /* css */ `
  :host {
    /* Core Design Tokens (Light Theme defaults) */
    --zss-font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --zss-bg: #ffffff;
    --zss-surface: #f8fafc;
    --zss-surface-hover: #f1f5f9;
    --zss-surface-active: #e0f2fe;
    --zss-text: #0f172a;
    --zss-text-muted: #475569;
    --zss-border: #cbd5e1;
    --zss-border-subtle: #e2e8f0;
    --zss-accent: #0369a1;
    --zss-accent-soft: #e0f2fe;
    --zss-accent-text: #075985;
    --zss-highlight-bg: #fef08a;
    --zss-highlight-text: #0f172a;
    --zss-danger: #b91c1c;
    --zss-danger-soft: #fee2e2;
    --zss-success: #15803d;
    --zss-success-soft: #dcfce7;
    --zss-warning: #a16207;
    --zss-warning-soft: #fef9c3;
    --zss-shadow: 0 12px 32px -6px rgba(15, 23, 42, 0.16), 0 4px 10px -2px rgba(15, 23, 42, 0.08);
    --zss-radius: 12px;
    --zss-radius-sm: 8px;
    --zss-focus-ring: 0 0 0 3px rgba(3, 105, 161, 0.25);

    display: block;
    position: relative;
    width: 100%;
    font-family: var(--zss-font-family);
    color: var(--zss-text);
    box-sizing: border-box;
  }

  :host([theme="dark"]) {
    --zss-bg: #0f172a;
    --zss-surface: #1e293b;
    --zss-surface-hover: #334155;
    --zss-surface-active: #0c4a6e;
    --zss-text: #f8fafc;
    --zss-text-muted: #94a3b8;
    --zss-border: #334155;
    --zss-border-subtle: #1e293b;
    --zss-accent: #38bdf8;
    --zss-accent-soft: rgba(56, 189, 248, 0.16);
    --zss-accent-text: #7dd3fc;
    --zss-highlight-bg: rgba(250, 204, 21, 0.28);
    --zss-highlight-text: #fef08a;
    --zss-danger: #f87171;
    --zss-danger-soft: rgba(248, 113, 113, 0.16);
    --zss-success: #4ade80;
    --zss-success-soft: rgba(74, 222, 128, 0.16);
    --zss-warning: #facc15;
    --zss-warning-soft: rgba(250, 204, 21, 0.16);
    --zss-shadow: 0 16px 36px -6px rgba(0, 0, 0, 0.55), 0 4px 12px -2px rgba(0, 0, 0, 0.35);
    --zss-focus-ring: 0 0 0 3px rgba(56, 189, 248, 0.3);
  }

  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) {
      --zss-bg: #0f172a;
      --zss-surface: #1e293b;
      --zss-surface-hover: #334155;
      --zss-surface-active: #0c4a6e;
      --zss-text: #f8fafc;
      --zss-text-muted: #94a3b8;
      --zss-border: #334155;
      --zss-border-subtle: #1e293b;
      --zss-accent: #38bdf8;
      --zss-accent-soft: rgba(56, 189, 248, 0.16);
      --zss-accent-text: #7dd3fc;
      --zss-highlight-bg: rgba(250, 204, 21, 0.28);
      --zss-highlight-text: #fef08a;
      --zss-danger: #f87171;
      --zss-danger-soft: rgba(248, 113, 113, 0.16);
      --zss-success: #4ade80;
      --zss-success-soft: rgba(74, 222, 128, 0.16);
      --zss-warning: #facc15;
      --zss-warning-soft: rgba(250, 204, 21, 0.16);
      --zss-shadow: 0 16px 36px -6px rgba(0, 0, 0, 0.55), 0 4px 12px -2px rgba(0, 0, 0, 0.35);
      --zss-focus-ring: 0 0 0 3px rgba(56, 189, 248, 0.3);
    }
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .zss-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .zss-input-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 46px;
    padding: 4px 12px;
    background: var(--zss-bg);
    border: 1.5px solid var(--zss-border);
    border-radius: var(--zss-radius);
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }

  .zss-input-wrapper:focus-within {
    border-color: var(--zss-accent);
    box-shadow: var(--zss-focus-ring);
  }

  :host([disabled]) .zss-input-wrapper {
    opacity: 0.6;
    cursor: not-allowed;
    background: var(--zss-surface);
  }

  .zss-search-icon {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    color: var(--zss-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .zss-input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--zss-text);
    font-family: inherit;
    font-size: 15px;
    line-height: 1.4;
    padding: 6px 0;
  }

  .zss-input::placeholder {
    color: var(--zss-text-muted);
  }

  .zss-clear-btn {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--zss-text-muted);
    cursor: pointer;
    padding: 0;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .zss-clear-btn:hover,
  .zss-clear-btn:focus-visible {
    background: var(--zss-surface-hover);
    color: var(--zss-text);
    outline: none;
  }

  .zss-clear-btn[hidden] {
    display: none;
  }

  .zss-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid var(--zss-border);
    border-top-color: var(--zss-accent);
    border-radius: 50%;
    animation: zss-spin 0.65s linear infinite;
    flex-shrink: 0;
  }

  .zss-spinner[hidden] {
    display: none;
  }

  @keyframes zss-spin {
    to { transform: rotate(360deg); }
  }

  /* Dropdown Panel (Popover API Top Layer + graceful fallback) */
  .zss-panel {
    display: none;
    flex-direction: column;
    overflow: hidden;
    background: var(--zss-bg);
    color: var(--zss-text);
    border: 1px solid var(--zss-border);
    border-radius: var(--zss-radius);
    box-shadow: var(--zss-shadow);
    z-index: 9999;
    padding: 0;
  }

  .zss-panel.is-open,
  .zss-panel:popover-open {
    display: flex;
  }

  .zss-filters {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--zss-border-subtle);
    background: var(--zss-surface);
    overflow-x: auto;
    scrollbar-width: none;
    flex-shrink: 0;
  }

  .zss-filters::-webkit-scrollbar {
    display: none;
  }

  .zss-filters[hidden] {
    display: none;
  }

  .zss-filter-chip {
    flex-shrink: 0;
    min-height: 32px;
    padding: 4px 12px;
    border-radius: 999px;
    border: 1px solid var(--zss-border);
    background: var(--zss-bg);
    color: var(--zss-text-muted);
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 120ms ease;
  }

  .zss-filter-chip:hover {
    background: var(--zss-surface-hover);
    color: var(--zss-text);
  }

  .zss-filter-chip[aria-pressed="true"] {
    background: var(--zss-accent-soft);
    border-color: var(--zss-accent);
    color: var(--zss-accent-text);
    font-weight: 600;
  }

  .zss-filter-chip:focus-visible {
    outline: none;
    box-shadow: var(--zss-focus-ring);
  }

  .zss-results-container {
    overflow-y: auto;
    overscroll-behavior: contain;
    flex: 1;
    padding: 6px;
  }

  .zss-section-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--zss-text-muted);
    padding: 8px 10px 4px;
  }

  .zss-listbox {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .zss-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    padding: 10px 12px;
    border-radius: var(--zss-radius-sm);
    cursor: pointer;
    transition: background-color 100ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  .zss-option:hover {
    background: var(--zss-surface-hover);
  }

  .zss-option[aria-selected="true"],
  .zss-option.is-active {
    background: var(--zss-surface-active);
  }

  .zss-option-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
    gap: 2px;
  }

  .zss-option-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--zss-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .zss-option-subtitle {
    font-size: 12.5px;
    color: var(--zss-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .zss-option-aside {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    flex-shrink: 0;
  }

  .zss-option-meta {
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--zss-text);
  }

  .zss-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    background: var(--zss-surface-hover);
    color: var(--zss-text-muted);
  }

  .zss-badge[data-tone="success"] {
    background: var(--zss-success-soft);
    color: var(--zss-success);
  }

  .zss-badge[data-tone="warning"] {
    background: var(--zss-warning-soft);
    color: var(--zss-warning);
  }

  .zss-badge[data-tone="danger"] {
    background: var(--zss-danger-soft);
    color: var(--zss-danger);
  }

  .zss-badge[data-tone="info"] {
    background: var(--zss-accent-soft);
    color: var(--zss-accent-text);
  }

  .zss-highlight {
    background: var(--zss-highlight-bg);
    color: var(--zss-highlight-text);
    border-radius: 3px;
    padding: 0 2px;
  }

  .zss-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 8px;
    padding: 24px 16px;
    color: var(--zss-text-muted);
    font-size: 14px;
  }

  .zss-state-error {
    color: var(--zss-danger);
  }

  .zss-retry-btn {
    min-height: 36px;
    padding: 6px 14px;
    border-radius: var(--zss-radius-sm);
    border: 1px solid var(--zss-danger);
    background: var(--zss-danger-soft);
    color: var(--zss-danger);
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .zss-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    border-top: 1px solid var(--zss-border-subtle);
    background: var(--zss-surface);
    font-size: 11.5px;
    color: var(--zss-text-muted);
    flex-shrink: 0;
  }

  .zss-kbd {
    display: inline-block;
    padding: 1px 5px;
    border: 1px solid var(--zss-border);
    border-radius: 4px;
    background: var(--zss-bg);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10.5px;
  }

  @media (max-width: 640px) {
    .zss-input-wrapper {
      min-height: 48px;
    }
    .zss-clear-btn {
      width: 40px;
      height: 40px;
    }
    .zss-filter-chip {
      min-height: 38px;
      padding: 6px 14px;
    }
    .zss-option {
      min-height: 56px;
      padding: 12px;
    }
    .zss-footer {
      display: none;
    }
  }
`;
