# TaskFlow — Modern To-Do List Application

> **CODSOFT Web Development Internship — Task 3**  
> A clean, responsive, and fully functional To-Do List & productivity dashboard built purely with **HTML5**, **CSS3**, **Vanilla JavaScript**, and the browser's **Local Storage API**.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla%20JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Storage](https://img.shields.io/badge/Storage-LocalStorage-4F46E5?style=flat-square)

---

## Overview

**TaskFlow** helps users organize daily tasks, prioritize important work, monitor deadlines, and track completion progress inside a modern productivity dashboard. Every action persists automatically in the browser's Local Storage with zero backend servers, frameworks, or external libraries required.

---

## Key Features

### Core Task Management
- **Add Tasks**: Create tasks with a title, description, category, priority level, and optional due date (via the inline Dashboard composer or the global `+ New Task` modal).
- **Input Validation & Duplicate Prevention**: Validates empty fields with clear inline error messages and prevents duplicate task titles (case-insensitive).
- **Keyboard Support**: Press `Enter` in the title field to submit immediately, `Ctrl/Cmd + Enter` inside the description textarea, `N` to open the new task modal, `/` to focus search, and `Esc` to close modals or menus.
- **Edit Tasks**: Update any existing task's title, description, category, priority, or due date in a clean modal with instant persistence.
- **Delete with Confirmation & Undo**: Custom confirmation dialog before deletion (toggleable in Settings) plus an instant **Undo** toast notification.
- **Complete / Reopen Tasks**: Interactive animated checkbox marks tasks as completed with distinct visual styling and strikethrough, or moves them back to pending.

### Dashboard & Live Analytics
- **Live Statistics Cards**: Tracks **Total**, **Completed**, **Pending**, and **Overdue** tasks in real time with clickable shortcuts to filtered views.
- **Overall Progress Ring & Sidebar Bar**: Animated completion percentage readout with time-of-day greeting and contextual status feedback.
- **Category Breakdown**: Per-category completion progress bars covering all six categories.
- **Priority Distribution Chart**: Pure SVG donut chart showing active pending tasks across High, Medium, and Low urgency levels.
- **Upcoming Deadlines**: Highlights overdue tasks and deadlines due within the next 7 days.

### Search, Filtering & Sorting
- Real-time search by task title (global header search and per-view search bars).
- Composable filters for **Status** (`All`, `Pending`, `Completed`, `Overdue`), **Category**, and **Priority**.
- Sorting by **Newest First**, **Due Date (Earliest / Latest)**, **Priority (High ↔ Low)**, and **Title (A → Z)**.
- Active filter chips and one-click **Reset Filters** without losing any saved data.

### Productivity & Bonus Features
- **Six Categories**: Personal, Work, Study, Shopping, Health, and Other — each with a distinct color and icon.
- **Three Priority Levels**: High, Medium, and Low with colored left card accents and pill badges.
- **Timezone-Safe Due Dates**: Local calendar date parsing avoids off-by-one UTC bugs, with quick chips (`Today`, `Tomorrow`, `Next Week`).
- **Light & Dark Mode**: Persistent theme toggle synced across sidebar, header, and Settings (respects system color preference on first load).
- **Clear Completed Tasks**: One-click bulk removal with confirmation modal.
- **Toast Notifications & Empty States**: Contextual feedback toasts and friendly empty-state illustrations.
- **Task Timestamps**: Automatic creation timestamp recorded and shown on each task card.
- **Data Management (Settings)**: View Local Storage usage, toggle compact card density, configure default sort order, **Export / Import JSON backups**, load demo tasks, or reset all data.
- **Cross-Tab Sync & Hash Routing**: Syncs automatically across open tabs and supports clean hash URLs (`#dashboard`, `#all`, `#pending`, `#completed`, `#categories`, `#settings`).

---

## Website Sections

1. **Dashboard** — Progress hero banner, KPI cards, inline Quick Add form, Category Breakdown, Priority Donut Chart, Upcoming Deadlines, and Recent Tasks.
2. **All Tasks** — Full task manager with search, status tabs, category/priority filters, sorting, and Clear Completed.
3. **Pending Tasks** — Focused list of incomplete tasks with `All Pending`, `Overdue Only`, and `Due Soon (7d)` tabs.
4. **Completed Tasks** — History of finished tasks with summary banner and Clear Completed action.
5. **Categories** — Visual category card grid showing counts, completion bars, overdue alerts, and filtered tasks underneath.
6. **Settings** — Theme preview cards, preferences, Local Storage metrics, JSON export/import, keyboard shortcuts, and project info.

---

## Technologies Used

- **HTML5** — Semantic markup and accessible ARIA roles/labels
- **CSS3** — CSS custom properties (theming), Flexbox, CSS Grid, transitions, animations, and responsive media queries
- **Vanilla JavaScript (ES6+)** — Modular state management, safe XSS-escaped rendering, validation, filtering/sorting engine, and event delegation
- **Browser Local Storage API** — Client-side persistence for tasks, theme, and user preferences

---

## Project Folder Structure

```text
todo-list/
│
├── index.html                  # Main semantic HTML5 structure & modals
│
├── css/
│   └── style.css               # Complete responsive CSS3 + Light/Dark themes
│
├── js/
│   └── script.js               # State, Local Storage, CRUD, filters, charts & UI logic
│
├── assets/
│   └── icons/
│       ├── favicon.svg         # Browser tab icon
│       ├── logo.svg            # Brand logo mark
│       └── empty-state.svg     # Empty-state illustration
│
└── README.md                   # Project documentation & deployment guide
```

---

## Running Locally

No build step, npm install, or backend server is required.

1. Download or clone this repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd todo-list
   ```
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — **or** serve it with a local static server such as VS Code Live Server.

> On first visit, TaskFlow loads a small set of realistic sample tasks (dated relative to today) so you can immediately explore stats, overdue alerts, and charts. Delete them individually or via **Settings → Delete All Tasks** to start fresh — refreshing will preserve your exact empty or customized list.

---

## Deploying to GitHub Pages

All asset paths are relative (`./css/style.css`, `./js/script.js`, `./assets/icons/...`), and `index.html` sits at the repository root — ready for instant GitHub Pages hosting:

1. Create a new **public** repository on GitHub.
2. Push the contents of the `todo-list/` folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: TaskFlow To-Do List App (CODSOFT Task 3)"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
5. After 1–2 minutes, your live app will be available at:
   `https://<your-username>.github.io/<your-repo-name>/`

---

## Testing Checklist

- [x] Add new tasks (inline form and modal, button click and `Enter` key)
- [x] Empty field validation and duplicate title prevention
- [x] Edit existing tasks with immediate Local Storage persistence
- [x] Delete tasks with confirmation dialog and Undo toast
- [x] Toggle tasks between Completed and Pending
- [x] Local Storage persistence across page refreshes
- [x] Real-time search by title
- [x] Status, category, and priority filters combined with sorting
- [x] Due date display, overdue highlighting, and upcoming deadlines
- [x] Light/Dark theme persistence
- [x] Clear Completed confirmation and empty-state rendering
- [x] Responsive desktop, tablet, and mobile layouts

---

## License

Created for educational submission as part of the **CODSOFT Web Development Internship (Task 3)**. Free to learn from, adapt, and extend.
