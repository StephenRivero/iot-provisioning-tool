/**
 * device-placement.js - Handles placing and removing devices on floor plan slots
 * 
 * ONE JOB ONLY:
 * - Executes state transitions between `unplaced` and `placed` / `unplaced` (decommission).
 * - Mutates DOM attributes (`data-status`, `data-device-id`, `data-timestamp`) on pre-existing DOM elements.
 * - Updates counter statistics DOM text nodes.
 * - Zero inline styles, zero innerHTML templating.
 */

import { domRefs } from './dom-refs.js';
import { STATUS, ACTION, getNextState } from './state.js';
import { selectDevice, clearSelection } from './device-selection.js';

// Pre-defined device types catalog for realism
const DEVICE_TYPES = [
  'Gateway Hub',
  'Thermal Sensor',
  'Pressure Sensor',
  'Smart Meter',
  'Security Cam',
  'Vibration Monitor'
];

/**
 * Place a device in the specified slot ID.
 * @param {string} slotId 
 */
export function placeDevice(slotId) {
  if (!slotId) return;

  const slot = domRefs.getSlotById(slotId);
  if (!slot) return;

  const currentStatus = slot.getAttribute('data-status') || STATUS.UNPLACED;
  const nextStatus = getNextState(currentStatus, ACTION.PLACE);

  if (!nextStatus) {
    console.warn(`[State Machine] Cannot place device in slot ${slotId}: invalid transition from ${currentStatus}`);
    return;
  }

  // Derive device metadata deterministically from slot coordinates
  const x = slot.getAttribute('data-x') || '1';
  const y = slot.getAttribute('data-y') || '1';
  const typeIndex = (parseInt(x, 10) + parseInt(y, 10)) % DEVICE_TYPES.length;
  const deviceType = DEVICE_TYPES[typeIndex];
  const deviceId = `DEV-${x.padStart(2, '0')}${y.padStart(2, '0')}`;
  const timestamp = new Date().toLocaleTimeString();

  // 1. Mutate Grid Slot DOM attributes
  slot.setAttribute('data-status', nextStatus);
  slot.setAttribute('data-device-id', deviceId);
  slot.setAttribute('data-device-type', deviceType);
  slot.setAttribute('data-timestamp', timestamp);
  slot.setAttribute('aria-label', `Grid Slot (${x}, ${y}) - ${deviceId} (${deviceType}) - ${nextStatus.toUpperCase()}`);

  // Update text label inside slot marker
  const slotLabel = slot.querySelector('.marker-id-text');
  if (slotLabel) slotLabel.textContent = deviceId;

  // 2. Mutate matching Sidebar Device Item DOM attributes
  const listItem = domRefs.getListItemBySlotId(slotId);
  if (listItem) {
    listItem.setAttribute('data-status', nextStatus);
    listItem.setAttribute('data-device-id', deviceId);
    listItem.setAttribute('data-device-type', deviceType);
    listItem.setAttribute('data-timestamp', timestamp);

    const itemId = listItem.querySelector('[data-bind="item-id"]');
    const itemType = listItem.querySelector('[data-bind="item-type"]');
    const itemCoords = listItem.querySelector('[data-bind="item-coords"]');
    const itemStatus = listItem.querySelector('[data-bind="item-status"]');

    if (itemId) itemId.textContent = deviceId;
    if (itemType) itemType.textContent = deviceType;
    if (itemCoords) itemCoords.textContent = `(${x}, ${y})`;
    if (itemStatus) itemStatus.textContent = nextStatus.toUpperCase();
  }

  // 3. Update dashboard counters
  updateCounters();

  // 4. Select newly placed device
  selectDevice(slotId);

  // Live accessibility update
  if (domRefs.ariaLiveRegion) {
    domRefs.ariaLiveRegion.textContent = `Device ${deviceId} (${deviceType}) placed at X:${x}, Y:${y}.`;
  }
}

/**
 * Remove (decommission) a device from the specified slot ID.
 * @param {string} slotId 
 */
export function removeDevice(slotId) {
  if (!slotId) return;

  const slot = domRefs.getSlotById(slotId);
  if (!slot) return;

  const currentStatus = slot.getAttribute('data-status') || STATUS.UNPLACED;
  const nextStatus = getNextState(currentStatus, ACTION.REMOVE);

  if (!nextStatus) {
    console.warn(`[State Machine] Cannot remove device in slot ${slotId}: invalid transition from ${currentStatus}`);
    return;
  }

  const deviceId = slot.getAttribute('data-device-id') || 'Device';

  // 1. Reset Grid Slot attributes
  slot.setAttribute('data-status', nextStatus);
  slot.removeAttribute('data-device-id');
  slot.removeAttribute('data-device-type');
  slot.removeAttribute('data-timestamp');
  slot.setAttribute('aria-selected', 'false');

  const x = slot.getAttribute('data-x');
  const y = slot.getAttribute('data-y');
  slot.setAttribute('aria-label', `Grid Position X:${x} Y:${y} - Unplaced`);

  const slotLabel = slot.querySelector('.marker-id-text');
  if (slotLabel) slotLabel.textContent = '';

  // 2. Reset Sidebar Item attributes
  const listItem = domRefs.getListItemBySlotId(slotId);
  if (listItem) {
    listItem.setAttribute('data-status', nextStatus);
    listItem.removeAttribute('data-device-id');
    listItem.removeAttribute('data-device-type');
    listItem.removeAttribute('data-timestamp');
    listItem.setAttribute('aria-selected', 'false');
  }

  // 3. Update statistics counters
  updateCounters();

  // 4. Clear selection UI
  clearSelection();

  // Live accessibility announcement
  if (domRefs.ariaLiveRegion) {
    domRefs.ariaLiveRegion.textContent = `${deviceId} decommissioned and removed from floor plan.`;
  }
}

/**
 * Recalculate and update counter statistics in DOM
 */
export function updateCounters() {
  const placedCount = document.querySelectorAll('.grid-slot[data-status="placed"]').length;
  const provisioningCount = document.querySelectorAll('.grid-slot[data-status="provisioning"]').length;
  const provisionedCount = document.querySelectorAll('.grid-slot[data-status="provisioned"]').length;
  const errorCount = document.querySelectorAll('.grid-slot[data-status="error"]').length;

  const totalActive = placedCount + provisioningCount + provisionedCount + errorCount;

  if (domRefs.statTotalPlaced) domRefs.statTotalPlaced.textContent = String(totalActive);
  if (domRefs.statProvisioned) domRefs.statProvisioned.textContent = String(provisionedCount);
  if (domRefs.statError) domRefs.statError.textContent = String(errorCount);
}
