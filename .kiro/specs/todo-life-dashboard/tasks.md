# Implementation Plan: Todo Life Dashboard

## Overview

Build a fully static single-page dashboard from scratch using only HTML, CSS, and vanilla JavaScript. The app delivers four widgets (greeting/clock, focus timer, to-do list, quick links) with glassmorphism styling, light/dark theming, and full localStorage persistence. All code lives in three files: `index.html`, `css/style.css`, and `js/app.js`.

## Tasks

- [x] 1. Create project folder structure and scaffold empty files
  - Create `index.html` at the project root
  - Create `css/` directory and `css/style.css`
  - Create `js/` directory and `js/app.js`
  - _Requirements: 1.1_

- [x] 2. Build `index.html` — document head and global scaffold
  - [x] 2.1 Write the HTML `<head>` with meta tags, Google Fonts link (Cormorant Garamond + Inter), and links to `css/style.css` and `js/app.js` (defer)
    - Set `lang="en"` and `data-theme="light"` on `<html>`
    - Include `<meta name="viewport">` for responsive layout
    - _Requirements: 1.1, 1.3, 3.4_
  - [x] 2.2 Add the `<body>` scaffold: decorative SVG background element (`aria-hidden`), theme-toggle button (`id="theme-toggle"`, min 44×44px), `<main class="dashboard-grid">`, and toast `<div id="toast">`
    - Ensure all interactive elements have `aria-label` attributes
    - _Requirements: 4.4, 3.6, 9.2_

- [x] 3. Build all four widget sections inside `index.html`
  - [x] 3.1 Add the Greeting widget section (`class="card widget-greeting"`) with Japanese label `ご挨拶`, `#greeting-text`, `#clock-time`, `#clock-date`, name input (`#name-input`, `maxlength="50"`), and save button (`#name-save`)
    - _Requirements: 5.1, 5.2, 5.3–5.6, 5.7, 5.8, 5.9, 6.1_
  - [x] 3.2 Add the Focus Timer section (`class="card widget-timer"`) with label `集中`, `<h2>` heading, `#timer-display` (`25:00` default text), and Start/Stop/Reset buttons
    - _Requirements: 7.1, 7.7, 7.8_
  - [x] 3.3 Add the To-Do List section (`class="card widget-todo"`) with label `タスク`, `<h2>` heading, `#todo-input`, `#todo-add` button, and `<ul id="todo-list" aria-live="polite">`
    - _Requirements: 8.1, 8.7_
  - [x] 3.4 Add the Quick Links section (`class="card widget-links"`) with label `リンク`, `<h2>` heading, `#link-label` input (`maxlength="50"`), `#link-url` input (`maxlength="2048"`), `#link-add` button, and `<div id="links-list">`
    - _Requirements: 10.1, 10.7_

- [x] 4. Build `css/style.css` — CSS custom properties and base reset
  - [x] 4.1 Define all `:root` custom properties for light mode: background gradient colors, card glassmorphism values, text colors, gold/pink accent colors, font variables, spacing scale, transition durations, and `--font-size-timer: 3.5rem`
    - Light mode background: 135° gradient lavender → blush pink → off-white
    - Accent gold: HSL 45, 50%, 58% (within hue 40–50°, sat ≤ 60%, lightness 50–70%)
    - _Requirements: 3.1, 3.3, 3.4, 3.5, 3.7_
  - [x] 4.2 Define `[data-theme="dark"]` overrides: deep navy gradient (HSL 228, base lightness 8–15%), card bg opacity 0.10–0.20, blur 12–20px, neon-pink (HSL 335, 75%, 62%) and muted gold accents, light text colors
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 5. Build `css/style.css` — layout, glassmorphism cards, and typography
  - [x] 5.1 Write `body` styles: gradient background using CSS vars, `min-height: 100vh`, font-family, and `.dashboard-grid` CSS Grid layout (`repeat(auto-fit, minmax(300px, 1fr))`, gap, max-width 1200px, centered)
    - _Requirements: 3.1, 12.1_
  - [x] 5.2 Write `.card` glassmorphism styles: `backdrop-filter: blur(var(--card-blur))`, `-webkit-backdrop-filter`, semi-transparent bg, 1px solid border, `box-shadow: 0 4px 24px`, `border-radius: 16px`, hover `transform: translateY(-2px)` transition
    - All transitions use `transform` and `opacity` only (compositor-accelerated)
    - _Requirements: 3.2, 3.7, 12.4_
  - [x] 5.3 Write typography styles: `.label-jp` (font-size 11px, gold color, `letter-spacing`, margin-bottom 5px), `.widget-heading` (display font, font-weight 600), `.greeting-text` (large display font), `.clock-time` (large, `var(--font-size-timer)` or larger), `.clock-date` (secondary color)
    - _Requirements: 3.3, 3.4, 5.9, 7.7_

- [x] 6. Build `css/style.css` — widget-specific styles, animations, and responsive layout
  - [x] 6.1 Write `.theme-toggle` styles: fixed top-right position, `min-width: 44px; min-height: 44px`, sufficient contrast, smooth transition; write `.bg-decoration` styles: `opacity ≤ 0.15`, `pointer-events: none`
    - _Requirements: 3.6, 4.4_
  - [x] 6.2 Write timer styles: `.timer-display` with `font-size: var(--font-size-timer)`, `.timer-controls` button layout; write `@keyframes pulse` (opacity 1→0.7→1, scale 1→1.03→1 over 1s) and `.timer-display.is-running { animation: pulse 1s ease-in-out infinite }`
    - _Requirements: 7.5, 7.7_
  - [x] 6.3 Write to-do list styles: `.todo-item` flex row, `.btn-toggle`/`.btn-edit`/`.btn-delete` buttons, `.todo-text.completed` strikethrough + `opacity: 0.5` with `transition: opacity 300ms`; write `.todo-input-row` layout
    - _Requirements: 8.5_
  - [x] 6.4 Write quick links styles: `.link-pill` pill-shaped button styling (border-radius, padding, accent color border), `.links-list` flex-wrap layout, `.links-input-group` input row
    - _Requirements: 10.2_
  - [x] 6.5 Write toast styles: `.toast` fixed bottom-center, hidden by default; `@keyframes toastFadeIn` (opacity 0→1, translateY 8px→0 over 0.3s); `@keyframes toastFadeOut` (opacity 1→0 over 0.3s); `.toast.show` and `.toast.hide` animation classes; theme-aware background/border using CSS vars
    - _Requirements: 9.2, 9.4_
  - [x] 6.6 Write responsive media queries: single-column stack below 640px, adjust padding and font sizes; ensure no content overflow at any viewport width
    - _Requirements: 2.1, 12.1_

- [x] 7. Checkpoint — HTML and CSS complete
  - Open `index.html` in a browser and verify: gradient background renders, four glassmorphism cards visible, Japanese labels present, timer shows `25:00`, dark mode toggle switches theme. Ask the user if questions arise.

- [x] 8. Build `js/app.js` — StorageModule and ToastModule
  - [x] 8.1 Implement `StorageModule` IIFE: `get(key, fallback)` with try/catch returning fallback on error; `set(key, value)` with try/catch calling `ToastModule.show()` on failure and returning `false`; `remove(key)` silent try/catch
    - Use namespaced keys: `dashboard_todos`, `dashboard_links`, `dashboard_user_name`, `dashboard_theme`
    - _Requirements: 11.1, 11.3, 11.4_
  - [ ]* 8.2 Write property test for StorageModule safe read/write
    - **Property: StorageModule.get returns fallback when key absent or storage throws**
    - Use fast-check loaded from CDN in a test HTML page; mock localStorage where needed
    - _Requirements: 11.3_
  - [x] 8.3 Implement `ToastModule` IIFE: `show(message, type, duration)` — clear pending `hideTimeout` if active, update `#toast` text, swap CSS classes (`show`/`hide`), restart 3-second (or custom duration) hide timer; single-instance (no duplicate toasts)
    - _Requirements: 9.2, 9.3, 9.4_

- [x] 9. Build `js/app.js` — ThemeModule and GreetingModule
  - [x] 9.1 Implement `ThemeModule` IIFE: `apply(theme)` sets `document.documentElement.dataset.theme`; `toggle()` reads current theme, flips it, calls `apply()` and `StorageModule.set()`; `init()` reads from storage with `'light'` fallback and calls `apply()`
    - If localStorage unavailable, default to light mode without error
    - _Requirements: 4.4, 4.5, 4.6_
  - [x] 9.2 Implement pure helper functions in `GreetingModule`: `getGreeting(hour)` returning the correct Japanese string; `formatDate(date)` returning `"Weekday, DD Month YYYY"` (full names, no abbreviations); `formatTime(date)` returning `"HH:MM:SS"`; `buildGreetingText(hour, name)` composing greeting + optional name suffix
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_
  - [ ]* 9.3 Write property test for `getGreeting` hour mapping
    - **Property 2: Greeting Hour Mapping** — for any integer in [0,23], verify correct Japanese string returned
    - **Validates: Requirements 5.3, 5.4, 5.5, 5.6**
  - [ ]* 9.4 Write property test for `formatDate`
    - **Property 1: Date Formatting Correctness** — for any Date, result matches `/^[A-Za-z]+, \d{2} [A-Za-z]+ \d{4}$/`
    - **Validates: Requirements 5.2**
  - [ ]* 9.5 Write property test for `buildGreetingText`
    - **Property 3: Greeting Name Append** — non-empty name produces `", " + name.trim()` substring; empty/whitespace name produces no comma
    - **Validates: Requirements 5.7, 5.8**
  - [x] 9.6 Implement `GreetingModule` init and DOM functions: `init()` reads name from storage, renders greeting immediately, starts `setInterval(tick, 1000)`; `tick()` updates `#greeting-text`, `#clock-time`, `#clock-date`; `setName(name)` validates length ≤ 50, persists under `"dashboard_user_name"` or deletes if empty/whitespace, shows Toast if > 50 chars, re-renders greeting
    - Greeting must render within 500ms of page becoming interactive
    - _Requirements: 5.1, 5.9, 6.2, 6.3, 6.4, 6.5, 12.2_
  - [ ]* 9.7 Write property test for name persistence round-trip
    - **Property 5: Name Persistence Round-Trip** — setName(name) then StorageModule.get returns trimmed name
    - **Validates: Requirements 6.2**
  - [ ]* 9.8 Write property test for name validation rejecting oversized input
    - **Property 6: Name Validation Rejects Oversized Input** — any string length > 50 must NOT write to localStorage
    - **Validates: Requirements 6.5**

- [x] 10. Build `js/app.js` — TimerModule
  - [x] 10.1 Implement `TimerModule` IIFE with state machine (`idle`/`running`/`paused`/`done`): `formatTime(seconds)` returning `"MM:SS"` zero-padded; `start()` transitions idle/paused → running, begins `setInterval` tick; `stop()` transitions running → paused, clears interval; `reset()` clears interval unconditionally, restores `remaining = 1500`, state → idle, updates DOM
    - `tick()` decrements remaining, updates `#timer-display`, toggles `is-running` class on display, clears interval and sets `done` state at 0
    - Display font-size must be at least 48px (set in CSS); time shown in MM:SS format
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_
  - [x] 10.2 Implement `TimerModule.init()`: render initial `25:00` in `#timer-display`, wire `#timer-start`, `#timer-stop`, `#timer-reset` click listeners
    - _Requirements: 7.1, 7.8_
  - [ ]* 10.3 Write property test for `TimerModule.formatTime`
    - **Property 4: Timer Format** — for any integer in [0, 1499], result matches `/^\d{2}:\d{2}$/` with correct MM and SS values
    - **Validates: Requirements 7.7**

- [x] 11. Build `js/app.js` — TodoModule
  - [x] 11.1 Implement `TodoModule` pure helpers: `createTask(text)` returning `{ id, text: text.trim(), completed: false, createdAt }`; `isDuplicate(tasks, text)` returning true if any incomplete task's trimmed lowercase text matches input's trimmed lowercase
    - Use `crypto.randomUUID()` or `Date.now().toString()` for id generation
    - _Requirements: 8.2, 9.1_
  - [ ]* 11.2 Write property test for `isDuplicate`
    - **Property 11: Duplicate Detection** — for any incomplete task text `t`, `isDuplicate(tasks, s)` returns true iff `s.trim().toLowerCase() === t.trim().toLowerCase()`
    - **Validates: Requirements 9.1**
  - [x] 11.3 Implement `TodoModule` CRUD: `addTask(text)` — trim, validate non-empty, check duplicate (show Toast and return if dup), call `createTask`, push, persist, render; `editTask(id, text)` — find task, update text, persist, render; `toggleTask(id)` — flip `.completed`, persist, render; `deleteTask(id)` — filter out, persist, render
    - All writes go immediately to localStorage via StorageModule
    - _Requirements: 8.2, 8.4, 8.5, 8.6, 9.1, 11.1_
  - [ ]* 11.4 Write property test for task addition round-trip
    - **Property 7: Task Addition Round-Trip** — addTask(text) results in getTasks() containing task with text.trim() and completed=false
    - **Validates: Requirements 8.2**
  - [ ]* 11.5 Write property test for task edit persistence
    - **Property 8: Task Edit Persistence** — editTask(id, newText) results in task with same id having text === newText.trim()
    - **Validates: Requirements 8.4**
  - [ ]* 11.6 Write property test for completion toggle round-trip
    - **Property 9: Completion Toggle Round-Trip** — toggleTask twice restores original completed value; once flips it
    - **Validates: Requirements 8.5**
  - [ ]* 11.7 Write property test for task deletion
    - **Property 10: Task Deletion Removes Item** — deleteTask(id) results in no task with that id in getTasks()
    - **Validates: Requirements 8.6**
  - [x] 11.8 Implement `TodoModule.render()`: full re-render of `#todo-list` from `tasks` array using the `<li>` template with `data-id`, toggle/edit/delete buttons with `data-action`; apply `.completed` class for done tasks; expose `getTasks()` for testing
    - _Requirements: 8.3, 8.5_
  - [x] 11.9 Implement `TodoModule.init()`: load tasks from `StorageModule.get("dashboard_todos", [])`, call `render()`, wire event delegation on `#todo-list` for `toggle`/`edit`/`delete` actions, wire inline-edit confirm handler
    - _Requirements: 8.3, 8.4_

- [x] 12. Build `js/app.js` — QuickLinksModule
  - [x] 12.1 Implement `QuickLinksModule.validateLink(label, url)`: return null if valid; return specific error string if label empty, label > 50 chars, url empty, url does not start with `http://` or `https://`, or url > 2048 chars
    - _Requirements: 10.8_
  - [ ]* 12.2 Write property test for `validateLink`
    - **Property 14: Link Validation Rejects Invalid Inputs** — any invalid combination returns non-null, non-empty error string
    - **Validates: Requirements 10.8**
  - [x] 12.3 Implement `QuickLinksModule` CRUD: `saveLink(label, url)` — validate (show Toast with specific error and 5s duration on failure), check `links.length < 20` (Toast if at limit), create link object, push, persist, render; `removeLink(id)` — filter out, persist, render; expose `getLinks()` for testing
    - _Requirements: 10.2, 10.4, 10.5, 10.9, 11.1_
  - [ ]* 12.4 Write property test for link persistence round-trip
    - **Property 12: Link Persistence Round-Trip** — saveLink(label, url) results in getLinks() containing link with matching label and url
    - **Validates: Requirements 10.2**
  - [ ]* 12.5 Write property test for link deletion
    - **Property 13: Link Deletion Removes Item** — removeLink(id) results in no link with that id in getLinks()
    - **Validates: Requirements 10.5**
  - [ ]* 12.6 Write property test for quick links maximum limit
    - **Property 15: Quick Links Maximum Limit Invariant** — saveLink on a 20-link array does not increase count and triggers Toast
    - **Validates: Requirements 10.9**
  - [x] 12.7 Implement `QuickLinksModule.render()`: full re-render of `#links-list` using `.link-pill` template with `<a href target="_blank" rel="noopener noreferrer">` and remove button with `data-action="remove"`
    - _Requirements: 10.3, 10.4_
  - [x] 12.8 Implement `QuickLinksModule.init()`: load links from storage, call `render()`, wire event delegation on `#links-list` for `remove` action, wire `#link-add` click to call `saveLink`
    - _Requirements: 10.6_

- [x] 13. Build `js/app.js` — App.init() bootstrap and wire-up
  - [x] 13.1 Implement `App.init()`: call `ThemeModule.init()`, `GreetingModule.init()`, `TimerModule.init()`, `TodoModule.init()`, `QuickLinksModule.init()`; wire `#theme-toggle` click to `ThemeModule.toggle`; wire `#name-save` click and `#name-input` Enter keypress to `GreetingModule.setName`; attach `document.addEventListener('DOMContentLoaded', App.init)`
    - Restore all persisted data before rendering UI (sequential: load → render)
    - _Requirements: 11.2, 4.5_

- [x] 14. Final checkpoint — full app integration
  - Open `index.html` in Chrome, Firefox, Edge, and Safari. Verify: clock ticks every second; timer counts down and shows pulse; tasks add/edit/toggle/delete and persist across reload; duplicate task shows toast; quick links open in new tab; dark mode persists; name persists; no console errors. Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All three files (`index.html`, `css/style.css`, `js/app.js`) should be built incrementally in the order shown
- Each task references specific requirements for traceability
- Property tests (marked `*`) use fast-check from CDN in a separate test HTML page — no build tools needed
- StorageModule must be defined before ToastModule in `app.js`, and ToastModule before all other modules, since StorageModule calls ToastModule on write failure
- The `is-running` CSS class on `#timer-display` drives the pulse animation — added by JS on start, removed on stop/reset
- Inline edit for tasks should replace `<span class="todo-text">` with an `<input>` in place, then restore on confirm (Enter/blur)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2.1"] },
    { "id": 1, "tasks": ["2.2", "3.1", "3.2", "3.3", "3.4"] },
    { "id": 2, "tasks": ["4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 4, "tasks": ["6.1", "6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 5, "tasks": ["8.1", "8.3", "9.1"] },
    { "id": 6, "tasks": ["8.2", "9.2", "10.1"] },
    { "id": 7, "tasks": ["9.3", "9.4", "9.5", "9.6", "10.2", "11.1"] },
    { "id": 8, "tasks": ["9.7", "9.8", "10.3", "11.2", "11.3", "12.1"] },
    { "id": 9, "tasks": ["11.4", "11.5", "11.6", "11.7", "11.8", "12.2", "12.3"] },
    { "id": 10, "tasks": ["11.9", "12.4", "12.5", "12.6", "12.7"] },
    { "id": 11, "tasks": ["12.8", "13.1"] }
  ]
}
```
