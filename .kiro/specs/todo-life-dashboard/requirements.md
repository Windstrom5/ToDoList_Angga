# Requirements Document

## Introduction

A single-page dashboard web application built with vanilla HTML, CSS, and JavaScript. The dashboard combines a live clock/greeting, a Pomodoro-style focus timer, a persistent to-do list, and a customizable quick-links panel — all wrapped in an "audiophile anime" aesthetic inspired by IEM brands like Tanchjim, Moondrop, and 7Hz. The UI uses glassmorphism cards, a soft pastel palette (lavender, blush pink, muted gold), Japanese decorative labels, and smooth CSS transitions. A dark mode variant flips to deep navy/charcoal with neon-pink and gold accents. The entire app runs as a static file deployable on GitHub Pages — no backend or test framework required.

## Glossary

- **Dashboard**: The single HTML page (`index.html`) that hosts all widgets.
- **Greeting_Widget**: The section that displays the current time, date, and a personalized time-of-day greeting.
- **Timer**: The focus/Pomodoro countdown widget with start, stop, and reset controls.
- **Todo_List**: The widget for managing task items (add, edit, complete, delete).
- **Quick_Links**: The widget for storing and launching user-defined website shortcuts.
- **Local_Storage**: The browser's `localStorage` API used for all client-side data persistence.
- **Toast**: A brief, non-blocking notification overlay shown to the user for feedback messages.
- **Light_Mode**: The default pastel blush/lavender color theme.
- **Dark_Mode**: The alternate deep navy/charcoal color theme with neon-pink and gold accents.
- **Duplicate_Task**: A task whose trimmed, case-insensitive text matches an existing incomplete task in the Todo_List.

---

## Requirements

### Requirement 1: Project Structure and Technology Stack

**User Story:** As a developer, I want the project to use only HTML, CSS, and vanilla JavaScript in a defined folder structure, so that the app remains simple, dependency-free, and deployable as a static site.

#### Acceptance Criteria

1. THE Dashboard SHALL be structured with exactly one `index.html` at the project root, exactly one CSS file inside a `css/` directory, and exactly one JavaScript file inside a `js/` directory. Additional static assets (fonts, icons, images) may reside in their own subdirectories alongside these required files.
2. THE Dashboard SHALL use no JavaScript frameworks, libraries, or build tools (no React, Vue, Angular, webpack, or bundlers).
3. THE Dashboard SHALL function as a fully standalone web page with no server-side processing, no backend API calls, and all required assets either embedded inline or served from the same directory structure, such that the page functions correctly when opened via the `file://` protocol or any static hosting service.
4. THE Dashboard SHALL be deployable on GitHub Pages without any build step.

---

### Requirement 2: Browser Compatibility

**User Story:** As a user, I want the dashboard to work consistently across modern browsers, so that I can use it regardless of my preferred browser.

#### Acceptance Criteria

1. THE Dashboard SHALL render without broken layouts, without content overflow outside its containers, and without uncaught JavaScript errors in the latest stable release of Chrome, Firefox, Edge, and Safari at the time of testing.
2. THE Dashboard SHALL use only CSS and JavaScript features classified as "Baseline widely available" (supported across all major browser engines for 30 or more months), with no experimental or vendor-prefixed-only APIs.
3. THE Dashboard SHALL complete all interactive operations — including adding tasks, toggling the timer, switching themes, and saving links — without throwing errors in each of the four listed browsers.

---

### Requirement 3: Visual Design — Light Mode (Audiophile Anime Aesthetic)

**User Story:** As a user, I want the dashboard to have a premium, soft, anime-inspired aesthetic in light mode, so that the app feels elegant and enjoyable to use.

#### Acceptance Criteria

1. THE Dashboard SHALL apply a soft gradient background at 135° transitioning from lavender at the start position, through blush pink at the 50% stop, to off-white at the end position as the default Light_Mode palette.
2. THE Dashboard SHALL render each widget inside a glassmorphism card using `backdrop-filter: blur` with a blur radius between 8px and 16px, a semi-transparent background with opacity between 0.45 and 0.65, a 1px solid border, and a box shadow with a vertical offset of 4px, blur of 24px, and shadow opacity no greater than 0.10.
3. THE Dashboard SHALL display small Japanese/romaji decorative labels above each widget section (e.g., "タスク" above the to-do list, "集中" above the timer, "リンク" above quick links) at a font size between 10px and 13px with a vertical gap of 4px to 8px between the label and the widget heading.
4. THE Dashboard SHALL use a serif or thin sans-serif heading font (e.g., "Cormorant Garamond" or "DM Serif Display") for large display text and a clean sans-serif body font (e.g., "Inter" or "Nunito") for body/UI text, loaded from Google Fonts.
5. THE Dashboard SHALL include muted gold accents — defined as a color with HSL hue between 40° and 50°, saturation no greater than 60%, and lightness between 50% and 70% — for decorative details such as thin divider lines, small dot/circle ornaments, and interactive element highlights.
6. THE Dashboard SHALL include a subtle anime-inspired background element (CSS gradient or inline SVG silhouette — no external image files) with opacity no greater than 0.15 so it does not compete visually with foreground content.
7. THE Dashboard SHALL apply smooth CSS transitions with duration no greater than 400ms on all interactive elements including hover, focus, and active states.

---

### Requirement 4: Visual Design — Dark Mode

**User Story:** As a user, I want a dark mode that maintains the same premium aesthetic, so that I can comfortably use the dashboard in low-light environments.

#### Acceptance Criteria

1. WHEN the user activates Dark_Mode, THE Dashboard SHALL switch the background to a deep navy gradient (base color in the range HSL 220°–240°, lightness 8%–15%).
2. WHILE Dark_Mode is active, THE Dashboard SHALL display soft neon-pink (HSL 330°–345°, saturation ≥ 70%, lightness 55%–70%) and muted gold accents in place of the pastel pink and lavender accents used in Light_Mode.
3. WHILE Dark_Mode is active, THE Dashboard SHALL maintain the glassmorphism card style with a `backdrop-filter: blur` radius between 12px and 20px and a card background opacity between 0.10 and 0.20.
4. THE Dashboard SHALL provide a toggle control with a minimum click/tap target size of 44×44px and a contrast ratio of at least 3:1 against its background to switch between Light_Mode and Dark_Mode.
5. WHEN the user toggles the theme, THE Dashboard SHALL persist the selected theme in Local_Storage and restore it on the next page load.
6. IF Local_Storage is unavailable when the theme preference is read on page load, THEN THE Dashboard SHALL default to Light_Mode without throwing an error or blocking the UI.

---

### Requirement 5: Greeting Widget

**User Story:** As a user, I want to see the current time, date, and a personalized greeting, so that the dashboard feels alive and welcoming.

#### Acceptance Criteria

1. WHILE the Dashboard page is open, THE Greeting_Widget SHALL update the displayed local time every second using `setInterval` or equivalent, without requiring a page reload.
2. THE Greeting_Widget SHALL display the current local date in the fixed format "Weekday, DD Month YYYY" (e.g., "Monday, 14 July 2025") with no abbreviations.
3. WHEN the local hour is between 05:00 and 11:59 inclusive, THE Greeting_Widget SHALL display the greeting "おはよう" (Good Morning).
4. WHEN the local hour is between 12:00 and 17:59 inclusive, THE Greeting_Widget SHALL display the greeting "こんにちは" (Good Afternoon).
5. WHEN the local hour is between 18:00 and 23:59 inclusive, THE Greeting_Widget SHALL display the greeting "こんばんは" (Good Evening).
6. WHEN the local hour is between 00:00 and 04:59 inclusive, THE Greeting_Widget SHALL display the greeting "こんばんは" (Good Evening).
7. WHERE a user-defined name of 1 to 50 characters is stored in Local_Storage, THE Greeting_Widget SHALL append the name to the greeting separated by a comma and space (e.g., "おはよう, Angga").
8. WHERE the stored name is an empty string or whitespace only, THE Greeting_Widget SHALL display the greeting without any name suffix.
9. THE Greeting_Widget SHALL include a small decorative Japanese label (e.g., "ご挨拶") rendered at a font weight strictly less than the font weight of the greeting text.

---

### Requirement 6: Custom Name Setting

**User Story:** As a user, I want to set my name in the dashboard, so that the greeting feels personal and is remembered across sessions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a text input and a save control that allow the user to enter and persist a custom display name of up to 50 characters.
2. WHEN the user saves a name, THE Dashboard SHALL persist it in Local_Storage under the key `"dashboard_user_name"`.
3. WHEN the page loads, THE Greeting_Widget SHALL read the name from Local_Storage under the key `"dashboard_user_name"` and display it in the greeting within 500ms of the page becoming interactive.
4. WHEN the user submits an empty or whitespace-only value as the name, THE Dashboard SHALL delete the stored name from Local_Storage and THE Greeting_Widget SHALL revert to displaying the greeting without a name suffix.
5. IF the user attempts to save a name exceeding 50 characters, THEN THE Dashboard SHALL display a Toast notification indicating the name is too long and SHALL NOT persist the oversized value.

---

### Requirement 7: Focus Timer

**User Story:** As a user, I want a countdown focus timer, so that I can work in structured time intervals using the Pomodoro technique.

#### Acceptance Criteria

1. THE Timer SHALL default to a 25-minute countdown (25:00) on initial load and after a reset.
2. WHEN the user presses Start and the timer is not already running, THE Timer SHALL begin counting down in one-second intervals.
3. WHEN the user presses Stop and the timer is currently running, THE Timer SHALL pause the countdown at the current remaining time.
4. WHEN the user presses Reset, THE Timer SHALL stop any active countdown and restore the display to 25:00.
5. WHILE the Timer is counting down, THE Timer SHALL display a pulse animation on the time display with a cycle duration of 1 second, synchronized to each countdown tick.
6. WHEN the countdown reaches 00:00, THE Timer SHALL stop within 1 second and update the time display color or show a completion message that is visually distinct from the running state within that same 1-second window.
7. THE Timer SHALL display the remaining time in MM:SS format at a minimum font size of 48px.
8. THE Timer SHALL include a small decorative Japanese label "集中" above the time display.

---

### Requirement 8: To-Do List

**User Story:** As a user, I want to manage a persistent task list, so that I can track what I need to accomplish.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input and a submit control for adding new tasks.
2. WHEN the user submits a new task with non-empty trimmed text, THE Todo_List SHALL append the task to the list and immediately persist the updated list to Local_Storage.
3. WHEN the page loads, THE Todo_List SHALL read all tasks from Local_Storage and render them before any user interaction is possible.
4. THE Todo_List SHALL provide an edit control for each task; WHEN the user activates the edit control, the task text SHALL become an inline editable field pre-populated with the current task text, and WHEN the user confirms the edit, the updated text SHALL be saved to Local_Storage immediately.
5. THE Todo_List SHALL provide a completion toggle for each task; WHEN a task's completion state changes, THE Todo_List SHALL apply a strikethrough style and reduce the text opacity to 0.5 via a CSS transition of 300ms or less.
6. THE Todo_List SHALL provide a delete control for each task; WHEN activated, THE Todo_List SHALL remove the task from the list and update Local_Storage immediately.
7. THE Todo_List SHALL include a small decorative Japanese label "タスク" above the task list.

---

### Requirement 9: Duplicate Task Prevention

**User Story:** As a user, I want to be warned before adding a duplicate task, so that I avoid cluttering my list with repeated entries.

#### Acceptance Criteria

1. WHEN the user attempts to add a task whose trimmed, case-insensitive text exactly matches the trimmed, case-insensitive text of any existing incomplete task in the Todo_List, THE Dashboard SHALL display a Toast notification warning the user that the task already exists and SHALL NOT add the task to the list.
2. THE Toast SHALL appear with a fade-in transition of 300ms, remain fully visible for 3 seconds, and then fade out with a fade-out transition of 300ms.
3. IF the user triggers a duplicate warning WHILE a duplicate-warning Toast is already visible, THEN THE Dashboard SHALL reset the Toast's 3-second visibility timer without creating a second Toast.
4. THE Toast SHALL use a background color, text color, and border style that match the active theme: in Light_Mode the card background and text colors, and in Dark_Mode the dark card background with neon-pink or gold border.

---

### Requirement 10: Quick Links

**User Story:** As a user, I want to save and launch favorite website shortcuts from the dashboard, so that I can access frequently visited sites in one click.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide a label input (maximum 50 characters) and a URL input (maximum 2048 characters) along with a save control for the user to add a new link.
2. WHEN a new link is saved, THE Quick_Links SHALL persist it in Local_Storage and render it as a pill-shaped button displaying the label text.
3. WHEN the user clicks a Quick_Links button, THE Dashboard SHALL open the associated URL in a new browser tab using `target="_blank"` and `rel="noopener noreferrer"`.
4. THE Quick_Links SHALL provide a remove control for each saved link.
5. WHEN the remove control is activated, THE Quick_Links SHALL delete the link from the list and update Local_Storage immediately.
6. WHEN the page loads, THE Quick_Links SHALL read and render all links previously saved in Local_Storage before any user interaction is possible.
7. THE Quick_Links SHALL include a small decorative Japanese label "リンク" above the links panel.
8. IF a user attempts to save a link with an empty label, a label exceeding 50 characters, an empty URL, or a URL that does not begin with `http://` or `https://`, THEN THE Quick_Links SHALL display a Toast notification describing the specific validation error, remain visible for 5 seconds, and SHALL NOT save the link.
9. IF the user attempts to save a link when 20 links are already stored, THEN THE Quick_Links SHALL display a Toast notification stating the maximum limit has been reached and SHALL NOT save the additional link.

---

### Requirement 11: Data Persistence

**User Story:** As a user, I want all my data to be automatically saved and restored, so that I never lose my tasks, links, or settings between sessions.

#### Acceptance Criteria

1. THE Dashboard SHALL persist the to-do task list, quick links collection, custom name, and selected theme in Local_Storage using distinct, namespaced keys, and SHALL write the updated value to Local_Storage immediately after each user-initiated change.
2. WHEN the page is loaded or refreshed, THE Dashboard SHALL first restore all persisted data from Local_Storage and then render the UI as two distinct sequential steps.
3. IF Local_Storage is unavailable or a read operation fails on page load, THEN THE Dashboard SHALL render with the following defaults — empty task list, empty quick links collection, no custom name, and Light_Mode theme — and SHALL NOT throw an unhandled JavaScript error.
4. IF a Local_Storage write operation fails at runtime, THEN THE Dashboard SHALL display a Toast notification informing the user that the data could not be saved and SHALL NOT throw an unhandled JavaScript error.

---

### Requirement 12: Performance and Responsiveness

**User Story:** As a user, I want the dashboard to load quickly and remain responsive, so that it feels smooth and efficient.

#### Acceptance Criteria

1. THE Dashboard SHALL render the initial visible UI within 3 seconds on a standard broadband connection (excluding Google Fonts load time).
2. THE Dashboard SHALL update the clock display with no perceptible lag; the interval between consecutive clock updates SHALL NOT deviate by more than 100ms from the 1000ms target when measured over any 10-second window.
3. THE Dashboard SHALL remain interactive — with no frozen or unresponsive UI — during all Local_Storage read and write operations.
4. THE Dashboard SHALL apply CSS animations and transitions using only compositor-accelerated properties (`transform`, `opacity`) wherever possible to maintain a consistent 60 fps frame rate on modern hardware.
