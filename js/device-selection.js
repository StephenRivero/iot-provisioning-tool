/**
 * device-selection.js - Handles device selection state transitions
 * 
 * ONE JOB ONLY:
 * - Updates `aria-selected` state on floorplan slots and sidebar list items.
 * - Synchronizes detail panel `data-*` bindings and text content from DOM attributes.
 * - Zero styling logic (all visual feedback is handled in styles.css via aria-selected="true").
 */

import { domRefs } from './dom-refs.js';

/**
 * Select a device slot by slot ID and update UI state attributes.
 * @param {string} slotId 
 */
export function selectDevice(slotId) {
  if (!slotId) return;

  const targetSlot = domRefs.getSlotById(slotId);
  if (!targetSlot) return;

  const status = targetSlot.getAttribute('data-status');
  if (!status || status === 'unplaced') return;

  // Deselect all slots and device items
  domRefs.slots.forEach(slot => slot.setAttribute('aria-selected', 'false'));
  domRefs.deviceItems.forEach(item => item.setAttribute('aria-selected', 'false'));

  // Select target slot and matching sidebar item
  targetSlot.setAttribute('aria-selected', 'true');
  
  const targetItem = domRefs.getListItemBySlotId(slotId);
  if (targetItem) {
    targetItem.setAttribute('aria-selected', 'true');
    targetItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Update Detail Panel bindings
  updateDetailPanel(targetSlot);
}

/**
 * Update the Detail Panel text fields and data attributes from slot attributes.
 * @param {HTMLElement} slot 
 */
export function updateDetailPanel(slot) {
  const panel = domRefs.detailPanel;
  if (!panel || !slot) return;

  const deviceId = slot.getAttribute('data-device-id') || '—';
  const deviceType = slot.getAttribute('data-device-type') || '—';
  const status = slot.getAttribute('data-status') || 'unplaced';
  const x = slot.getAttribute('data-x') || '0';
  const y = slot.getAttribute('data-y') || '0';
  const timestamp = slot.getAttribute('data-timestamp') || '—';

  // State attributes (CSS handles visibility & colors)
  panel.removeAttribute('hidden');
  panel.setAttribute('data-active-device', deviceId);
  panel.setAttribute('data-status', status);

  // Text content updates
  if (domRefs.detailDeviceId) domRefs.detailDeviceId.textContent = deviceId;
  if (domRefs.detailDeviceType) domRefs.detailDeviceType.textContent = deviceType;
  if (domRefs.detailCoordinates) domRefs.detailCoordinates.textContent = `X: ${x}, Y: ${y}`;
  if (domRefs.detailStatus) domRefs.detailStatus.textContent = status.toUpperCase();
  if (domRefs.detailTimestamp) domRefs.detailTimestamp.textContent = timestamp;
  if (domRefs.detailStatusBadge) domRefs.detailStatusBadge.textContent = status.toUpperCase();

  // Status log message update
  if (domRefs.detailLogMessage) {
    switch (status) {
      case 'placed':
        domRefs.detailLogMessage.textContent = `Device ${deviceId} placed on floor plan. Ready for provisioning.`;
        break;
      case 'provisioning':
        domRefs.detailLogMessage.textContent = `Device ${deviceId} is currently provisioning...`;
        break;
      case 'provisioned':
        domRefs.detailLogMessage.textContent = `Device ${deviceId} successfully provisioned and online.`;
        break;
      case 'error':
        domRefs.detailLogMessage.textContent = `CRITICAL: Device ${deviceId} provisioning failed. Retry available.`;
        break;
      default:
        domRefs.detailLogMessage.textContent = `Select a placed device to inspect details.`;
    }
  }

  // Live accessibility update
  if (domRefs.ariaLiveRegion) {
    domRefs.ariaLiveRegion.textContent = `Selected device ${deviceId}, status: ${status}`;
  }
}

/**
 * Clear selection and hide detail panel.
 */
export function clearSelection() {
  domRefs.slots.forEach(slot => slot.setAttribute('aria-selected', 'false'));
  domRefs.deviceItems.forEach(item => item.setAttribute('aria-selected', 'false'));
  
  if (domRefs.detailPanel) {
    domRefs.detailPanel.setAttribute('hidden', '');
    domRefs.detailPanel.setAttribute('data-active-device', '');
    domRefs.detailPanel.setAttribute('data-status', 'unplaced');
  }
}
