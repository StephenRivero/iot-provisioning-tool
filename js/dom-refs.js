/**
 * dom-refs.js - Cached references to DOM nodes and selectors
 * 
 * ONE JOB ONLY:
 * - Queries and exposes DOM elements used across the application.
 * - Performs NO state logic, styling, or DOM mutations.
 */

export const domRefs = {
  // App Container & Debug
  appContainer: document.getElementById('app-container'),
  debugToggleBtn: document.getElementById('debug-toggle-btn'),
  ariaLiveRegion: document.getElementById('aria-live-region'),

  // Floorplan Grid
  floorplan: document.getElementById('floorplan'),
  get slots() {
    return document.querySelectorAll('.grid-slot');
  },
  get activeSlot() {
    return document.querySelector('.grid-slot[aria-selected="true"]');
  },
  getSlotByCoords: (x, y) => document.querySelector(`.grid-slot[data-x="${x}"][data-y="${y}"]`),
  getSlotById: (slotId) => document.querySelector(`.grid-slot[data-slot-id="${slotId}"]`),

  // Sidebar Device List
  deviceList: document.getElementById('device-list'),
  get deviceItems() {
    return document.querySelectorAll('.device-list-item');
  },
  getListItemBySlotId: (slotId) => document.querySelector(`.device-list-item[data-slot-id="${slotId}"]`),

  // Statistics counters
  statTotalPlaced: document.getElementById('stat-placed-count'),
  statProvisioned: document.getElementById('stat-provisioned-count'),
  statError: document.getElementById('stat-error-count'),

  // Device Detail Panel
  detailPanel: document.getElementById('detail-panel'),
  detailDeviceId: document.getElementById('detail-device-id'),
  detailDeviceType: document.getElementById('detail-device-type'),
  detailCoordinates: document.getElementById('detail-coordinates'),
  detailStatus: document.getElementById('detail-status'),
  detailTimestamp: document.getElementById('detail-timestamp'),
  detailLogMessage: document.getElementById('detail-log-message'),
  detailStatusBadge: document.getElementById('detail-status-badge'),
  
  // Actions
  provisionBtn: document.getElementById('provision-btn'),
  removeBtn: document.getElementById('remove-btn')
};
