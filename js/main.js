/**
 * main.js - Application Composition Root
 * 
 * ONE JOB ONLY:
 * - Imports DOM references and event handlers from single-purpose modules.
 * - Wires up top-level event listeners.
 * - Contains NO business or styling logic of its own.
 */

import { domRefs } from './dom-refs.js';
import { placeDevice, removeDevice } from './device-placement.js';
import { selectDevice } from './device-selection.js';
import { provisionSelectedDevice } from './provisioning-flow.js';
import { toggleDebugErrorMode } from './debug-toggle.js';
import { initKeyboardNav, setRovingTabindex } from './keyboard-nav.js';

function initApp() {
  console.log('[App] Initializing IoT Placement & Provisioning Tool (MVP)...');

  // 1. Floorplan grid click handler (Delegated listener)
  if (domRefs.floorplan) {
    domRefs.floorplan.addEventListener('click', (event) => {
      const slot = event.target.closest('.grid-slot');
      if (!slot) return;

      const slotId = slot.getAttribute('data-slot-id');
      const status = slot.getAttribute('data-status');

      // Set roving tabindex focus
      setRovingTabindex(slot);

      if (status === 'unplaced') {
        placeDevice(slotId);
      } else {
        selectDevice(slotId);
      }
    });
  }

  // 2. Sidebar device list click handler (Delegated listener)
  if (domRefs.deviceList) {
    domRefs.deviceList.addEventListener('click', (event) => {
      const item = event.target.closest('.device-list-item');
      if (!item) return;

      const slotId = item.getAttribute('data-slot-id');
      selectDevice(slotId);
    });
  }

  // 3. Detail Panel Actions
  if (domRefs.provisionBtn) {
    domRefs.provisionBtn.addEventListener('click', () => {
      provisionSelectedDevice();
    });
  }

  if (domRefs.removeBtn) {
    domRefs.removeBtn.addEventListener('click', () => {
      const activeSlot = domRefs.activeSlot;
      if (activeSlot) {
        const slotId = activeSlot.getAttribute('data-slot-id');
        removeDevice(slotId);
      }
    });
  }

  // 4. Debug Mode toggle handler
  if (domRefs.debugToggleBtn) {
    domRefs.debugToggleBtn.addEventListener('click', () => {
      toggleDebugErrorMode();
    });
  }

  // 5. Initialize Keyboard Navigation & Focus state
  initKeyboardNav();

  // Set default roving tabindex on first slot (X:1, Y:1)
  const firstSlot = domRefs.getSlotByCoords(1, 1);
  if (firstSlot) {
    setRovingTabindex(firstSlot);
  }

  console.log('[App] Initialized successfully. Architecture: HTML=State, CSS=Render, JS=Transitions.');
}

// Run initialization once DOM content is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
