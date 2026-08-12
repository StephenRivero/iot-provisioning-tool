/**
 * keyboard-nav.js - Roving tabindex and grid keyboard navigation
 * 
 * ONE JOB ONLY:
 * - Manages focus and roving tabindex across floorplan grid slots and list items.
 * - Keybindings:
 *   - Arrow keys (Up/Down/Left/Right): Move focus across floorplan grid cells.
 *   - Enter / Space: Trigger placement or selection on focused item.
 * - Zero styling logic (focus outline handled in CSS via :focus-visible).
 */

import { domRefs } from './dom-refs.js';
import { placeDevice } from './device-placement.js';
import { selectDevice } from './device-selection.js';

/**
 * Initialize keyboard navigation rules and event handlers.
 */
export function initKeyboardNav() {
  const floorplan = domRefs.floorplan;
  if (!floorplan) return;

  // Keydown listener on floorplan grid
  floorplan.addEventListener('keydown', handleGridKeydown);

  // Keydown listener on device sidebar list
  if (domRefs.deviceList) {
    domRefs.deviceList.addEventListener('keydown', handleListKeydown);
  }
}

/**
 * Handle Arrow key navigation inside floorplan grid (6 columns x 5 rows)
 * @param {KeyboardEvent} event 
 */
function handleGridKeydown(event) {
  const currentSlot = event.target.closest('.grid-slot');
  if (!currentSlot) return;

  const x = parseInt(currentSlot.getAttribute('data-x'), 10);
  const y = parseInt(currentSlot.getAttribute('data-y'), 10);

  let targetX = x;
  let targetY = y;
  let handled = false;

  switch (event.key) {
    case 'ArrowLeft':
      targetX = Math.max(1, x - 1);
      handled = true;
      break;
    case 'ArrowRight':
      targetX = Math.min(6, x + 1);
      handled = true;
      break;
    case 'ArrowUp':
      targetY = Math.max(1, y - 1);
      handled = true;
      break;
    case 'ArrowDown':
      targetY = Math.min(5, y + 1);
      handled = true;
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      handleSlotAction(currentSlot);
      return;
    default:
      return;
  }

  if (handled) {
    event.preventDefault();
    const targetSlot = domRefs.getSlotByCoords(targetX, targetY);
    if (targetSlot) {
      setRovingTabindex(targetSlot);
      targetSlot.focus();
    }
  }
}

/**
 * Handle keyboard action on a grid slot (Place or Select)
 * @param {HTMLElement} slot 
 */
function handleSlotAction(slot) {
  const slotId = slot.getAttribute('data-slot-id');
  const status = slot.getAttribute('data-status');

  if (status === 'unplaced') {
    placeDevice(slotId);
  } else {
    selectDevice(slotId);
  }
}

/**
 * Handle keyboard navigation inside sidebar device list
 * @param {KeyboardEvent} event 
 */
function handleListKeydown(event) {
  const currentItem = event.target.closest('.device-list-item');
  if (!currentItem) return;

  const items = Array.from(domRefs.deviceItems).filter(item => item.getAttribute('data-status') !== 'unplaced');
  const currentIndex = items.indexOf(currentItem);

  if (currentIndex === -1) return;

  let targetIndex = currentIndex;
  let handled = false;

  switch (event.key) {
    case 'ArrowUp':
      targetIndex = Math.max(0, currentIndex - 1);
      handled = true;
      break;
    case 'ArrowDown':
      targetIndex = Math.min(items.length - 1, currentIndex + 1);
      handled = true;
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      selectDevice(currentItem.getAttribute('data-slot-id'));
      return;
  }

  if (handled && items[targetIndex]) {
    event.preventDefault();
    items.forEach(item => item.setAttribute('tabindex', '-1'));
    items[targetIndex].setAttribute('tabindex', '0');
    items[targetIndex].focus();
  }
}

/**
 * Update roving tabindex so only the active slot has tabindex="0"
 * @param {HTMLElement} activeSlot 
 */
export function setRovingTabindex(activeSlot) {
  domRefs.slots.forEach(slot => slot.setAttribute('tabindex', '-1'));
  if (activeSlot) {
    activeSlot.setAttribute('tabindex', '0');
  }
}
