# Design Document

## Feature: todo-life-dashboard

---

## Overview

The todo-life-dashboard is a fully static single-page web application built with vanilla HTML, CSS, and JavaScript only. It delivers four interactive widgets — a live greeting/clock, a Pomodoro-style focus timer, a persistent to-do list, and a quick-links panel — wrapped in an "audiophile anime" glassmorphism aesthetic with light and dark mode support.

All state is stored in `localStorage`. There is no build step, no framework, no backend, and no external dependencies beyond Google Fonts. The page is deployable as-is on GitHub Pages or any static host, and functions correctly via the `file://` protocol.

**Key design constraints:**
- Single `index.html`, single `css/style.css`, single `js/app.js`
- Zero npm dependencies or build tools
- All modules live in `js/app.js` using the module-revealing / IIFE pattern
- All data persistence through `localStorage` with namespaced keys
- CSS custom properties drive the entire theming system

---

## Architecture

### High-Level Structure

```
project-root/
├── index.html          ← Single HTML entry point
├── css/
│   └── style.css       ← All styles; CSS custom properties for theming
├── js/
│   └── app.js          ← All JavaScript; module-revealing pattern
└── README.md
```

No additional directories are required. Google Fonts are loaded via a `<link>` element in `index.html`.

### JavaScript Module Architecture

`app.js` is organized as a single file with logically separated modules using the IIFE / revealing-module pattern. Each module exposes only its public API. There is no bundler — the file is loaded with a single `<script defer src="js/app.js"></script>` tag.

```
app.js
├── StorageModule     ← Thin wrapper around localStorage (safe reads/writes)
├── ThemeModule       ← Light/dark toggle; reads/writes theme preference
├── GreetingModule    ← Clock tick, date format, greeting logic, name display
├── TimerModule       ← Pomodoro countdown state machine
├── TodoModule        ← Task CRUD, duplicate detection, render
├── QuickLinksModule  ← Link CRUD, URL validation, render
├── ToastModule       ← Single-instance toast queue with fade animation
└── App.init()        ← Bootstrap: restore state, wire events, start clock
```

Module dependency direction (no cycles):

```
App.init()
  ├── StorageModule       (no deps)
  ├── ThemeModule         (→ StorageModule)
  ├── GreetingModule      (→ StorageModule)
  ├── TimerModule         (no deps beyond DOM)
  ├── TodoModule          (→ StorageModule, ToastModule)
  ├── QuickLinksModule    (→ StorageModule, ToastModule)
  └── ToastModule         (no deps)
```

### Event Handling Pattern

All DOM event listeners are registered in `App.init()` or within the relevant module's `init()`  function, using `addEventListener`. Event delegation is used for dynamic list items (tasks, links) — a single listener on the container catches clicks and identifies the target via `data-*` attributes.

```javascript
// Example: event delegation for task actions
todoListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.closest('[data-id]').dataset.id;
  const action = btn.dataset.action;
  TodoModule.handleAction(action, id);
});
```

---

## Components and Interfaces

### StorageModule

Thin, safe wrapper around `localStorage`. All other modules call this — never `localStorage` directly — so that error handling is centralized.

```javascript
const StorageModule = (() => {
  const get = (key, fallback = null) => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  };

  const set = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      ToastModule.show('データを保存できませんでした。', 'error');
      return false;
    }
  };

  const remove = (key) => {
    try { localStorage.removeItem(key); } catch { /* silent */ }
  };

  return { get, set, remove };
})();
```

### ThemeModule

```javascript
const ThemeModule = (() => {
  const KEY = 'dashboard_theme';            // 'light' | 'dark'

  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
  };

  const toggle = () => {
    const current = document.documentElement.dataset.theme;
    const next = current === 'dark' ? 'light' : 'dark';
    apply(next);
    StorageModule.set(KEY, next);
  };

  const init = () => {
    const saved = StorageModule.get(KEY, 'light');
    apply(saved);
  };

  return { init, toggle };
})();
```

### GreetingModule

```javascript
const GreetingModule = (() => {
  // Pure functions (unit/property testable)
  const getGreeting = (hour) => { /* returns Japanese greeting string */ };
  const formatDate  = (date)  => { /* returns "Weekday, DD Month YYYY" */ };
  const formatTime  = (date)  => { /* returns "HH:MM:SS" */ };
  const buildGreetingText = (hour, name) => { /* greeting + optional name */ };

  const tick  = () => { /* update DOM every second */ };
  const init  = () => { /* read name, start setInterval(tick, 1000) */ };
  const setName = (name) => { /* validate, persist, re-render */ };

  return { init, setName, getGreeting, formatDate, buildGreetingText };
})();
```

### TimerModule

State machine with four states: `idle`, `running`, `paused`, `done`.

```javascript
const TimerModule = (() => {
  const TOTAL_SECONDS = 25 * 60;
  let state = 'idle';      // 'idle' | 'running' | 'paused' | 'done'
  let remaining = TOTAL_SECONDS;
  let intervalId = null;

  // Pure helper
  const formatTime = (seconds) => { /* returns "MM:SS" */ };

  const start  = () => { /* transition idle/paused → running */ };
  const stop   = () => { /* transition running → paused    */ };
  const reset  = () => { /* any state → idle, remaining = TOTAL */ };
  const tick   = () => { /* decrement, update DOM, check done  */ };
  const init   = () => { /* render initial 25:00, wire buttons */ };

  return { init, formatTime };
})();
```

### TodoModule

```javascript
const TodoModule = (() => {
  const KEY = 'dashboard_todos';
  let tasks = [];   // Task[]

  // Pure helpers
  const isDuplicate   = (tasks, text) => { /* trimmed case-insensitive match */ };
  const createTask    = (text) => { /* returns new Task object */ };

  // CRUD
  const addTask    = (text) => { /* validate, check dup, push, persist, render */ };
  const editTask   = (id, text) => { /* find, update, persist, render */ };
  const toggleTask = (id) => { /* flip completed, persist, render */ };
  const deleteTask = (id) => { /* filter out, persist, render */ };
  const render     = () => { /* full re-render of task list */ };
  const init       = () => { /* load from storage, render, wire events */ };

  return { init, addTask, editTask, toggleTask, deleteTask, isDuplicate, createTask };
})();
```

### QuickLinksModule

```javascript
const QuickLinksModule = (() => {
  const KEY = 'dashboard_links';
  const MAX_LINKS = 20;
  let links = [];   // Link[]

  // Pure validation
  const validateLink = (label, url) => { /* returns null or error string */ };

  // CRUD
  const saveLink   = (label, url) => { /* validate, check limit, push, persist, render */ };
  const removeLink = (id) => { /* filter out, persist, render */ };
  const render     = () => { /* full re-render of pill buttons */ };
  const init       = () => { /* load from storage, render, wire events */ };

  return { init, saveLink, removeLink, validateLink };
})();
```

### ToastModule

Single-instance toast — only one toast visible at a time. If a new toast is triggered while one is showing, the timer resets (per Requirement 9.3).

```javascript
const ToastModule = (() => {
  let hideTimeout = null;

  const show = (message, type = 'info', duration = 3000) => {
    // clear pending hide, update text, reset fade animation, restart timer
  };

  return { show };
})();
```

### App.init()

```javascript
const App = (() => {
  const init = () => {
    ThemeModule.init();
    GreetingModule.init();
    TimerModule.init();
    TodoModule.init();
    QuickLinksModule.init();
    // wire theme toggle button
    document.getElementById('theme-toggle')
      .addEventListener('click', ThemeModule.toggle);
  };
  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
```

---

## Data Models

### Task

```javascript
/**
 * @typedef {Object} Task
 * @property {string}  id        - Unique identifier (crypto.randomUUID() or Date.now().toString())
 * @property {string}  text      - Task description (non-empty, trimmed)
 * @property {boolean} completed - Completion state; false on creation
 * @property {number}  createdAt - Unix timestamp (ms) at creation
 */
```

localStorage key: `"dashboard_todos"` — stored as a JSON array of Task objects.

### Link

```javascript
/**
 * @typedef {Object} Link
 * @property {string} id        - Unique identifier
 * @property {string} label     - Display label (1–50 chars)
 * @property {string} url       - Full URL; must start with http:// or https:// (1–2048 chars)
 * @property {number} createdAt - Unix timestamp (ms) at creation
 */
```

localStorage key: `"dashboard_links"` — stored as a JSON array of Link objects.

### localStorage Key Registry

| Key                    | Type             | Description                         |
|------------------------|------------------|-------------------------------------|
| `dashboard_todos`      | `Task[]`         | Persisted task list                 |
| `dashboard_links`      | `Link[]`         | Persisted quick links               |
| `dashboard_user_name`  | `string`         | Custom display name (1–50 chars)    |
| `dashboard_theme`      | `"light"\|"dark"` | Active theme preference             |

All keys share the `dashboard_` namespace prefix to avoid collisions with other apps on the same origin.

---

## HTML Structure

`index.html` layout overview (simplified):

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <!-- meta, Google Fonts link, stylesheet link -->
</head>
<body>
  <!-- Decorative SVG background element (opacity ≤ 0.15) -->
  <div class="bg-decoration" aria-hidden="true"></div>

  <!-- Theme toggle (top-right corner, 44×44px min target) -->
  <button id="theme-toggle" aria-label="Toggle dark mode" class="theme-toggle">☀️</button>

  <main class="dashboard-grid">

    <!-- Widget 1: Greeting / Clock -->
    <section class="card widget-greeting" aria-label="Greeting and clock">
      <span class="label-jp" aria-hidden="true">ご挨拶</span>
      <div id="greeting-text" class="greeting-text"></div>
      <div id="clock-time"    class="clock-time"></div>
      <div id="clock-date"    class="clock-date"></div>
      <div class="name-form">
        <input id="name-input" type="text" maxlength="50" placeholder="Your name…" aria-label="Display name">
        <button id="name-save">保存</button>
      </div>
    </section>

    <!-- Widget 2: Focus Timer -->
    <section class="card widget-timer" aria-label="Focus timer">
      <span class="label-jp" aria-hidden="true">集中</span>
      <h2 class="widget-heading">Focus Timer</h2>
      <div id="timer-display" class="timer-display">25:00</div>
      <div class="timer-controls">
        <button id="timer-start">Start</button>
        <button id="timer-stop">Stop</button>
        <button id="timer-reset">Reset</button>
      </div>
    </section>

    <!-- Widget 3: To-Do List -->
    <section class="card widget-todo" aria-label="To-do list">
      <span class="label-jp" aria-hidden="true">タスク</span>
      <h2 class="widget-heading">Tasks</h2>
      <div class="todo-input-row">
        <input id="todo-input" type="text" placeholder="Add a task…" aria-label="New task">
        <button id="todo-add">追加</button>
      </div>
      <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
    </section>

    <!-- Widget 4: Quick Links -->
    <section class="card widget-links" aria-label="Quick links">
      <span class="label-jp" aria-hidden="true">リンク</span>
      <h2 class="widget-heading">Quick Links</h2>
      <div class="links-input-group">
        <input id="link-label" type="text"  maxlength="50"   placeholder="Label"  aria-label="Link label">
        <input id="link-url"   type="url"   maxlength="2048" placeholder="https://…" aria-label="Link URL">
        <button id="link-add">追加</button>
      </div>
      <div id="links-list" class="links-list"></div>
    </section>

  </main>

  <!-- Toast notification (single instance) -->
  <div id="toast" class="toast" role="status" aria-live="polite" aria-atomic="true"></div>

  <script defer src="js/app.js"></script>
</body>
</html>
```

Task list item template (rendered by JavaScript, not in static HTML):

```html
<li class="todo-item" data-id="{{id}}">
  <button data-action="toggle" aria-label="Toggle complete" class="btn-toggle">
    <!-- checkbox icon -->
  </button>
  <span class="todo-text">{{text}}</span>
  <button data-action="edit"   aria-label="Edit task"    class="btn-edit">✏️</button>
  <button data-action="delete" aria-label="Delete task"  class="btn-delete">✕</button>
</li>
```

Quick link pill template:

```html
<div class="link-pill" data-id="{{id}}">
  <a href="{{url}}" target="_blank" rel="noopener noreferrer">{{label}}</a>
  <button data-action="remove" aria-label="Remove link">✕</button>
</div>
```

---

## CSS Architecture

### Design Decisions

All theming is done with CSS custom properties on `:root` and overridden via `[data-theme="dark"]` on `<html>`. JavaScript sets `document.documentElement.dataset.theme` to toggle themes — zero inline styles for theming.

Glassmorphism cards use `backdrop-filter: blur()`. This is compositor-accelerated and does not trigger layout.

Animations (`pulse` on timer, `fadeIn`/`fadeOut` on toast) use only `opacity` and `transform` — compositor-accelerated, safe for 60fps.

### CSS Custom Properties

```css
/* css/style.css */

:root {
  /* ── Fonts ── */
  --font-display: 'Cormorant Garamond', 'DM Serif Display', serif;
  --font-body:    'Inter', 'Nunito', sans-serif;

  /* ── Light Mode Palette ── */
  --color-bg-start:   hsl(260, 60%, 88%);   /* lavender  */
  --color-bg-mid:     hsl(345, 60%, 88%);   /* blush pink */
  --color-bg-end:     hsl(0,   0%,  97%);   /* off-white  */

  --color-card-bg:    hsla(0, 0%, 100%, 0.55);
  --color-card-border:hsla(0, 0%, 100%, 0.40);
  --color-card-shadow:hsla(0, 0%, 0%,   0.08);

  --color-text-primary:   hsl(240, 15%, 20%);
  --color-text-secondary: hsl(240, 10%, 45%);
  --color-text-muted:     hsl(240,  8%, 65%);

  --color-accent-gold:    hsl(45, 50%, 58%);   /* muted gold */
  --color-accent-pink:    hsl(340, 55%, 72%);  /* blush pink */

  /* ── Glassmorphism ── */
  --card-blur:        12px;
  --card-opacity:     0.55;

  /* ── Transitions ── */
  --transition-fast:  150ms ease;
  --transition-base:  300ms ease;
  --transition-slow:  400ms ease;

  /* ── Spacing scale ── */
  --space-xs:  0.25rem;
  --space-sm:  0.5rem;
  --space-md:  1rem;
  --space-lg:  1.5rem;
  --space-xl:  2rem;

  /* ── Typography ── */
  --font-size-label-jp: 11px;
  --font-size-timer:    3.5rem;   /* ≥ 48px */
}

[data-theme="dark"] {
  --color-bg-start:   hsl(228, 40%, 10%);   /* deep navy  */
  --color-bg-mid:     hsl(235, 38%, 12%);
  --color-bg-end:     hsl(240, 35%, 9%);

  --color-card-bg:    hsla(230, 30%, 20%, 0.15);
  --color-card-border:hsla(230, 30%, 60%, 0.20);
  --color-card-shadow:hsla(0, 0%, 0%, 0.30);

  --color-text-primary:   hsl(0, 0%, 95%);
  --color-text-secondary: hsl(0, 0%, 75%);
  --color-text-muted:     hsl(0, 0%, 55%);

  --color-accent-gold:    hsl(44, 55%, 60%);   /* muted gold */
  --color-accent-pink:    hsl(335, 75%, 62%);  /* neon-pink  */

  --card-blur:     16px;
  --card-opacity:  0.15;
}
```

### Layout

```css
body {
  background: linear-gradient(135deg,
    var(--color-bg-start),
    var(--color-bg-mid) 50%,
    var(--color-bg-end));
  min-height: 100vh;
  font-family: var(--font-body);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-lg);
  padding: var(--space-xl);
  max-width: 1200px;
  margin: 0 auto;
}
```

### Glassmorphism Card

```css
.card {
  background:    var(--color-card-bg);
  backdrop-filter: blur(var(--card-blur));
  -webkit-backdrop-filter: blur(var(--card-blur));
  border: 1px solid var(--color-card-border);
  box-shadow: 0 4px 24px var(--color-card-shadow);
  border-radius: 16px;
  padding: var(--space-lg);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px var(--color-card-shadow);
}
```

### Animations

```css
/* Timer pulse — synced to JS tick via class toggle */
@keyframes pulse {
  0%, 100% { opacity: 1;    transform: scale(1);    }
  50%       { opacity: 0.7; transform: scale(1.03); }
}
.timer-display.is-running {
  animation: pulse 1s ease-in-out infinite;
}

/* Toast fade */
@keyframes toastFadeIn  { from { opacity: 0; transform: translateY(8px); }
                          to   { opacity: 1; transform: translateY(0);   } }
@keyframes toastFadeOut { from { opacity: 1; } to { opacity: 0; } }

.toast.show { animation: toastFadeIn  0.3s ease forwards; }
.toast.hide { animation: toastFadeOut 0.3s ease forwards; }
```

### Japanese Decorative Labels

```css
.label-jp {
  display: block;
  font-size: var(--font-size-label-jp);   /* 11px, within 10–13px range */
  font-weight: 400;
  color: var(--color-accent-gold);
  letter-spacing: 0.1em;
  margin-bottom: 5px;   /* within 4–8px gap */
  font-family: var(--font-body);
}
/* Heading always heavier than label */
.widget-heading {
  font-family: var(--font-display);
  font-weight: 600;
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The following properties are derived from the prework analysis. They target the pure-function logic layer of the app (formatters, validators, state mutations) and are suitable for property-based testing. Infrastructure, visual/aesthetic, and DOM-interaction requirements are covered by example tests and smoke tests instead.

**Property Reflection (redundancy elimination):**

Before writing final properties, the following were considered for consolidation:
- "Task addition grows list" and "Task addition round-trip" — distinct properties (one checks length, one checks content retrieval), but the round-trip subsumes the list-growth check since finding the task in storage implies it was added. Consolidated into one round-trip property.
- "editTask persists" and "toggleTask round-trips" — different operations, kept separate.
- "deleteTask removes from list" and "removeLink removes from list" — same pattern applied to different data types; kept as two separate properties.
- "greeting hour mapping" (5.3–5.6) and "buildGreetingText name append" (5.7) — testing different logical paths, kept separate.
- "validateLink" (10.8) and "max link limit" (10.9) — different validation axes, kept separate.

---

### Property 1: Date Formatting Correctness

*For any* `Date` object, `GreetingModule.formatDate(date)` SHALL return a string matching the pattern `"Weekday, DD Month YYYY"` with no abbreviations — i.e., matching the regex `/^[A-Za-z]+, \d{2} [A-Za-z]+ \d{4}$/`.

**Validates: Requirements 5.2**

---

### Property 2: Greeting Hour Mapping

*For any* integer hour in [0, 23], `GreetingModule.getGreeting(hour)` SHALL return:
- `"おはよう"` when hour ∈ [5, 11]
- `"こんにちは"` when hour ∈ [12, 17]
- `"こんばんは"` when hour ∈ [18, 23] or hour ∈ [0, 4]

**Validates: Requirements 5.3, 5.4, 5.5, 5.6**

---

### Property 3: Greeting Name Append

*For any* non-empty, non-whitespace-only name string of 1–50 characters, `GreetingModule.buildGreetingText(hour, name)` SHALL contain the substring `", " + name.trim()`.

*For any* string that is empty or composed entirely of whitespace, `GreetingModule.buildGreetingText(hour, name)` SHALL NOT contain a comma character.

**Validates: Requirements 5.7, 5.8**

---

### Property 4: Timer Format

*For any* integer `seconds` in [0, 1499] (0:00 to 24:59), `TimerModule.formatTime(seconds)` SHALL return a string matching `/^\d{2}:\d{2}$/` where the minutes component equals `Math.floor(seconds / 60)` and the seconds component equals `seconds % 60`, both zero-padded to 2 digits.

**Validates: Requirements 7.7**

---

### Property 5: Name Persistence Round-Trip

*For any* name string of 1–50 non-whitespace characters, calling `GreetingModule.setName(name)` followed by `StorageModule.get("dashboard_user_name")` SHALL return the trimmed name string.

**Validates: Requirements 6.2**

---

### Property 6: Name Validation Rejects Oversized Input

*For any* string with `.length > 50`, the name-save handler SHALL NOT write to `localStorage` under `"dashboard_user_name"` and SHALL trigger a Toast notification.

**Validates: Requirements 6.5**

---

### Property 7: Task Addition Round-Trip

*For any* non-empty, non-whitespace-only string `text`, calling `TodoModule.addTask(text)` SHALL result in `TodoModule.getTasks()` containing exactly one additional task whose `.text` equals `text.trim()` and whose `.completed` is `false`. The persisted value in `localStorage["dashboard_todos"]` SHALL also contain this task.

**Validates: Requirements 8.2**

---

### Property 8: Task Edit Persistence

*For any* existing task with `id` and *for any* non-empty replacement text `newText`, calling `TodoModule.editTask(id, newText)` SHALL result in `TodoModule.getTasks()` containing a task with the same `id` and `.text === newText.trim()`. The persisted `localStorage` value SHALL reflect the update.

**Validates: Requirements 8.4**

---

### Property 9: Completion Toggle Round-Trip

*For any* task, calling `TodoModule.toggleTask(id)` twice in succession SHALL result in the task's `.completed` value being equal to its original value (idempotent round-trip). Calling it once SHALL flip `.completed`.

**Validates: Requirements 8.5**

---

### Property 10: Task Deletion Removes Item

*For any* non-empty task list, calling `TodoModule.deleteTask(id)` SHALL result in `TodoModule.getTasks()` containing no task with that `id`, and the `localStorage` value SHALL reflect the removal.

**Validates: Requirements 8.6**

---

### Property 11: Duplicate Detection

*For any* existing incomplete task with text `t`, `TodoModule.isDuplicate(tasks, s)` SHALL return `true` for *any* string `s` where `s.trim().toLowerCase() === t.trim().toLowerCase()`, and `false` for strings that do not match any incomplete task.

**Validates: Requirements 9.1**

---

### Property 12: Link Persistence Round-Trip

*For any* valid `{label, url}` pair (label 1–50 chars, url starting with `http://` or `https://` and ≤ 2048 chars), calling `QuickLinksModule.saveLink(label, url)` SHALL result in `QuickLinksModule.getLinks()` containing a link with matching `label` and `url`. The `localStorage` value SHALL reflect the addition.

**Validates: Requirements 10.2**

---

### Property 13: Link Deletion Removes Item

*For any* non-empty links list, calling `QuickLinksModule.removeLink(id)` SHALL result in `QuickLinksModule.getLinks()` containing no link with that `id`, and the `localStorage` value SHALL reflect the removal.

**Validates: Requirements 10.5**

---

### Property 14: Link Validation Rejects Invalid Inputs

*For any* combination where label is empty, label.length > 50, url is empty, or url does not start with `http://` or `https://`, `QuickLinksModule.validateLink(label, url)` SHALL return a non-null, non-empty error string describing the specific failure, and SHALL NOT write to `localStorage`.

**Validates: Requirements 10.8**

---

### Property 15: Quick Links Maximum Limit Invariant

*For any* links array of length 20, calling `QuickLinksModule.saveLink(label, url)` SHALL return an error, trigger a Toast, and leave `QuickLinksModule.getLinks().length === 20`.

**Validates: Requirements 10.9**

---

## Error Handling

### localStorage Unavailability

`StorageModule.get()` wraps all reads in `try/catch`. If `localStorage` throws (e.g., in a private-browsing context with storage blocked, or if quota is exceeded on write), the module:
- For reads: returns the specified `fallback` value (null, empty array, or `'light'` for theme)
- For writes: calls `ToastModule.show()` with an error message and returns `false`

This ensures the app always renders with safe defaults (empty lists, light theme, no name) and never surfaces an unhandled exception to the user (Requirements 11.3, 11.4).

### Input Validation

All user input is validated before any state mutation or storage write:

| Input             | Validation                                                              | Error response       |
|-------------------|-------------------------------------------------------------------------|----------------------|
| Task text         | Trimmed length > 0; case-insensitive duplicate check vs incomplete tasks | Toast (3s)           |
| Name              | Length ≤ 50 after trim; empty/whitespace clears stored name             | Toast (3s) if > 50   |
| Link label        | 1–50 chars (trimmed)                                                    | Toast (5s)           |
| Link URL          | 1–2048 chars; must start with `http://` or `https://`                  | Toast (5s)           |
| Link count        | Collection size must be < 20 before adding                              | Toast (5s)           |

### Timer Edge Cases

- Calling `start()` while already running is a no-op (guarded by state check).
- Calling `stop()` while idle/paused is a no-op.
- At `00:00` the interval is cleared within one tick cycle (≤ 1 second).
- `reset()` clears any active interval unconditionally before restoring state.

### Toast Collision

If `ToastModule.show()` is called while a toast is already visible, `clearTimeout` cancels the pending hide timer and the visibility timer is restarted from the beginning. No second toast element is created (Requirement 9.3).

---

## Testing Strategy

### PBT Applicability Assessment

This feature has a pure-function layer (formatters, validators, state mutations in Storage/Todo/Links/Greeting modules) that is well-suited for property-based testing. The DOM-interaction layer, visual requirements, and browser-compatibility checks are not suitable for PBT and are covered by example tests and manual smoke checks instead.

### Dual Testing Approach

**Property-Based Tests** (cover Properties 1–15 above):
- Library: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, browser-compatible, no build tools required — can be loaded from CDN in a test HTML page)
- Minimum 100 iterations per property
- Each test tagged with: `// Feature: todo-life-dashboard, Property N: <property title>`
- Pure functions are extracted from each module and tested in isolation

**Example-Based Unit Tests**:
- Timer state machine transitions (start/stop/reset sequences, specific boundary at 00:00)
- StorageModule behavior with a mocked `localStorage` (unavailable, write failure)
- GreetingModule name setting with empty and whitespace-only input
- ThemeModule toggle and restoration on load
- Toast collision behavior (second show resets timer)
- Quick links open in new tab with correct `rel` attribute

**Smoke / Manual Checks**:
- Visual rendering in Chrome, Firefox, Edge, Safari (glassmorphism, fonts, colors, animations)
- Dark mode palette compliance (HSL ranges per Requirements 4.1–4.3)
- Decorative Japanese labels present and styled correctly
- Timer pulse animation visible during countdown
- Page functions correctly via `file://` protocol
- 60fps animation performance (DevTools Performance panel)

### Property Test Configuration

```javascript
// Example: Property 2 — Greeting Hour Mapping
// Feature: todo-life-dashboard, Property 2: Greeting Hour Mapping
fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    const greeting = GreetingModule.getGreeting(hour);
    if (hour >= 5  && hour <= 11) return greeting === 'おはよう';
    if (hour >= 12 && hour <= 17) return greeting === 'こんにちは';
    return greeting === 'こんばんは';  // 0–4 and 18–23
  }),
  { numRuns: 100 }
);
```

```javascript
// Example: Property 4 — Timer Format
// Feature: todo-life-dashboard, Property 4: Timer Format
fc.assert(
  fc.property(fc.integer({ min: 0, max: 1499 }), (seconds) => {
    const result = TimerModule.formatTime(seconds);
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return result === `${mm}:${ss}`;
  }),
  { numRuns: 100 }
);
```

```javascript
// Example: Property 11 — Duplicate Detection
// Feature: todo-life-dashboard, Property 11: Duplicate Detection
fc.assert(
  fc.property(
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    (baseText, variant) => {
      // Only test case where variant trims to same string as baseText
      // Use metamorphic: if same normalized, should be dup; if different, should not
      const tasks = [TodoModule.createTask(baseText)];
      const normalized = baseText.trim().toLowerCase();
      const variantNormalized = variant.trim().toLowerCase();
      const expected = variantNormalized === normalized;
      return TodoModule.isDuplicate(tasks, variant) === expected;
    }
  ),
  { numRuns: 100 }
);
```

Property tests are run in a dedicated `test/index.html` file that loads `fast-check` from CDN and imports the pure-function exports from `app.js` (or a separate pure-functions module if needed for testability).
