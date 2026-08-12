/**
 * debug-toggle.js - Handles debug mode state transitions (Force Error toggle)
 * 
 * ONE JOB ONLY:
 * - Toggles the `data-force-error` attribute and `aria-checked` state on the debug control.
 * - Does NOT perform any styling or business logic.
 */

import { domRefs } from './dom-refs.js';

export function toggleDebugErrorMode() {
  const btn = domRefs.debugToggleBtn;
  if (!btn) return;

  const currentMode = btn.getAttribute('data-force-error') === 'true';
  const newMode = !currentMode;

  btn.setAttribute('data-force-error', String(newMode));
  btn.setAttribute('aria-checked', String(newMode));

  if (domRefs.ariaLiveRegion) {
    domRefs.ariaLiveRegion.textContent = `Debug Mode: Force Error Rate is now ${newMode ? 'ENABLED' : 'DISABLED'}`;
  }
}
