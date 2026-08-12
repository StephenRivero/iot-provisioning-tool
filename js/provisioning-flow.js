/**
 * provisioning-flow.js - Simulated async device provisioning workflow
 * 
 * ONE JOB ONLY:
 * - Handles the Provision button click event.
 * - Transitions device status through `provisioning` state machine steps.
 * - Runs async simulation (setTimeout ~2000ms).
 * - Mutates DOM attributes (`data-status`) on slot, list item, and detail panel.
 * - Zero inline styling, zero innerHTML templating.
 */

import { domRefs } from './dom-refs.js';
import { STATUS, ACTION, getNextState } from './state.js';
import { updateDetailPanel } from './device-selection.js';
import { updateCounters } from './device-placement.js';

/**
 * Execute provisioning flow for the currently selected device.
 */
export function provisionSelectedDevice() {
  const selectedSlot = domRefs.activeSlot;
  if (!selectedSlot) return;

  const slotId = selectedSlot.getAttribute('data-slot-id');
  const currentStatus = selectedSlot.getAttribute('data-status');

  // Validate transition to 'provisioning'
  const provisioningStatus = getNextState(currentStatus, ACTION.START_PROVISION);
  if (!provisioningStatus) {
    console.warn(`[State Machine] Cannot provision device in state ${currentStatus}`);
    return;
  }

  const deviceId = selectedSlot.getAttribute('data-device-id') || 'Device';

  // Step 1: Transition to 'provisioning' state
  setDeviceStatusAttributes(slotId, provisioningStatus);
  updateCounters();

  // Announce provisioning start
  if (domRefs.ariaLiveRegion) {
    domRefs.ariaLiveRegion.textContent = `Provisioning sequence initiated for device ${deviceId}. Please wait...`;
  }

  // Step 2: Simulated Async Provisioning Request (~2000ms delay)
  setTimeout(() => {
    // Check if device was removed/decommissioned while provisioning
    const currentSlot = domRefs.getSlotById(slotId);
    if (!currentSlot || currentSlot.getAttribute('data-status') !== STATUS.PROVISIONING) {
      return;
    }

    // Determine outcome based on Debug Force Error toggle or weighted probability
    const forceError = domRefs.debugToggleBtn && domRefs.debugToggleBtn.getAttribute('data-force-error') === 'true';
    const isSuccess = !forceError && Math.random() < 0.85;

    const action = isSuccess ? ACTION.PROVISION_SUCCESS : ACTION.PROVISION_FAIL;
    const finalStatus = getNextState(STATUS.PROVISIONING, action);

    // Step 3: Transition to final state ('provisioned' or 'error')
    setDeviceStatusAttributes(slotId, finalStatus);
    updateCounters();

    // Announce final outcome
    if (domRefs.ariaLiveRegion) {
      if (isSuccess) {
        domRefs.ariaLiveRegion.textContent = `SUCCESS: Device ${deviceId} provisioned and verified online.`;
      } else {
        domRefs.ariaLiveRegion.textContent = `ALERT: Device ${deviceId} provisioning failed. Error state active.`;
      }
    }
  }, 2000);
}

/**
 * Helper to update data-status attributes across slot, list item, and detail panel.
 * @param {string} slotId 
 * @param {string} status 
 */
function setDeviceStatusAttributes(slotId, status) {
  const slot = domRefs.getSlotById(slotId);
  const listItem = domRefs.getListItemBySlotId(slotId);

  if (slot) {
    slot.setAttribute('data-status', status);
    const deviceId = slot.getAttribute('data-device-id') || '';
    const deviceType = slot.getAttribute('data-device-type') || '';
    const x = slot.getAttribute('data-x');
    const y = slot.getAttribute('data-y');
    slot.setAttribute('aria-label', `Grid Slot (${x}, ${y}) - ${deviceId} (${deviceType}) - ${status.toUpperCase()}`);
  }

  if (listItem) {
    listItem.setAttribute('data-status', status);
    const itemStatus = listItem.querySelector('[data-bind="item-status"]');
    if (itemStatus) itemStatus.textContent = status.toUpperCase();
  }

  // If this slot is currently selected, refresh detail panel
  if (slot && slot.getAttribute('aria-selected') === 'true') {
    updateDetailPanel(slot);
  }
}
