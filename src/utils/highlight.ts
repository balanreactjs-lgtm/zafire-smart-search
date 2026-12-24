/**
 * Escapes special RegExp characters in user input so arbitrary queries
 * (e.g. "$100.00", "A+B", "(USD)") never throw or misbehave.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds an XSS-safe DocumentFragment with <mark> elements around
 * case-insensitive matches of `query` inside `text`.
 * Uses text nodes exclusively—never innerHTML.
 */
export function createHighlightedFragment(
  text: string,
  query: string,
  enabled: boolean
): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const trimmed = query.trim();

  if (!enabled || !trimmed || !text) {
    fragment.appendChild(document.createTextNode(text));
    return fragment;
  }

  const tokens = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map(escapeRegExp);

  if (tokens.length === 0) {
    fragment.appendChild(document.createTextNode(text));
    return fragment;
  }

  const pattern = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(pattern);

  for (const part of parts) {
    if (!part) continue;
    if (pattern.test(part)) {
      const mark = document.createElement('mark');
      mark.className = 'zss-highlight';
      mark.setAttribute('part', 'highlight');
      mark.textContent = part;
      fragment.appendChild(mark);
    } else {
      fragment.appendChild(document.createTextNode(part));
    }
    pattern.lastIndex = 0;
  }

  return fragment;
}
