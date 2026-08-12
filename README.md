# IoT Placement & Provisioning Tool (MVP)

A browser-based IoT device placement and provisioning simulator.
---

## 🏛️ Architectural Philosophy & Proof of Execution

This project is built to demonstrate a strict front-end design philosophy: **The DOM is the Single Source of Truth.**

| Architectural Pillar | Rule | How It Is Implemented |
| :--- | :--- | :--- |
| **HTML IS State** | Page structure IS the state. No shadow state objects in JS memory duplicating DOM state. | All state is held directly in HTML attributes (`data-status`, `aria-selected`, `data-x`, `data-y`, `hidden`). All 30 grid slots and sidebar items exist in the DOM from initial page load. |
| **CSS IS Render** | CSS is a pure function of HTML attributes. Zero inline styles set from JS (`.style` is strictly banned). | `styles.css` handles 100% of visual variations (colors, icons via `::after`, pulse animations, layout shifts, grid coordinates) using attribute selectors `[data-status="..."]`, `[aria-selected="true"]`, `[data-x="..."]`, etc. |
| **JS IS Transition Only** | JavaScript ONLY handles state transitions — it never decides how something looks. | JS reads DOM attributes, passes them to a pure Finite State Machine (`js/state.js`), and mutates attributes on existing DOM elements. Zero `innerHTML` string injection, zero `.style` calls. |

---

## 📁 File Structure & Single-Responsibility Breakdown

```
iot-provisioning-tool/
├── index.html          # Pre-rendered DOM containing all grid slots, list items, and detail panel states
├── styles.css          # Pure attribute-driven CSS system (100% visual rendering logic)
├── README.md           # Architecture proof & execution documentation
└── js/
    ├── state.js            # Pure Finite State Machine (no DOM access). Validates legal transitions.
    ├── dom-refs.js         # Cached references to DOM nodes and selectors.
    ├── device-placement.js # Mutates DOM attributes for placing and decommissioning devices.
    ├── device-selection.js # Toggles aria-selected and synchronizes detail panel text & data attributes.
    ├── provisioning-flow.js # Async simulation (~2s delay) that updates data-status attributes.
    ├── keyboard-nav.js     # Roving tabindex and grid keyboard navigation (Arrow keys + Enter/Space).
    ├── debug-toggle.js     # Toggles data-force-error attribute for testing provision failure states.
    └── main.js             # Thin composition root: imports modules and attaches event listeners only.
```

---

## ⚡ Key Architectural Features & Guarantees

1. **Zero `.style` Mutations**: A search for `.style.` across the entire JS codebase returns **0 matches**.
2. **Zero `innerHTML` String Injections**: No dynamic HTML strings or component templates are parsed at runtime. All DOM elements exist on load; JS only updates `textContent` or `setAttribute()`.
3. **No Build Step Required**: Runs natively in any modern browser via native ES Modules (`<script type="module" src="js/main.js">`).
4. **Accessible by Structure**: Keyboard operable out of the box with roving `tabindex="0"`, `role="grid"`, `aria-selected`, and an `aria-live="polite"` region for screen readers.

---

## 🚀 How to Run

### Method 1: Direct File Access
Simply double-click `index.html` or open it directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Method 2: Trivial Static Server
Using any simple static server:
```bash
# Using Python
python3 -m http.server 8000

# Or using Node static server
npx serve .
```
Then navigate to `http://localhost:8000`.

---

## 🎮 How to Use the Simulator

1. **Place a Device**: Click any empty grid slot `(1,1)` through `(6,5)` on the floor plan, or focus with **Arrow Keys** and press **Enter/Space**.
2. **Inspect a Device**: Click any placed device marker or sidebar device card to open the **Device Telemetry** panel.
3. **Provision a Device**: Click **Provision Device** (or press Enter). The device transitions to `provisioning` (glowing pulse animation), then after ~2 seconds resolves to `provisioned` (emerald green checkmark) or `error` (crimson warning).
4. **Force Error Rate**: Toggle **Simulate Error Rate** in the top header to `FORCE ERROR` to test failure handling and retry workflows.
