/**
 * app.js — Todo Life Dashboard
 * "Audiophile Anime" Glassmorphism Single-Page App
 *
 * Architecture: IIFE / Revealing-Module Pattern (no bundler, no framework)
 * Module order (forward-dependency safe):
 *   1. ToastModule        — no deps
 *   2. StorageModule      — calls ToastModule on write failure
 *   3. ThemeModule        — uses StorageModule
 *   4. GreetingModule     — uses StorageModule, ToastModule
 *   5. TimerModule        — DOM only
 *   6. TodoModule         — uses StorageModule, ToastModule
 *   7. QuickLinksModule   — uses StorageModule, ToastModule
 *   8. App                — bootstraps all modules
 *   9. DOMContentLoaded   — kicks off App.init()
 *
 * @file js/app.js
 */

'use strict';

/* ============================================================
   1. ToastModule
   Single-instance toast notification with fade animation.
   Resetting the timer if a new toast fires while one is visible.
   ============================================================ */

/**
 * @namespace ToastModule
 */
const ToastModule = (() => {
  /** @returns {HTMLElement|null} */
  const el = () => document.getElementById('toast');

  /** @type {number|null} */
  let hideTimeout = null;

  /**
   * Show a toast notification.
   * @param {string} message   - Text to display.
   * @param {string} [type='info'] - Semantic type: 'info' | 'warning' | 'error'.
   * @param {number} [duration=3000] - Visibility duration in ms before fade-out begins.
   */
  const show = (message, type = 'info', duration = 3000) => {
    const toast = el();
    if (!toast) return;

    // Cancel any pending hide so the animation doesn't conflict
    if (hideTimeout) {
      clearTimeout(hideTimeout);
      hideTimeout = null;
    }

    // Reset animation state by stripping both classes, then force a reflow
    toast.classList.remove('show', 'hide');
    void toast.offsetWidth; // trigger reflow to restart CSS animation

    // Populate and reveal the toast
    toast.textContent = message;
    toast.classList.add('show');

    // Schedule the hide after `duration` ms
    hideTimeout = setTimeout(() => {
      toast.classList.remove('show');
      toast.classList.add('hide');
      hideTimeout = null;
    }, duration);
  };

  return { show };
})();

/* ============================================================
   2. StorageModule
   Thin, safe wrapper around localStorage. All modules use this
   instead of calling localStorage directly — error handling is
   centralised here.
   ============================================================ */

/**
 * @namespace StorageModule
 */
const StorageModule = (() => {
  /**
   * Read a value from localStorage, returning `fallback` on any failure.
   * @template T
   * @param {string} key
   * @param {T} [fallback=null]
   * @returns {T}
   */
  const get = (key, fallback = null) => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  /**
   * Persist a value to localStorage as JSON.
   * Shows an error toast if the write fails (e.g. storage quota exceeded).
   * @param {string} key
   * @param {*} value
   * @returns {boolean} true on success, false on failure.
   */
  const set = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      ToastModule.show('Could not save data.', 'error');
      return false;
    }
  };

  /**
   * Remove a key from localStorage, silently ignoring any errors.
   * @param {string} key
   */
  const remove = (key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* silent — removal failure is non-critical */
    }
  };

  return { get, set, remove };
})();

/* ============================================================
   3. ThemeModule
   Manages light / dark theme switching via data-theme attribute
   on <html>, with localStorage persistence.
   ============================================================ */

/**
 * @namespace ThemeModule
 */
const ThemeModule = (() => {
  /** @type {string} localStorage key for the saved theme */
  const KEY = 'dashboard_theme';

  /**
   * Apply a theme to the document root and update the toggle button emoji.
   * Convention: the button emoji shows what *will happen* when clicked.
   *   - Current theme light  → show 🌙  (clicking will switch to dark)
   *   - Current theme dark   → show ☀️  (clicking will switch to light)
   * @param {'light'|'dark'} theme
   */
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  };

  /**
   * Toggle between light and dark, persisting the choice.
   */
  const toggle = () => {
    const current = document.documentElement.dataset.theme;
    const next = current === 'dark' ? 'light' : 'dark';
    apply(next);
    StorageModule.set(KEY, next);
  };

  /**
   * Initialise the theme from storage (defaults to 'light').
   */
  const init = () => {
    const saved = StorageModule.get(KEY, 'light');
    apply(saved);
  };

  return { init, toggle, apply };
})();

/* ============================================================
   4. GreetingModule
   Live clock/date display, time-of-day English greeting,
   and personalised name support.
   ============================================================ */

/**
 * @namespace GreetingModule
 */
const GreetingModule = (() => {
  /** @type {string} localStorage key for the user's display name */
  const NAME_KEY = 'dashboard_user_name';

  /** @type {string} Cached display name (updated by setName / init) */
  let currentName = '';

  // ── Pure helper functions ──────────────────────────────────

  /**
   * Return the appropriate English time-of-day greeting.
   * @param {number} hour - Integer 0–23.
   * @returns {string}
   */
  const getGreeting = (hour) => {
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 17) return 'Good Afternoon';
    return 'Good Evening'; // 0–4 and 18–23
  };

  /**
   * Format a Date as "Monday, 14 July 2025".
   * @param {Date} date
   * @returns {string}
   */
  const formatDate = (date) => {
    const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
    const day     = String(date.getDate()).padStart(2, '0');
    const month   = date.toLocaleDateString('en-GB', { month: 'long' });
    const year    = date.getFullYear();
    return `${weekday}, ${day} ${month} ${year}`;
  };

  /**
   * Format a Date as "HH:MM:SS" (24-hour, zero-padded).
   * @param {Date} date
   * @returns {string}
   */
  const formatTime = (date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  };

  /**
   * Build the full greeting string, appending the name if present.
   * @param {number} hour  - Integer 0–23.
   * @param {string} name  - Display name (may be empty/whitespace).
   * @returns {string}
   */
  const buildGreetingText = (hour, name) => {
    const base = getGreeting(hour);
    const trimmed = (name || '').trim();
    return trimmed.length > 0 ? `${base}, ${trimmed}` : base;
  };

  // ── DOM update ─────────────────────────────────────────────

  /**
   * Called every second by setInterval; refreshes all greeting DOM nodes.
   */
  const tick = () => {
    const now  = new Date();
    const hour = now.getHours();

    const greetingEl = document.getElementById('greeting-text');
    const timeEl     = document.getElementById('clock-time');
    const dateEl     = document.getElementById('clock-date');

    if (greetingEl) greetingEl.textContent = buildGreetingText(hour, currentName);
    if (timeEl)     timeEl.textContent     = formatTime(now);
    if (dateEl)     dateEl.textContent     = formatDate(now);
  };

  /**
   * Initialise the greeting widget: load name, render immediately, start clock.
   */
  const init = () => {
    currentName = StorageModule.get(NAME_KEY, '');
    tick();
    setInterval(tick, 1000);
  };

  /**
   * Validate, persist, and apply a new display name.
   * @param {string} name - Raw value from the name input.
   */
  const setName = (name) => {
    const trimmed = (name || '').trim();

    if (trimmed.length > 50) {
      ToastModule.show('Name is too long (max 50 characters).', 'error');
      return;
    }

    const nameInput = document.getElementById('name-input');

    if (trimmed.length === 0) {
      // Empty / whitespace-only → clear the stored name
      StorageModule.remove(NAME_KEY);
      currentName = '';
      if (nameInput) nameInput.value = '';
    } else {
      // Valid name → persist and update cache
      StorageModule.set(NAME_KEY, trimmed);
      currentName = trimmed;
      if (nameInput) nameInput.value = trimmed;
    }

    tick();
  };

  return { init, setName, getGreeting, formatDate, formatTime, buildGreetingText };
})();

/* ============================================================
   5. TimerModule
   Pomodoro-style 25-minute countdown timer.
   State machine: idle → running → paused → done
                                ↑____________|  (reset → idle)
   ============================================================ */

/**
 * @namespace TimerModule
 */
const TimerModule = (() => {
  /** Total seconds for one Pomodoro session */
  const TOTAL_SECONDS = 25 * 60; // 1500

  /** @type {'idle'|'running'|'paused'|'done'} */
  let state = 'idle';

  /** @type {number} Remaining seconds */
  let remaining = TOTAL_SECONDS;

  /** @type {number|null} setInterval handle */
  let intervalId = null;

  // ── Pure helper ────────────────────────────────────────────

  /**
   * Format seconds as "MM:SS" with zero-padding.
   * @param {number} seconds - Integer 0–1499.
   * @returns {string}
   */
  const formatTime = (seconds) => {
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  // ── DOM helper ─────────────────────────────────────────────

  /** @returns {HTMLElement|null} */
  const displayEl = () => document.getElementById('timer-display');

  /** Update the visible time string */
  const updateDisplay = (text) => {
    const el = displayEl();
    if (el) el.textContent = text;
  };

  // ── State transitions ──────────────────────────────────────

  /**
   * Internal tick: decrement remaining, update display, detect completion.
   */
  const tick = () => {
    remaining -= 1;
    updateDisplay(formatTime(remaining));

    if (remaining <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      state = 'done';

      const el = displayEl();
      if (el) {
        el.classList.remove('is-running');
        el.classList.add('is-done');
      }
    }
  };

  /**
   * Start (or resume) the countdown.
   * No-op if already running.
   */
  const start = () => {
    if (state !== 'idle' && state !== 'paused') return;
    state = 'running';
    intervalId = setInterval(tick, 1000);

    const el = displayEl();
    if (el) {
      el.classList.add('is-running');
      el.classList.remove('is-done');
    }
  };

  /**
   * Pause the countdown.
   * No-op unless currently running.
   */
  const stop = () => {
    if (state !== 'running') return;
    state = 'paused';
    clearInterval(intervalId);
    intervalId = null;

    const el = displayEl();
    if (el) el.classList.remove('is-running');
  };

  /**
   * Reset timer to 25:00 regardless of current state.
   */
  const reset = () => {
    // Unconditionally clear any active interval
    clearInterval(intervalId);
    intervalId = null;

    remaining = TOTAL_SECONDS;
    state = 'idle';

    updateDisplay('25:00');

    const el = displayEl();
    if (el) {
      el.classList.remove('is-running', 'is-done');
    }
  };

  /**
   * Initialise the timer widget: render initial display and wire buttons.
   */
  const init = () => {
    updateDisplay('25:00');

    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (startBtn) startBtn.addEventListener('click', start);
    if (stopBtn)  stopBtn.addEventListener('click', stop);
    if (resetBtn) resetBtn.addEventListener('click', reset);
  };

  return { init, formatTime };
})();

/* ============================================================
   6. TodoModule
   Full CRUD task management with localStorage persistence,
   duplicate detection, and event-delegated inline editing.
   ============================================================ */

/**
 * @typedef {Object} Task
 * @property {string}  id        - Unique identifier
 * @property {string}  text      - Task description (trimmed, non-empty)
 * @property {boolean} completed - Completion state
 * @property {number}  createdAt - Unix timestamp (ms)
 */

/**
 * @namespace TodoModule
 */
const TodoModule = (() => {
  /** @type {string} localStorage key */
  const KEY = 'dashboard_todos';

  /** @type {Task[]} In-memory task array */
  let tasks = [];

  // ── Pure helpers ───────────────────────────────────────────

  /**
   * Create a new Task object with a unique id.
   * @param {string} text - Non-empty, pre-trimmed task text.
   * @returns {Task}
   */
  const createTask = (text) => ({
    id: (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString() + Math.random().toString(36).slice(2),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  });

  /**
   * Check whether an identical incomplete task already exists.
   * @param {Task[]} taskList
   * @param {string} text - Raw input text.
   * @returns {boolean}
   */
  const isDuplicate = (taskList, text) => {
    const normalised = text.trim().toLowerCase();
    return taskList.some(
      (t) => !t.completed && t.text.toLowerCase() === normalised
    );
  };

  /**
   * Return a shallow copy of the tasks array (safe for external inspection / testing).
   * @returns {Task[]}
   */
  const getTasks = () => [...tasks];

  // ── Persistence helper ─────────────────────────────────────

  const persist = () => StorageModule.set(KEY, tasks);

  // ── DOM render ─────────────────────────────────────────────

  /**
   * Full re-render of the task list into #todo-list.
   */
  const render = () => {
    const list = document.getElementById('todo-list');
    if (!list) return;

    list.innerHTML = '';

    tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = `todo-item${task.completed ? ' is-completed' : ''}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <button class="btn-toggle" data-action="toggle" aria-label="Toggle complete">✓</button>
        <span class="todo-text${task.completed ? ' completed' : ''}">${escapeHtml(task.text)}</span>
        <button class="btn-edit"   data-action="edit"   aria-label="Edit task">✏️</button>
        <button class="btn-delete" data-action="delete" aria-label="Delete task">✕</button>
      `;

      list.appendChild(li);
    });
  };

  /**
   * Minimal HTML escaper to prevent XSS when injecting user text via innerHTML.
   * @param {string} str
   * @returns {string}
   */
  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // ── Inline edit helper ─────────────────────────────────────

  /**
   * Replace the task text span with an editable input for inline editing.
   * @param {HTMLLIElement} li  - The task list item element.
   * @param {Task}          task - The task data object.
   */
  const activateInlineEdit = (li, task) => {
    const span = li.querySelector('.todo-text');
    if (!span) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = task.text;
    input.setAttribute('aria-label', 'Edit task text');

    li.replaceChild(input, span);
    input.focus();
    input.select();

    const confirm = () => {
      const newText = input.value.trim();
      if (newText.length > 0) {
        editTask(task.id, newText);
      } else {
        // Revert if empty — just re-render without changes
        render();
      }
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        confirm();
      } else if (e.key === 'Escape') {
        render(); // cancel edit
      }
    });

    input.addEventListener('blur', confirm, { once: true });
  };

  // ── CRUD operations ────────────────────────────────────────

  /**
   * Add a new task to the list.
   * @param {string} text - Raw input text from the user.
   */
  const addTask = (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;

    if (isDuplicate(tasks, trimmed)) {
      ToastModule.show('This task already exists!', 'warning');
      return;
    }

    tasks.push(createTask(trimmed));
    persist();
    render();
  };

  /**
   * Edit an existing task's text.
   * @param {string} id      - Task id.
   * @param {string} newText - New task text.
   */
  const editTask = (id, newText) => {
    const trimmed = (newText || '').trim();
    if (!trimmed) return;

    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.text = trimmed;
      persist();
      render();
    }
  };

  /**
   * Toggle the completed state of a task.
   * @param {string} id - Task id.
   */
  const toggleTask = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      persist();
      render();
    }
  };

  /**
   * Delete a task from the list.
   * @param {string} id - Task id.
   */
  const deleteTask = (id) => {
    tasks = tasks.filter((t) => t.id !== id);
    persist();
    render();
  };

  // ── Init ───────────────────────────────────────────────────

  /**
   * Load tasks from storage, render, and wire all event listeners.
   */
  const init = () => {
    tasks = StorageModule.get(KEY, []);
    render();

    // Event delegation on the task list container
    const list = document.getElementById('todo-list');
    if (list) {
      list.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;

        const li = btn.closest('[data-id]');
        if (!li) return;

        const id     = li.dataset.id;
        const action = btn.dataset.action;

        if (action === 'toggle') {
          toggleTask(id);
        } else if (action === 'delete') {
          deleteTask(id);
        } else if (action === 'edit') {
          const task = tasks.find((t) => t.id === id);
          if (task) activateInlineEdit(li, task);
        }
      });
    }

    // Add button
    const addBtn   = document.getElementById('todo-add');
    const todoInput = document.getElementById('todo-input');

    const handleAdd = () => {
      if (!todoInput) return;
      addTask(todoInput.value);
      todoInput.value = '';
      todoInput.focus();
    };

    if (addBtn)    addBtn.addEventListener('click', handleAdd);
    if (todoInput) {
      todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAdd();
      });
    }
  };

  return {
    init,
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    isDuplicate,
    createTask,
    getTasks,
  };
})();

/* ============================================================
   7. QuickLinksModule
   Save, display, and remove quick-launch website shortcuts
   rendered as pill-shaped buttons.
   ============================================================ */

/**
 * @typedef {Object} Link
 * @property {string} id        - Unique identifier
 * @property {string} label     - Display label (1–50 chars, trimmed)
 * @property {string} url       - Full URL (http:// or https://, ≤ 2048 chars)
 * @property {number} createdAt - Unix timestamp (ms)
 */

/**
 * @namespace QuickLinksModule
 */
const QuickLinksModule = (() => {
  /** @type {string} localStorage key */
  const KEY = 'dashboard_links';

  /** @type {number} Maximum number of links allowed */
  const MAX_LINKS = 20;

  /** @type {Link[]} In-memory links array */
  let links = [];

  // ── Pure validation ────────────────────────────────────────

  /**
   * Validate a label/URL pair for a new link.
   * @param {string} label - Raw label input.
   * @param {string} url   - Raw URL input.
   * @returns {string|null} Null if valid; specific error string if not.
   */
  const validateLink = (label, url) => {
    const trimLabel = (label || '').trim();
    const trimUrl   = (url   || '').trim();

    if (!trimLabel)
      return 'Label is required.';
    if (trimLabel.length > 50)
      return 'Label must be 50 characters or less.';
    if (!trimUrl)
      return 'URL is required.';
    if (!trimUrl.startsWith('http://') && !trimUrl.startsWith('https://'))
      return 'URL must start with http:// or https://';
    if (url.length > 2048)
      return 'URL is too long (max 2048 characters).';

    return null; // valid
  };

  /**
   * Return a shallow copy of the links array (safe for external use / testing).
   * @returns {Link[]}
   */
  const getLinks = () => [...links];

  // ── Persistence helper ─────────────────────────────────────

  const persist = () => StorageModule.set(KEY, links);

  // ── DOM render ─────────────────────────────────────────────

  /**
   * Minimal HTML escaper (reused pattern from TodoModule).
   * @param {string} str
   * @returns {string}
   */
  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /**
   * Full re-render of the links list into #links-list.
   */
  const render = () => {
    const container = document.getElementById('links-list');
    if (!container) return;

    container.innerHTML = '';

    links.forEach((link) => {
      const pill = document.createElement('div');
      pill.className = 'link-pill';
      pill.dataset.id = link.id;

      pill.innerHTML = `
        <a href="${escapeHtml(link.url)}"
           target="_blank"
           rel="noopener noreferrer">${escapeHtml(link.label)}</a>
        <button data-action="remove" aria-label="Remove link">✕</button>
      `;

      container.appendChild(pill);
    });
  };

  // ── CRUD operations ────────────────────────────────────────

  /**
   * Validate and save a new link.
   * @param {string} label - Raw label input.
   * @param {string} url   - Raw URL input.
   */
  const saveLink = (label, url) => {
    const error = validateLink(label, url);
    if (error) {
      ToastModule.show(error, 'error', 5000);
      return;
    }

    if (links.length >= MAX_LINKS) {
      ToastModule.show('Maximum of 20 links reached.', 'error', 5000);
      return;
    }

    const trimLabel = label.trim();
    const trimUrl   = url.trim();

    const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString() + Math.random().toString(36).slice(2);

    links.push({ id, label: trimLabel, url: trimUrl, createdAt: Date.now() });
    persist();
    render();
  };

  /**
   * Remove a link by id.
   * @param {string} id - Link id.
   */
  const removeLink = (id) => {
    links = links.filter((l) => l.id !== id);
    persist();
    render();
  };

  // ── Init ───────────────────────────────────────────────────

  /**
   * Load links from storage, render, and wire event listeners.
   */
  const init = () => {
    links = StorageModule.get(KEY, []);
    render();

    // Event delegation on the links container
    const container = document.getElementById('links-list');
    if (container) {
      container.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="remove"]');
        if (!btn) return;

        const pill = btn.closest('[data-id]');
        if (!pill) return;

        removeLink(pill.dataset.id);
      });
    }

    // Add button
    const addBtn    = document.getElementById('link-add');
    const labelInput = document.getElementById('link-label');
    const urlInput   = document.getElementById('link-url');

    const handleAdd = () => {
      if (!labelInput || !urlInput) return;

      // Validate before calling saveLink so we know whether to clear inputs
      const error = validateLink(labelInput.value, urlInput.value);
      if (error) {
        ToastModule.show(error, 'error', 5000);
        return;
      }
      if (links.length >= MAX_LINKS) {
        ToastModule.show('Maximum of 20 links reached.', 'error', 5000);
        return;
      }

      saveLink(labelInput.value, urlInput.value);
      labelInput.value = '';
      urlInput.value   = '';
      labelInput.focus();
    };

    if (addBtn) addBtn.addEventListener('click', handleAdd);
  };

  return {
    init,
    saveLink,
    removeLink,
    validateLink,
    getLinks,
  };
})();

/* ============================================================
   8. App
   Top-level bootstrap: initialises all modules and wires the
   remaining global event listeners (theme toggle, name save).
   ============================================================ */

/**
 * @namespace App
 */
const App = (() => {
  /**
   * Initialise the entire dashboard.
   * Called once on DOMContentLoaded.
   */
  const init = () => {
    // 1. Restore and apply persisted theme (before any visual render)
    ThemeModule.init();

    // 2. Start the live clock + greeting
    GreetingModule.init();

    // 3. Render the timer widget and wire its buttons
    TimerModule.init();

    // 4. Load tasks from storage and render the to-do list
    TodoModule.init();

    // 5. Load links from storage and render the quick-links panel
    QuickLinksModule.init();

    // ── Theme toggle button ────────────────────────────────
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', ThemeModule.toggle);
    }

    // ── Name save (button click or Enter key in name input) ─
    const nameInput = document.getElementById('name-input');
    const nameSave  = document.getElementById('name-save');

    if (nameSave) {
      nameSave.addEventListener('click', () => {
        GreetingModule.setName(nameInput ? nameInput.value : '');
      });
    }

    if (nameInput) {
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          GreetingModule.setName(nameInput.value);
        }
      });
    }

    // ── Restore saved name into the input field ────────────
    const savedName = StorageModule.get('dashboard_user_name', '');
    if (savedName && nameInput) {
      nameInput.value = savedName;
    }
  };

  return { init };
})();

/* ============================================================
   9. DOMContentLoaded bootstrap listener
   ============================================================ */

document.addEventListener('DOMContentLoaded', App.init);