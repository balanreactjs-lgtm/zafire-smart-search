export interface PositioningOptions {
  gap?: number;
  viewportPadding?: number;
  preferredMaxHeight?: number;
}

export type Placement = 'bottom' | 'top';

/**
 * Dynamically positions the dropdown panel relative to the search trigger.
 * - Matches trigger width while clamping inside the viewport horizontally
 * - Automatically flips above the trigger when viewport space below is tight
 * - Clamps max-height so the list remains scrollable on mobile & short viewports
 */
export function updateDropdownPosition(
  trigger: HTMLElement,
  panel: HTMLElement,
  options: PositioningOptions = {}
): Placement {
  const gap = options.gap ?? 6;
  const padding = options.viewportPadding ?? 12;
  const preferredMaxHeight = options.preferredMaxHeight ?? 380;

  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1024;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 768;

  const spaceBelow = Math.max(0, viewportHeight - rect.bottom - gap - padding);
  const spaceAbove = Math.max(0, rect.top - gap - padding);

  // Flip above when space below is tight (< 220px) and there is more room above
  const placement: Placement =
    spaceBelow < 220 && spaceAbove > spaceBelow ? 'top' : 'bottom';

  const availableHeight = placement === 'bottom' ? spaceBelow : spaceAbove;
  const maxHeight = Math.max(140, Math.min(preferredMaxHeight, availableHeight));

  const desiredWidth = Math.max(rect.width, 280);
  const clampedWidth = Math.min(desiredWidth, Math.max(240, viewportWidth - padding * 2));

  let left = rect.left;
  if (left + clampedWidth > viewportWidth - padding) {
    left = Math.max(padding, viewportWidth - padding - clampedWidth);
  }
  if (left < padding) {
    left = padding;
  }

  panel.style.position = 'fixed';
  panel.style.margin = '0';
  panel.style.left = `${Math.round(left)}px`;
  panel.style.width = `${Math.round(clampedWidth)}px`;
  panel.style.maxHeight = `${Math.round(maxHeight)}px`;

  if (placement === 'bottom') {
    panel.style.top = `${Math.round(rect.bottom + gap)}px`;
    panel.style.bottom = 'auto';
  } else {
    panel.style.top = 'auto';
    panel.style.bottom = `${Math.round(viewportHeight - rect.top + gap)}px`;
  }

  panel.dataset.placement = placement;
  return placement;
}
