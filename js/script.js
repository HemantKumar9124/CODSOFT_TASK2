/* ==========================================================================
   TaskFlow — Modern To-Do List Application
   Vanilla JavaScript (ES6+) · Zero Frameworks · Local Storage Persistence
   CODSOFT Web Development Internship — Task 3
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. CONSTANTS & CONFIGURATION
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    TASKS: "taskflow_tasks",
    THEME: "taskflow_theme",
    SETTINGS: "taskflow_settings",
  };

  const VALID_VIEWS = ["dashboard", "all", "pending", "completed", "categories", "settings"];

  const VIEW_META = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Plan your day and track every goal.",
    },
    all: {
      title: "All Tasks",
      subtitle: "Search, filter, sort, and manage every task in one place.",
    },
    pending: {
      title: "Pending Tasks",
      subtitle: "Stay focused on what still needs to get done.",
    },
    completed: {
      title: "Completed Tasks",
      subtitle: "Review your accomplishments and keep your list tidy.",
    },
    categories: {
      title: "Categories",
      subtitle: "Organize tasks across every area of your life.",
    },
    settings: {
      title: "Settings",
      subtitle: "Customize your workspace, theme, and local data.",
    },
  };

  const CATEGORIES = [
    {
      name: "Personal",
      slug: "personal",
      color: "#7c3aed",
      softBg: "var(--violet-soft)",
      textColor: "var(--violet)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
    },
    {
      name: "Work",
      slug: "work",
      color: "#2563eb",
      softBg: "var(--blue-soft)",
      textColor: "var(--blue)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
    },
    {
      name: "Study",
      slug: "study",
      color: "#4f46e5",
      softBg: "var(--primary-soft)",
      textColor: "var(--primary)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>',
    },
    {
      name: "Shopping",
      slug: "shopping",
      color: "#d97706",
      softBg: "var(--amber-soft)",
      textColor: "var(--amber)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>',
    },
    {
      name: "Health",
      slug: "health",
      color: "#0d9488",
      softBg: "var(--teal-soft)",
      textColor: "var(--teal)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
    },
    {
      name: "Other",
      slug: "other",
      color: "#64748b",
      softBg: "var(--slate-tag-soft)",
      textColor: "var(--slate-tag)",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
    },
  ];

  const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.name, c]));
  const VALID_PRIORITIES = ["High", "Medium", "Low"];
  const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

  const DEFAULT_SETTINGS = {
    confirmDelete: true,
    compactMode: false,
    defaultSort: "newest",
  };

  const HERO_RING_CIRCUMFERENCE = 2 * Math.PI * 42; // 263.89
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * 56;     // 351.86

  /* ------------------------------------------------------------------------
     2. APPLICATION STATE
     ------------------------------------------------------------------------ */
  const state = {
    tasks: [],
    theme: "light",
    settings: { ...DEFAULT_SETTINGS },
    currentView: "dashboard",
    selectedCategory: "Personal",
    filters: {
      status: "all",       // all | pending | completed | overdue
      category: "all",
      priority: "all",
      search: "",
      sort: "newest",
    },
    pendingView: {
      mode: "all",         // all | overdue | upcoming
      search: "",
      category: "all",
      sort: "dueAsc",
    },
    completedSearch: "",
  };

  // Holds the callback for the currently open confirmation modal
  let pendingConfirmAction = null;
  // Remembers which element opened a modal to restore focus on close
  let lastFocusedElement = null;

  /* ------------------------------------------------------------------------
     3. DOM ELEMENT CACHE
     ------------------------------------------------------------------------ */
  const el = {};

  function cacheElements() {
    const ids = [
      "sidebar", "sidebarBackdrop", "sidebarCloseBtn", "menuToggleBtn",
      "pageTitle", "pageSubtitle", "globalSearchInput",
      "headerThemeToggle", "sidebarThemeToggle", "sidebarThemeLabel", "newTaskBtn",
      "badgeAll", "badgePending", "badgeCompleted",
      "sidebarProgressPct", "sidebarProgressFill", "sidebarProgressText",
      "todayDateLabel", "greetingText", "heroStatusText", "heroRingCircle", "heroRingPct",
      "statTotal", "statTotalPill", "statTotalBar", "statTotalFoot",
      "statCompleted", "statCompletedPill", "statCompletedBar", "statCompletedFoot",
      "statPending", "statPendingPill", "statPendingBar", "statPendingFoot",
      "statOverdue", "statOverduePill", "statOverdueBar", "statOverdueFoot",
      "quickAddForm", "quickTitle", "quickDescription", "quickCategory",
      "quickPriority", "quickDueDate", "quickTitleError", "quickDescriptionError", "quickFormError",
      "dashboardCategoryBreakdown", "dashboardPriorityChart", "dashboardDeadlines", "dashboardRecentTasks",
      "tabCountAll", "tabCountPending", "tabCountCompleted", "tabCountOverdue",
      "clearCompletedAllBtn", "allSearchInput", "filterCategory", "filterPriority",
      "sortTasks", "resetFiltersBtn", "allTasksResultText", "activeFilterChips", "allTasksList",
      "pendingTabAll", "pendingTabOverdue", "pendingTabUpcoming",
      "pendingSearchInput", "pendingCategoryFilter", "pendingSortSelect", "pendingTasksList",
      "completedBannerTitle", "completedBannerSub", "completedSearchInput",
      "clearCompletedBtn", "completedTasksList",
      "categoriesGrid", "selectedCategoryTitle", "selectedCategorySub",
      "addInCategoryBtn", "addInCategoryBtnLabel", "categoryTasksList",
      "prefConfirmDelete", "prefCompactMode", "prefDefaultSort",
      "storageTaskCount", "storageBytesUsed", "storageThemeValue",
      "exportDataBtn", "importDataBtn", "importFileInput", "loadSamplesBtn",
      "settingsClearCompletedBtn", "deleteAllDataBtn",
      "taskModalOverlay", "taskModalTitle", "taskModalSubtitle", "closeTaskModalBtn",
      "modalTaskForm", "modalTaskId", "modalTitle", "modalTitleCount", "modalTitleError",
      "modalDescription", "modalDescCount", "modalDescriptionError",
      "modalCategory", "modalPriority", "modalDueDate", "modalFormError",
      "cancelTaskModalBtn", "saveTaskModalBtn",
      "confirmModalOverlay", "confirmIconWrap", "confirmModalTitle",
      "confirmModalMessage", "confirmCancelBtn", "confirmAcceptBtn",
      "toastContainer",
    ];
    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  /* ------------------------------------------------------------------------
     4. LOCAL STORAGE LAYER
     ------------------------------------------------------------------------ */
  function safeReadStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      showToast("Could not save to Local Storage. Check browser storage permissions.", "error");
      return false;
    }
  }

  function loadTasksFromStorage() {
    const raw = safeReadStorage(STORAGE_KEYS.TASKS);

    // First-time visit: seed a few helpful demo tasks so the dashboard shines immediately
    if (raw === null) {
      const starterTasks = createSampleTasks();
      state.tasks = starterTasks;
      saveTasksToStorage();
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.tasks = parsed.map(normalizeTask).filter(Boolean);
      } else {
        state.tasks = [];
      }
    } catch {
      state.tasks = [];
    }
  }

  function saveTasksToStorage() {
    safeWriteStorage(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
  }

  function loadThemeFromStorage() {
    const saved = safeReadStorage(STORAGE_KEYS.THEME);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
    // Respect OS preference when no theme has been saved yet
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function saveThemeToStorage(theme) {
    safeWriteStorage(STORAGE_KEYS.THEME, theme);
  }

  function loadSettingsFromStorage() {
    const raw = safeReadStorage(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    try {
      const parsed = JSON.parse(raw);
      return {
        confirmDelete: typeof parsed.confirmDelete === "boolean" ? parsed.confirmDelete : true,
        compactMode: typeof parsed.compactMode === "boolean" ? parsed.compactMode : false,
        defaultSort: ["newest", "dueAsc", "dueDesc", "priorityDesc", "priorityAsc", "titleAsc"].includes(parsed.defaultSort)
          ? parsed.defaultSort
          : "newest",
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettingsToStorage() {
    safeWriteStorage(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
  }

  /**
   * Validates and sanitizes a task record coming from Local Storage or JSON import.
   */
  function normalizeTask(item) {
    if (!item || typeof item !== "object") return null;
    const title = typeof item.title === "string" ? item.title.trim().slice(0, 100) : "";
    const description = typeof item.description === "string" ? item.description.trim().slice(0, 400) : "";
    if (!title) return null;

    const nowIso = new Date().toISOString();
    const category = CATEGORY_MAP[item.category] ? item.category : "Other";
    const priority = VALID_PRIORITIES.includes(item.priority) ? item.priority : "Medium";
    const dueDate = isValidDateString(item.dueDate) ? item.dueDate : "";
    const completed = Boolean(item.completed);

    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : generateId(),
      title,
      description: description || "No description provided.",
      category,
      priority,
      dueDate,
      completed,
      createdAt: isValidIsoDate(item.createdAt) ? item.createdAt : nowIso,
      updatedAt: isValidIsoDate(item.updatedAt) ? item.updatedAt : nowIso,
      completedAt: completed && isValidIsoDate(item.completedAt) ? item.completedAt : completed ? nowIso : null,
    };
  }

  function getLocalStorageUsageBytes() {
    let total = 0;
    Object.values(STORAGE_KEYS).forEach((key) => {
      const value = safeReadStorage(key);
      if (value !== null) {
        total += (key.length + value.length) * 2; // UTF-16 byte estimate
      }
    });
    return total;
  }

  /* ------------------------------------------------------------------------
     5. SAMPLE DATA GENERATOR (Dynamic relative to today's date)
     ------------------------------------------------------------------------ */
  function createSampleTasks() {
    const now = Date.now();
    return [
      {
        id: generateId(),
        title: "Submit CODSOFT Task 3 repository",
        description: "Push clean HTML, CSS, and JavaScript files to GitHub and verify the live GitHub Pages deployment.",
        category: "Study",
        priority: "High",
        dueDate: getOffsetLocalDateString(0),
        completed: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
        completedAt: null,
      },
      {
        id: generateId(),
        title: "Review quarterly sprint goals",
        description: "Prepare slide notes and highlight blockers before the weekly team check-in.",
        category: "Work",
        priority: "High",
        dueDate: getOffsetLocalDateString(-2),
        completed: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
        completedAt: null,
      },
      {
        id: generateId(),
        title: "Buy weekly groceries",
        description: "Pick up fresh vegetables, oats, Greek yogurt, coffee beans, and almond milk.",
        category: "Shopping",
        priority: "Medium",
        dueDate: getOffsetLocalDateString(1),
        completed: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
        completedAt: null,
      },
      {
        id: generateId(),
        title: "Evening 30-minute jog",
        description: "Easy recovery pace around the park followed by stretching and hydration.",
        category: "Health",
        priority: "Medium",
        dueDate: getOffsetLocalDateString(2),
        completed: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
        completedAt: null,
      },
      {
        id: generateId(),
        title: "Organize desktop project folders",
        description: "Archive old internship drafts and back up design icons into one clean folder.",
        category: "Personal",
        priority: "Low",
        dueDate: getOffsetLocalDateString(5),
        completed: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
        completedAt: null,
      },
      {
        id: generateId(),
        title: "Design responsive CSS grid layout",
        description: "Build mobile bottom navigation and desktop sidebar breakpoints with light and dark tokens.",
        category: "Study",
        priority: "Medium",
        dueDate: getOffsetLocalDateString(-1),
        completed: true,
        createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
        completedAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
      },
      {
        id: generateId(),
        title: "Renew cloud backup subscription",
        description: "Verify annual billing receipt and store the invoice PDF in the finance folder.",
        category: "Other",
        priority: "Low",
        dueDate: getOffsetLocalDateString(-3),
        completed: true,
        createdAt: new Date(now - 1000 * 60 * 60 * 96).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
        completedAt: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
      },
    ];
  }

  /* ------------------------------------------------------------------------
     6. DATE, STRING & VALIDATION HELPERS
     ------------------------------------------------------------------------ */
  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "tf_" + window.crypto.randomUUID();
    }
    return "tf_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeTitleKey(title) {
    return title.trim().replace(/\s+/g, " ").toLowerCase();
  }

  function toLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getOffsetLocalDateString(offsetDays) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return toLocalDateString(d);
  }

  function isValidDateString(str) {
    if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const [y, m, d] = str.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function isValidIsoDate(str) {
    return typeof str === "string" && !Number.isNaN(Date.parse(str));
  }

  /**
   * Parses YYYY-MM-DD in local time to prevent UTC off-by-one bugs.
   */
  function parseLocalDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function getDaysDiffFromToday(dateStr) {
    if (!isValidDateString(dateStr)) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = parseLocalDate(dateStr);
    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.round((target.getTime() - today.getTime()) / msPerDay);
  }

  function isTaskOverdue(task) {
    if (!task || task.completed || !task.dueDate) return false;
    const diff = getDaysDiffFromToday(task.dueDate);
    return diff !== null && diff < 0;
  }

  function isTaskUpcoming(task) {
    if (!task || task.completed || !task.dueDate) return false;
    const diff = getDaysDiffFromToday(task.dueDate);
    return diff !== null && diff >= 0 && diff <= 7;
  }

  function formatDueDate(task) {
    if (!task.dueDate) return null;
    const diff = getDaysDiffFromToday(task.dueDate);
    const dateObj = parseLocalDate(task.dueDate);
    const shortFormatted = dateObj.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: dateObj.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });

    if (task.completed) {
      return { text: `Due ${shortFormatted}`, badgeClass: "badge-date", shortText: shortFormatted };
    }

    if (diff < 0) {
      const daysLate = Math.abs(diff);
      return {
        text: daysLate === 1 ? `Overdue · Yesterday` : `Overdue · ${daysLate}d ago`,
        shortText: `${daysLate}d overdue`,
        badgeClass: "badge-date overdue",
        deadlineClass: "is-overdue",
        deadlineBadgeClass: "overdue",
      };
    }

    if (diff === 0) {
      return {
        text: "Due Today",
        shortText: "Today",
        badgeClass: "badge-date today",
        deadlineClass: "is-today",
        deadlineBadgeClass: "today",
      };
    }

    if (diff === 1) {
      return {
        text: "Due Tomorrow",
        shortText: "Tomorrow",
        badgeClass: "badge-date upcoming",
        deadlineClass: "is-soon",
        deadlineBadgeClass: "soon",
      };
    }

    if (diff <= 7) {
      return {
        text: `Due ${shortFormatted} (${diff}d)`,
        shortText: `In ${diff}d`,
        badgeClass: "badge-date upcoming",
        deadlineClass: "is-soon",
        deadlineBadgeClass: "soon",
      };
    }

    return {
      text: `Due ${shortFormatted}`,
      shortText: shortFormatted,
      badgeClass: "badge-date",
      deadlineClass: "",
      deadlineBadgeClass: "soon",
    };
  }

  function formatTimestamp(isoString) {
    if (!isValidIsoDate(isoString)) return "";
    const date = new Date(isoString);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function formatGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning!";
    if (hour < 17) return "Good afternoon!";
    return "Good evening!";
  }

  /**
   * Validates task title, description, category, priority, and duplicates.
   */
  function validateTaskFields({ title, description, category, priority }, excludeId = null) {
    const errors = {
      title: "",
      description: "",
      banner: "",
    };

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (!trimmedTitle) {
      errors.title = "Task title is required.";
    } else if (trimmedTitle.length > 100) {
      errors.title = "Task title must be 100 characters or fewer.";
    }

    if (!trimmedDesc) {
      errors.description = "Task description is required.";
    } else if (trimmedDesc.length > 400) {
      errors.description = "Description must be 400 characters or fewer.";
    }

    if (!trimmedTitle && !trimmedDesc) {
      errors.banner = "Please enter both a task title and description before saving.";
    }

    if (!errors.title) {
      const normalized = normalizeTitleKey(trimmedTitle);
      const duplicate = state.tasks.find(
        (task) => task.id !== excludeId && normalizeTitleKey(task.title) === normalized
      );
      if (duplicate) {
        errors.title = duplicate.completed
          ? "A completed task with this title already exists. Reopen or rename it."
          : "A task with this title already exists. Please use a unique title.";
      }
    }

    if (!CATEGORY_MAP[category]) {
      errors.banner = "Please select a valid category.";
    }
    if (!VALID_PRIORITIES.includes(priority)) {
      errors.banner = "Please select a valid priority level.";
    }

    const isValid = !errors.title && !errors.description && !errors.banner;
    return { isValid, errors };
  }

  /* ------------------------------------------------------------------------
     7. TASK CRUD OPERATIONS
     ------------------------------------------------------------------------ */
  function addTask({ title, description, category, priority, dueDate }) {
    const nowIso = new Date().toISOString();
    const newTask = {
      id: generateId(),
      title: title.trim(),
      description: description.trim(),
      category: CATEGORY_MAP[category] ? category : "Personal",
      priority: VALID_PRIORITIES.includes(priority) ? priority : "Medium",
      dueDate: isValidDateString(dueDate) ? dueDate : "",
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    };

    state.tasks.unshift(newTask);
    saveTasksToStorage();
    renderApp();
    showToast(`Added "${truncate(newTask.title, 34)}".`, "success");
    return newTask;
  }

  function updateTask(id, { title, description, category, priority, dueDate }) {
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;

    const existing = state.tasks[index];
    const updated = {
      ...existing,
      title: title.trim(),
      description: description.trim(),
      category: CATEGORY_MAP[category] ? category : existing.category,
      priority: VALID_PRIORITIES.includes(priority) ? priority : existing.priority,
      dueDate: isValidDateString(dueDate) ? dueDate : "",
      updatedAt: new Date().toISOString(),
    };

    state.tasks[index] = updated;
    saveTasksToStorage();
    renderApp();
    showToast(`Updated "${truncate(updated.title, 34)}".`, "info");
    return updated;
  }

  function toggleTaskCompletion(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    task.updatedAt = new Date().toISOString();
    task.completedAt = task.completed ? task.updatedAt : null;

    saveTasksToStorage();
    renderApp();
    if (task.completed) {
      showToast(`Completed "${truncate(task.title, 34)}".`, "success");
    } else {
      showToast(`Moved "${truncate(task.title, 34)}" back to pending.`, "info");
    }
  }

  function requestDeleteTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;

    if (!state.settings.confirmDelete) {
      executeDeleteTask(id);
      return;
    }

    openConfirmModal({
      title: "Delete Task?",
      message: `Are you sure you want to permanently delete "${task.title}"?`,
      confirmLabel: "Delete Task",
      tone: "danger",
      onConfirm: () => executeDeleteTask(id),
    });
  }

  function executeDeleteTask(id) {
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) return;

    const [removed] = state.tasks.splice(index, 1);
    saveTasksToStorage();
    renderApp();

    showToast(`Deleted "${truncate(removed.title, 30)}".`, "warning", {
      undoLabel: "Undo",
      onUndo: () => {
        state.tasks.splice(Math.min(index, state.tasks.length), 0, removed);
        saveTasksToStorage();
        renderApp();
        showToast(`Restored "${truncate(removed.title, 30)}".`, "success");
      },
    });
  }

  function requestClearCompleted() {
    const completedCount = state.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      showToast("There are no completed tasks to clear.", "info");
      return;
    }

    openConfirmModal({
      title: "Clear Completed Tasks?",
      message: `This will permanently remove ${completedCount} completed ${completedCount === 1 ? "task" : "tasks"} from Local Storage.`,
      confirmLabel: `Clear ${completedCount} ${completedCount === 1 ? "Task" : "Tasks"}`,
      tone: "danger",
      onConfirm: () => {
        state.tasks = state.tasks.filter((t) => !t.completed);
        saveTasksToStorage();
        renderApp();
        showToast(`Cleared ${completedCount} completed ${completedCount === 1 ? "task" : "tasks"}.`, "success");
      },
    });
  }

  function requestDeleteAllData() {
    if (state.tasks.length === 0) {
      showToast("Your task list is already empty.", "info");
      return;
    }

    openConfirmModal({
      title: "Delete All Tasks?",
      message: `You are about to permanently erase all ${state.tasks.length} saved tasks. This action cannot be undone.`,
      confirmLabel: "Delete Everything",
      tone: "danger",
      onConfirm: () => {
        state.tasks = [];
        saveTasksToStorage();
        renderApp();
        showToast("All tasks have been deleted from Local Storage.", "warning");
      },
    });
  }

  function handleLoadSampleTasks() {
    const samples = createSampleTasks();
    const existingKeys = new Set(state.tasks.map((t) => normalizeTitleKey(t.title)));
    const newOnes = samples.filter((s) => !existingKeys.has(normalizeTitleKey(s.title)));

    if (newOnes.length === 0) {
      showToast("Demo tasks are already in your workspace.", "info");
      return;
    }

    state.tasks = [...newOnes, ...state.tasks];
    saveTasksToStorage();
    renderApp();
    showToast(`Loaded ${newOnes.length} demo ${newOnes.length === 1 ? "task" : "tasks"}.`, "success");
  }

  /* ------------------------------------------------------------------------
     8. STATISTICS, FILTERING & SORTING ENGINE
     ------------------------------------------------------------------------ */
  function computeStats() {
    const total = state.tasks.length;
    let completed = 0;
    let overdue = 0;
    const categoryTotals = {};
    const priorityActive = { High: 0, Medium: 0, Low: 0 };

    CATEGORIES.forEach((cat) => {
      categoryTotals[cat.name] = { total: 0, completed: 0, pending: 0, overdue: 0 };
    });

    state.tasks.forEach((task) => {
      const catStats = categoryTotals[task.category] || categoryTotals.Other;
      catStats.total += 1;

      if (task.completed) {
        completed += 1;
        catStats.completed += 1;
      } else {
        catStats.pending += 1;
        if (PRIORITY_RANK[task.priority]) {
          priorityActive[task.priority] += 1;
        }
        if (isTaskOverdue(task)) {
          overdue += 1;
          catStats.overdue += 1;
        }
      }
    });

    const pending = total - completed;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;
    const overduePct = total > 0 ? Math.round((overdue / total) * 100) : 0;
    const activeCategories = Object.values(categoryTotals).filter((c) => c.total > 0).length;

    return {
      total,
      completed,
      pending,
      overdue,
      completionPct,
      pendingPct,
      overduePct,
      activeCategories,
      categoryTotals,
      priorityActive,
    };
  }

  function sortTasksArray(list, sortKey) {
    const copy = [...list];
    copy.sort((a, b) => {
      switch (sortKey) {
        case "dueAsc": {
          // Tasks without due dates sink to the bottom
          if (!a.dueDate && !b.dueDate) return b.createdAt.localeCompare(a.createdAt);
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        }
        case "dueDesc": {
          if (!a.dueDate && !b.dueDate) return b.createdAt.localeCompare(a.createdAt);
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return b.dueDate.localeCompare(a.dueDate) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        }
        case "priorityDesc":
          return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || b.createdAt.localeCompare(a.createdAt);
        case "priorityAsc":
          return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.createdAt.localeCompare(a.createdAt);
        case "titleAsc":
          return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
        case "newest":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return copy;
  }

  function getFilteredAllTasks() {
    const { status, category, priority, search, sort } = state.filters;
    const query = search.trim().toLowerCase();

    const filtered = state.tasks.filter((task) => {
      if (status === "completed" && !task.completed) return false;
      if (status === "pending" && task.completed) return false;
      if (status === "overdue" && !isTaskOverdue(task)) return false;
      if (category !== "all" && task.category !== category) return false;
      if (priority !== "all" && task.priority !== priority) return false;
      if (query && !task.title.toLowerCase().includes(query)) return false;
      return true;
    });

    return sortTasksArray(filtered, sort);
  }

  function getFilteredPendingTasks() {
    const { mode, search, category, sort } = state.pendingView;
    const query = search.trim().toLowerCase();

    const filtered = state.tasks.filter((task) => {
      if (task.completed) return false;
      if (mode === "overdue" && !isTaskOverdue(task)) return false;
      if (mode === "upcoming" && !isTaskUpcoming(task)) return false;
      if (category !== "all" && task.category !== category) return false;
      if (query && !task.title.toLowerCase().includes(query)) return false;
      return true;
    });

    return sortTasksArray(filtered, sort);
  }

  function getFilteredCompletedTasks() {
    const query = state.completedSearch.trim().toLowerCase();
    const filtered = state.tasks.filter((task) => {
      if (!task.completed) return false;
      if (query && !task.title.toLowerCase().includes(query)) return false;
      return true;
    });
    return filtered.sort((a, b) => (b.completedAt || b.updatedAt).localeCompare(a.completedAt || a.updatedAt));
  }

  function hasActiveAllFilters() {
    const f = state.filters;
    return f.status !== "all" || f.category !== "all" || f.priority !== "all" || f.search.trim() !== "";
  }

  function resetAllFilters() {
    state.filters.status = "all";
    state.filters.category = "all";
    state.filters.priority = "all";
    state.filters.search = "";
    state.filters.sort = state.settings.defaultSort;
    syncFilterInputsToDOM();
    renderAllTasksView();
  }

  /* ------------------------------------------------------------------------
     9. RENDERING FUNCTIONS
     ------------------------------------------------------------------------ */
  function renderApp() {
    const stats = computeStats();
    renderSidebarAndHeader(stats);
    renderDashboardView(stats);
    renderAllTasksView(stats);
    renderPendingTasksView(stats);
    renderCompletedTasksView(stats);
    renderCategoriesView(stats);
    renderSettingsView();
  }

  function renderSidebarAndHeader(stats) {
    // Sidebar live counters
    el.badgeAll.textContent = stats.total;
    el.badgePending.textContent = stats.pending;
    el.badgeCompleted.textContent = stats.completed;

    // Sidebar progress widget
    el.sidebarProgressPct.textContent = `${stats.completionPct}%`;
    el.sidebarProgressFill.style.width = `${stats.completionPct}%`;
    el.sidebarProgressText.textContent = `${stats.completed} of ${stats.total} ${stats.total === 1 ? "task" : "tasks"} completed`;

    // Active view heading
    const meta = VIEW_META[state.currentView] || VIEW_META.dashboard;
    el.pageTitle.textContent = meta.title;
    el.pageSubtitle.textContent = meta.subtitle;

    // Active nav button states (sidebar + mobile bottom bar)
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("brand")) return;
      const isActive = btn.getAttribute("data-nav") === state.currentView;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    // Clear Completed buttons enabled state
    const noCompleted = stats.completed === 0;
    el.clearCompletedAllBtn.disabled = noCompleted;
    el.clearCompletedBtn.disabled = noCompleted;
    el.settingsClearCompletedBtn.disabled = noCompleted;
  }

  function renderDashboardView(stats) {
    // Hero banner
    const todayFormatted = new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    el.todayDateLabel.textContent = todayFormatted;
    el.greetingText.textContent = `${formatGreeting()} Stay focused on what matters.`;

    if (stats.total === 0) {
      el.heroStatusText.textContent = "Your workspace is clean. Add your first task below to start tracking progress.";
    } else if (stats.overdue > 0) {
      el.heroStatusText.textContent = `You have ${stats.overdue} overdue ${stats.overdue === 1 ? "task" : "tasks"} and ${stats.pending} pending. Tackle the urgent ones first!`;
    } else if (stats.pending === 0) {
      el.heroStatusText.textContent = "All tasks completed! Take a breather or plan your next milestone.";
    } else if (stats.completionPct >= 60) {
      el.heroStatusText.textContent = `Great momentum — ${stats.completionPct}% done with only ${stats.pending} ${stats.pending === 1 ? "task" : "tasks"} left.`;
    } else {
      el.heroStatusText.textContent = `${stats.completed} done and ${stats.pending} pending. Every completed task counts!`;
    }

    // Animated hero progress ring
    const ringOffset = HERO_RING_CIRCUMFERENCE - (stats.completionPct / 100) * HERO_RING_CIRCUMFERENCE;
    el.heroRingCircle.style.strokeDasharray = String(HERO_RING_CIRCUMFERENCE);
    el.heroRingCircle.style.strokeDashoffset = String(ringOffset);
    el.heroRingPct.textContent = `${stats.completionPct}%`;

    // 4 Stat cards
    el.statTotal.textContent = stats.total;
    el.statTotalPill.textContent = `${stats.activeCategories} tags`;
    el.statTotalBar.style.width = stats.total > 0 ? "100%" : "0%";
    el.statTotalFoot.textContent = stats.activeCategories === 1 ? "1 category active" : `${stats.activeCategories} categories active`;

    el.statCompleted.textContent = stats.completed;
    el.statCompletedPill.textContent = `${stats.completionPct}%`;
    el.statCompletedBar.style.width = `${stats.completionPct}%`;
    el.statCompletedFoot.textContent = stats.completed === 0 ? "Complete a task to get started" : "Great progress so far";

    el.statPending.textContent = stats.pending;
    el.statPendingPill.textContent = `${stats.pendingPct}%`;
    el.statPendingBar.style.width = `${stats.pendingPct}%`;
    el.statPendingFoot.textContent = stats.pending === 0 ? "Nothing pending right now" : `${stats.priorityActive.High} high priority`;

    el.statOverdue.textContent = stats.overdue;
    el.statOverduePill.textContent = `${stats.overduePct}%`;
    el.statOverdueBar.style.width = `${stats.overduePct}%`;
    el.statOverdueFoot.textContent = stats.overdue === 0 ? "You're right on schedule" : "Needs immediate attention";

    // Category Breakdown
    el.dashboardCategoryBreakdown.innerHTML = CATEGORIES.map((cat) => {
      const s = stats.categoryTotals[cat.name];
      const pct = s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0;
      return `
        <button type="button" class="breakdown-item" data-jump-category="${escapeHTML(cat.name)}">
          <div class="breakdown-head">
            <span class="breakdown-name">
              <span class="breakdown-dot" style="background:${cat.color}"></span>
              ${escapeHTML(cat.name)}
            </span>
            <span class="breakdown-meta">${s.completed}/${s.total} done (${pct}%)</span>
          </div>
          <div class="progress-track progress-track-xs">
            <div class="progress-fill" style="width:${pct}%; background:${cat.color}"></div>
          </div>
        </button>
      `;
    }).join("");

    // Priority Donut Chart (pure SVG)
    renderPriorityDonut(stats);

    // Upcoming Deadlines (overdue + next 7 days, max 5)
    const deadlineTasks = state.tasks
      .filter((t) => !t.completed && t.dueDate && getDaysDiffFromToday(t.dueDate) <= 7)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority])
      .slice(0, 5);

    if (deadlineTasks.length === 0) {
      el.dashboardDeadlines.innerHTML = createEmptyStateHTML({
        title: "No urgent deadlines",
        text: "No overdue tasks or upcoming deadlines in the next 7 days.",
        compact: true,
      });
    } else {
      el.dashboardDeadlines.innerHTML = deadlineTasks.map((task) => {
        const due = formatDueDate(task);
        return `
          <div class="deadline-item ${due.deadlineClass || ""}">
            <button type="button" class="task-check" data-action="toggle" data-task-id="${escapeHTML(task.id)}" role="checkbox" aria-checked="false" aria-label="Mark ${escapeHTML(task.title)} as completed">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
            <div class="deadline-main">
              <div class="deadline-title">${escapeHTML(task.title)}</div>
              <div class="deadline-meta">
                <span>${escapeHTML(task.category)}</span>
                <span>•</span>
                <span>${escapeHTML(task.priority)} priority</span>
              </div>
            </div>
            <span class="deadline-badge ${due.deadlineBadgeClass || "soon"}">${escapeHTML(due.shortText)}</span>
          </div>
        `;
      }).join("");
    }

    // Recent Tasks (latest 4)
    const recentTasks = sortTasksArray(state.tasks, "newest").slice(0, 4);
    if (recentTasks.length === 0) {
      el.dashboardRecentTasks.innerHTML = createEmptyStateHTML({
        title: "No tasks yet",
        text: "Use the Add New Task form above to create your first task.",
        actionLabel: "Load Demo Tasks",
        actionType: "load-samples",
        compact: true,
      });
    } else {
      el.dashboardRecentTasks.innerHTML = recentTasks.map(createTaskCardHTML).join("");
    }
  }

  function renderPriorityDonut(stats) {
    const activeTotal = stats.priorityActive.High + stats.priorityActive.Medium + stats.priorityActive.Low;
    const segments = [
      { label: "High", count: stats.priorityActive.High, color: "#ef4444" },
      { label: "Medium", count: stats.priorityActive.Medium, color: "#f59e0b" },
      { label: "Low", count: stats.priorityActive.Low, color: "#10b981" },
    ];

    let offset = 0;
    const circlesSVG = activeTotal === 0
      ? `<circle cx="70" cy="70" r="56" fill="none" stroke="var(--bg-subtle)" stroke-width="18"></circle>`
      : segments.map((seg) => {
          const fraction = seg.count / activeTotal;
          const length = fraction * DONUT_CIRCUMFERENCE;
          const dashOffset = -offset;
          offset += length;
          if (length <= 0) return "";
          return `<circle class="donut-segment" cx="70" cy="70" r="56" stroke="${seg.color}" stroke-dasharray="${length.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}"></circle>`;
        }).join("");

    const legendHTML = segments.map((seg) => {
      const pct = activeTotal > 0 ? Math.round((seg.count / activeTotal) * 100) : 0;
      return `
        <div class="legend-item">
          <span class="legend-left">
            <span class="breakdown-dot" style="background:${seg.color}"></span>
            ${seg.label}
          </span>
          <span>
            <span class="legend-count">${seg.count}</span>
            <span class="legend-pct">${pct}%</span>
          </span>
        </div>
      `;
    }).join("");

    el.dashboardPriorityChart.innerHTML = `
      <div class="donut-box" role="img" aria-label="Priority distribution: ${stats.priorityActive.High} high, ${stats.priorityActive.Medium} medium, ${stats.priorityActive.Low} low pending tasks">
        <svg viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="56" fill="none" stroke="var(--bg-subtle)" stroke-width="18"></circle>
          ${circlesSVG}
        </svg>
        <div class="donut-center">
          <span class="donut-total">${activeTotal}</span>
          <span class="donut-sub">${activeTotal === 0 ? "All clear!" : "Pending"}</span>
        </div>
      </div>
      <div class="priority-legend">${legendHTML}</div>
    `;
  }

  function renderAllTasksView(stats = computeStats()) {
    // Update tab counts
    el.tabCountAll.textContent = stats.total;
    el.tabCountPending.textContent = stats.pending;
    el.tabCountCompleted.textContent = stats.completed;
    el.tabCountOverdue.textContent = stats.overdue;

    // Highlight active status tab
    document.querySelectorAll("[data-filter-status]").forEach((tab) => {
      const active = tab.getAttribute("data-filter-status") === state.filters.status;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const filtered = getFilteredAllTasks();
    el.allTasksResultText.textContent = `Showing ${filtered.length} of ${stats.total} ${stats.total === 1 ? "task" : "tasks"}`;

    const filtersActive = hasActiveAllFilters();
    el.resetFiltersBtn.hidden = !filtersActive;

    // Active filter chips
    const chips = [];
    if (state.filters.status !== "all") {
      chips.push({ key: "status", label: `Status: ${capitalize(state.filters.status)}` });
    }
    if (state.filters.category !== "all") {
      chips.push({ key: "category", label: `Category: ${state.filters.category}` });
    }
    if (state.filters.priority !== "all") {
      chips.push({ key: "priority", label: `Priority: ${state.filters.priority}` });
    }
    if (state.filters.search.trim()) {
      chips.push({ key: "search", label: `Search: "${state.filters.search.trim()}"` });
    }

    el.activeFilterChips.innerHTML = chips.map((chip) => `
      <span class="active-chip">
        ${escapeHTML(chip.label)}
        <button type="button" data-clear-chip="${chip.key}" aria-label="Remove ${escapeHTML(chip.label)} filter">×</button>
      </span>
    `).join("");

    if (filtered.length === 0) {
      if (state.tasks.length === 0) {
        el.allTasksList.innerHTML = createEmptyStateHTML({
          title: "Your task list is empty",
          text: "Create your first task to start organizing your day, deadlines, and priorities.",
          actionLabel: "Create First Task",
          actionType: "open-create",
        });
      } else if (state.filters.status === "overdue" && !state.filters.search.trim()) {
        el.allTasksList.innerHTML = createEmptyStateHTML({
          title: "No overdue tasks!",
          text: "Awesome work — you are completely caught up on all your deadlines.",
          actionLabel: "Show All Tasks",
          actionType: "reset-filters",
        });
      } else {
        el.allTasksList.innerHTML = createEmptyStateHTML({
          title: "No matching tasks found",
          text: "Try adjusting your search query or clearing your active filters.",
          actionLabel: "Reset Filters",
          actionType: "reset-filters",
        });
      }
      return;
    }

    el.allTasksList.innerHTML = filtered.map(createTaskCardHTML).join("");
  }

  function renderPendingTasksView(stats = computeStats()) {
    const overdueCount = stats.overdue;
    const upcomingCount = state.tasks.filter(isTaskUpcoming).length;

    el.pendingTabAll.textContent = stats.pending;
    el.pendingTabOverdue.textContent = overdueCount;
    el.pendingTabUpcoming.textContent = upcomingCount;

    document.querySelectorAll("[data-pending-mode]").forEach((tab) => {
      const active = tab.getAttribute("data-pending-mode") === state.pendingView.mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const filtered = getFilteredPendingTasks();
    if (filtered.length === 0) {
      const emptyCopy = state.pendingView.mode === "overdue"
        ? { title: "Zero overdue tasks", text: "You're right on schedule across every category!" }
        : state.pendingView.mode === "upcoming"
          ? { title: "No tasks due soon", text: "Nothing scheduled within the next 7 days." }
          : state.pendingView.search.trim() || state.pendingView.category !== "all"
            ? { title: "No matching pending tasks", text: "Try clearing the search or choosing another category." }
            : { title: "All caught up!", text: "Every task is completed. Enjoy your free time or add something new.", actionLabel: "Add New Task", actionType: "open-create" };

      el.pendingTasksList.innerHTML = createEmptyStateHTML(emptyCopy);
      return;
    }

    el.pendingTasksList.innerHTML = filtered.map(createTaskCardHTML).join("");
  }

  function renderCompletedTasksView(stats = computeStats()) {
    el.completedBannerTitle.textContent = `${stats.completed} Completed ${stats.completed === 1 ? "Task" : "Tasks"}`;
    el.completedBannerSub.textContent = stats.total > 0
      ? `You have completed ${stats.completionPct}% of all tasks (${stats.completed} of ${stats.total}).`
      : "Finish pending tasks to see your accomplishments stack up here.";

    const filtered = getFilteredCompletedTasks();
    if (filtered.length === 0) {
      el.completedTasksList.innerHTML = createEmptyStateHTML(
        state.completedSearch.trim()
          ? { title: "No matching completed tasks", text: "Try searching with a different keyword." }
          : { title: "No completed tasks yet", text: "Check off tasks from your list to track your finished work here." }
      );
      return;
    }

    el.completedTasksList.innerHTML = filtered.map(createTaskCardHTML).join("");
  }

  function renderCategoriesView(stats = computeStats()) {
    el.categoriesGrid.innerHTML = CATEGORIES.map((cat) => {
      const s = stats.categoryTotals[cat.name];
      const pct = s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0;
      const isSelected = state.selectedCategory === cat.name;
      return `
        <button type="button" class="category-card ${isSelected ? "selected" : ""}" data-select-category="${escapeHTML(cat.name)}">
          <div class="category-card-head">
            <span class="category-card-icon" style="background:${cat.softBg}; color:${cat.textColor}">
              ${cat.icon}
            </span>
            <span class="category-card-count">${s.total}</span>
          </div>
          <span class="category-card-name">${escapeHTML(cat.name)}</span>
          <span class="category-card-meta">${s.pending} pending · ${s.completed} completed</span>
          <div class="progress-track progress-track-xs">
            <div class="progress-fill" style="width:${pct}%; background:${cat.color}"></div>
          </div>
          <div class="category-card-footer">
            <span>${pct}% complete</span>
            ${s.overdue > 0 ? `<span class="category-card-overdue">${s.overdue} overdue</span>` : `<span>On track</span>`}
          </div>
        </button>
      `;
    }).join("");

    // Render selected category detail list
    const selected = state.selectedCategory;
    const catTasks = sortTasksArray(
      state.tasks.filter((t) => t.category === selected),
      "dueAsc"
    );

    el.selectedCategoryTitle.textContent = `${selected} Tasks`;
    el.selectedCategorySub.textContent = `${catTasks.length} ${catTasks.length === 1 ? "task" : "tasks"} organized under ${selected}.`;
    el.addInCategoryBtnLabel.textContent = `Add ${selected} Task`;

    if (catTasks.length === 0) {
      el.categoryTasksList.innerHTML = createEmptyStateHTML({
        title: `No ${selected} tasks yet`,
        text: `Keep everything neat by adding your first ${selected.toLowerCase()} task.`,
        actionLabel: `Add ${selected} Task`,
        actionType: "open-create-category",
        compact: true,
      });
    } else {
      el.categoryTasksList.innerHTML = catTasks.map(createTaskCardHTML).join("");
    }
  }

  function renderSettingsView() {
    // Theme selector cards
    document.querySelectorAll("[data-set-theme]").forEach((card) => {
      card.classList.toggle("active", card.getAttribute("data-set-theme") === state.theme);
    });

    // Preference controls
    el.prefConfirmDelete.checked = state.settings.confirmDelete;
    el.prefCompactMode.checked = state.settings.compactMode;
    el.prefDefaultSort.value = state.settings.defaultSort;

    // Storage readout
    const bytes = getLocalStorageUsageBytes();
    el.storageTaskCount.textContent = String(state.tasks.length);
    el.storageBytesUsed.textContent = bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
    el.storageThemeValue.textContent = capitalize(state.theme);
  }

  /**
   * Builds HTML for a single task card (all dynamic strings escaped).
   */
  function createTaskCardHTML(task) {
    const categoryMeta = CATEGORY_MAP[task.category] || CATEGORY_MAP.Other;
    const overdue = isTaskOverdue(task);
    const dueInfo = formatDueDate(task);
    const prioritySlug = task.priority.toLowerCase();

    const classes = [
      "task-card",
      `priority-${prioritySlug}`,
      task.completed ? "is-completed" : "",
      overdue ? "is-overdue" : "",
    ].filter(Boolean).join(" ");

    const dueBadgeHTML = dueInfo
      ? `<span class="badge ${dueInfo.badgeClass}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          ${escapeHTML(dueInfo.text)}
        </span>`
      : "";

    const completedBadgeHTML = task.completed
      ? `<span class="badge badge-status-done">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Completed
        </span>`
      : "";

    return `
      <article class="${classes}" data-task-id="${escapeHTML(task.id)}">
        <button
          type="button"
          class="task-check ${task.completed ? "checked" : ""}"
          data-action="toggle"
          data-task-id="${escapeHTML(task.id)}"
          role="checkbox"
          aria-checked="${task.completed}"
          aria-label="${task.completed ? "Mark as pending" : "Mark as completed"}: ${escapeHTML(task.title)}"
          title="${task.completed ? "Mark as pending" : "Mark as completed"}"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>

        <div class="task-body">
          <div class="task-header-line">
            <h3 class="task-title">${escapeHTML(task.title)}</h3>
            <div class="task-actions">
              <button
                type="button"
                class="task-action-btn edit"
                data-action="edit"
                data-task-id="${escapeHTML(task.id)}"
                aria-label="Edit task: ${escapeHTML(task.title)}"
                title="Edit task"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button
                type="button"
                class="task-action-btn delete"
                data-action="delete"
                data-task-id="${escapeHTML(task.id)}"
                aria-label="Delete task: ${escapeHTML(task.title)}"
                title="Delete task"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                  <path d="M10 11v6M14 11v6"></path>
                </svg>
              </button>
            </div>
          </div>

          <p class="task-description">${escapeHTML(task.description)}</p>

          <div class="task-meta-row">
            <span class="badge cat-${categoryMeta.slug}">
              ${categoryMeta.icon}
              ${escapeHTML(task.category)}
            </span>
            <span class="badge badge-priority-${prioritySlug}">
              <span class="priority-dot" aria-hidden="true"></span>
              ${escapeHTML(task.priority)}
            </span>
            ${dueBadgeHTML}
            ${completedBadgeHTML}
            <span class="task-timestamp" title="Created ${escapeHTML(formatTimestamp(task.createdAt))}">
              Added ${escapeHTML(formatTimestamp(task.createdAt))}
            </span>
          </div>
        </div>
      </article>
    `;
  }

  function createEmptyStateHTML({ title, text, actionLabel = "", actionType = "", compact = false }) {
    const actionBtn = actionLabel && actionType
      ? `<button type="button" class="btn btn-primary btn-sm" data-empty-action="${escapeHTML(actionType)}">${escapeHTML(actionLabel)}</button>`
      : "";

    return `
      <div class="empty-state">
        ${compact ? "" : `<img src="./assets/icons/empty-state.svg" alt="" class="empty-state-img" width="170" height="124" />`}
        <h3 class="empty-state-title">${escapeHTML(title)}</h3>
        <p class="empty-state-text">${escapeHTML(text)}</p>
        ${actionBtn}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     10. NAVIGATION, THEME & MODALS
     ------------------------------------------------------------------------ */
  function switchView(viewName, { updateHash = true } = {}) {
    const target = VALID_VIEWS.includes(viewName) ? viewName : "dashboard";
    state.currentView = target;

    document.querySelectorAll(".view").forEach((section) => {
      section.classList.toggle("active", section.getAttribute("data-view") === target);
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      try {
        window.history.replaceState(null, "", `#${target}`);
      } catch {
        window.location.hash = target;
      }
    }

    closeMobileSidebar();
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyTheme(theme, persist = true) {
    const normalized = theme === "dark" ? "dark" : "light";
    state.theme = normalized;
    document.documentElement.setAttribute("data-theme", normalized);

    const nextLabel = normalized === "dark" ? "Light Mode" : "Dark Mode";
    el.sidebarThemeLabel.textContent = nextLabel;
    el.sidebarThemeToggle.setAttribute("aria-label", `Switch to ${nextLabel}`);
    el.headerThemeToggle.setAttribute("aria-label", `Switch to ${nextLabel}`);
    el.headerThemeToggle.setAttribute("title", `Switch to ${nextLabel}`);

    if (persist) {
      saveThemeToStorage(normalized);
      showToast(`Switched to ${capitalize(normalized)} Mode.`, "info");
    }

    renderSettingsView();
  }

  function toggleTheme() {
    applyTheme(state.theme === "dark" ? "light" : "dark", true);
  }

  function applyCompactMode() {
    document.body.classList.toggle("compact-mode", state.settings.compactMode);
  }

  function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.classList.add("open");
    el.menuToggleBtn.setAttribute("aria-expanded", "true");
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.classList.remove("open");
    el.menuToggleBtn.setAttribute("aria-expanded", "false");
  }

  function openTaskModal(mode = "create", payload = null) {
    lastFocusedElement = document.activeElement;
    clearModalErrors();

    if (mode === "edit" && payload) {
      el.taskModalTitle.textContent = "Edit Task";
      el.taskModalSubtitle.textContent = "Update task details — changes save immediately to Local Storage.";
      el.saveTaskModalBtn.textContent = "Save Changes";
      el.modalTaskId.value = payload.id;
      el.modalTitle.value = payload.title;
      el.modalDescription.value = payload.description;
      el.modalCategory.value = payload.category;
      el.modalPriority.value = payload.priority;
      el.modalDueDate.value = payload.dueDate || "";
    } else {
      el.taskModalTitle.textContent = "Create New Task";
      el.taskModalSubtitle.textContent = "Fill in the details below to stay organized.";
      el.saveTaskModalBtn.textContent = "Add Task";
      el.modalTaskId.value = "";
      el.modalTitle.value = "";
      el.modalDescription.value = "";
      el.modalCategory.value = payload && payload.category ? payload.category : "Personal";
      el.modalPriority.value = "Medium";
      el.modalDueDate.value = "";
    }

    updateModalCharCounts();
    el.taskModalOverlay.classList.add("open");
    el.taskModalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    setTimeout(() => {
      el.modalTitle.focus();
    }, 60);
  }

  function closeTaskModal() {
    el.taskModalOverlay.classList.remove("open");
    el.taskModalOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    clearModalErrors();
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  function updateModalCharCounts() {
    el.modalTitleCount.textContent = `${el.modalTitle.value.length}/100`;
    el.modalDescCount.textContent = `${el.modalDescription.value.length}/400`;
  }

  function clearQuickFormErrors() {
    el.quickTitleError.textContent = "";
    el.quickDescriptionError.textContent = "";
    el.quickFormError.textContent = "";
    el.quickTitle.classList.remove("invalid");
    el.quickDescription.classList.remove("invalid");
    el.quickTitle.removeAttribute("aria-invalid");
    el.quickDescription.removeAttribute("aria-invalid");
  }

  function clearModalErrors() {
    el.modalTitleError.textContent = "";
    el.modalDescriptionError.textContent = "";
    el.modalFormError.textContent = "";
    el.modalTitle.classList.remove("invalid");
    el.modalDescription.classList.remove("invalid");
    el.modalTitle.removeAttribute("aria-invalid");
    el.modalDescription.removeAttribute("aria-invalid");
  }

  function showFormErrors(errors, refs) {
    if (errors.title) {
      refs.titleErr.textContent = errors.title;
      refs.titleInput.classList.add("invalid");
      refs.titleInput.setAttribute("aria-invalid", "true");
    }
    if (errors.description) {
      refs.descErr.textContent = errors.description;
      refs.descInput.classList.add("invalid");
      refs.descInput.setAttribute("aria-invalid", "true");
    }
    if (errors.banner) {
      refs.bannerErr.textContent = errors.banner;
    }

    // Focus the first invalid field
    if (errors.title) {
      refs.titleInput.focus();
    } else if (errors.description) {
      refs.descInput.focus();
    }
  }

  function openConfirmModal({ title, message, confirmLabel = "Confirm", tone = "danger", onConfirm }) {
    lastFocusedElement = document.activeElement;
    pendingConfirmAction = onConfirm;

    el.confirmModalTitle.textContent = title;
    el.confirmModalMessage.textContent = message;
    el.confirmAcceptBtn.textContent = confirmLabel;
    el.confirmAcceptBtn.className = tone === "danger" ? "btn btn-danger" : "btn btn-primary";
    el.confirmIconWrap.className = tone === "danger" ? "confirm-icon-wrap" : "confirm-icon-wrap info";

    el.confirmModalOverlay.classList.add("open");
    el.confirmModalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    setTimeout(() => {
      el.confirmCancelBtn.focus();
    }, 50);
  }

  function closeConfirmModal() {
    el.confirmModalOverlay.classList.remove("open");
    el.confirmModalOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    pendingConfirmAction = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  /* ------------------------------------------------------------------------
     11. TOAST NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function showToast(message, type = "info", options = {}) {
    const iconMap = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    };

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span class="toast-icon" aria-hidden="true">${iconMap[type] || iconMap.info}</span>
      <span class="toast-text">${escapeHTML(message)}</span>
      ${options.undoLabel ? `<button type="button" class="toast-undo-btn">${escapeHTML(options.undoLabel)}</button>` : ""}
      <button type="button" class="toast-close" aria-label="Dismiss notification">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    `;

    // Cap visible toasts at 4
    while (el.toastContainer.children.length >= 4) {
      el.toastContainer.firstElementChild.remove();
    }

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 210);
    };

    const duration = options.undoLabel ? 5500 : 3400;
    const timer = setTimeout(dismiss, duration);

    toast.querySelector(".toast-close").addEventListener("click", () => {
      clearTimeout(timer);
      dismiss();
    });

    const undoBtn = toast.querySelector(".toast-undo-btn");
    if (undoBtn && typeof options.onUndo === "function") {
      undoBtn.addEventListener("click", () => {
        clearTimeout(timer);
        options.onUndo();
        dismiss();
      });
    }

    el.toastContainer.appendChild(toast);
  }

  /* ------------------------------------------------------------------------
     12. IMPORT & EXPORT JSON BACKUP
     ------------------------------------------------------------------------ */
  function exportTasksJSON() {
    const payload = {
      app: "TaskFlow",
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: state.tasks,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `taskflow-backup-${toLocalDateString(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${state.tasks.length} ${state.tasks.length === 1 ? "task" : "tasks"} as JSON.`, "success");
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const rawList = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.tasks) ? parsed.tasks : null;

        if (!rawList) {
          showToast("Invalid backup file. Expected a JSON array of tasks.", "error");
          return;
        }

        const existingIds = new Set(state.tasks.map((t) => t.id));
        const existingTitles = new Set(state.tasks.map((t) => normalizeTitleKey(t.title)));
        let importedCount = 0;
        let skippedCount = 0;

        rawList.forEach((raw) => {
          const clean = normalizeTask(raw);
          if (!clean) {
            skippedCount += 1;
            return;
          }
          const titleKey = normalizeTitleKey(clean.title);
          if (existingTitles.has(titleKey)) {
            skippedCount += 1;
            return;
          }
          if (existingIds.has(clean.id)) {
            clean.id = generateId();
          }
          existingIds.add(clean.id);
          existingTitles.add(titleKey);
          state.tasks.push(clean);
          importedCount += 1;
        });

        saveTasksToStorage();
        renderApp();

        if (importedCount > 0) {
          showToast(`Imported ${importedCount} ${importedCount === 1 ? "task" : "tasks"}${skippedCount ? ` (${skippedCount} skipped)` : ""}.`, "success");
        } else {
          showToast("No new tasks were imported (all entries were duplicates or invalid).", "warning");
        }
      } catch {
        showToast("Could not read JSON file. Please check the file format.", "error");
      } finally {
        el.importFileInput.value = "";
      }
    };
    reader.onerror = () => {
      showToast("Failed to read the selected file.", "error");
      el.importFileInput.value = "";
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------------
     13. UTILITY HELPERS
     ------------------------------------------------------------------------ */
  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  function truncate(str, max) {
    return str.length > max ? str.slice(0, max - 1).trimEnd() + "…" : str;
  }

  function syncFilterInputsToDOM() {
    el.allSearchInput.value = state.filters.search;
    el.globalSearchInput.value = state.filters.search;
    el.filterCategory.value = state.filters.category;
    el.filterPriority.value = state.filters.priority;
    el.sortTasks.value = state.filters.sort;
  }

  function handleQuickDateChip(preset, targetInputId) {
    const input = document.getElementById(targetInputId);
    if (!input) return;
    if (preset === "today") {
      input.value = getOffsetLocalDateString(0);
    } else if (preset === "tomorrow") {
      input.value = getOffsetLocalDateString(1);
    } else if (preset === "week") {
      input.value = getOffsetLocalDateString(7);
    } else {
      input.value = "";
    }
  }

  /* ------------------------------------------------------------------------
     14. EVENT LISTENERS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Delegated click handler for navigation, task actions, filters, quick dates, empty states
    document.addEventListener("click", (event) => {
      // Navigation links / sidebar / mobile bottom nav
      const navBtn = event.target.closest("[data-nav]");
      if (navBtn) {
        event.preventDefault();
        switchView(navBtn.getAttribute("data-nav"));
        return;
      }

      // Open create modal shortcuts
      const openModalBtn = event.target.closest("[data-open-modal='create']");
      if (openModalBtn) {
        openTaskModal("create");
        return;
      }

      // KPI stat card quick jumps
      const statBtn = event.target.closest("[data-stat-action]");
      if (statBtn) {
        const action = statBtn.getAttribute("data-stat-action");
        if (action === "all") {
          state.filters.status = "all";
          syncFilterInputsToDOM();
          switchView("all");
        } else if (action === "completed") {
          switchView("completed");
        } else if (action === "pending") {
          state.pendingView.mode = "all";
          switchView("pending");
        } else if (action === "overdue") {
          state.filters.status = "overdue";
          syncFilterInputsToDOM();
          switchView("all");
        }
        return;
      }

      // Category jump from Dashboard breakdown
      const jumpCat = event.target.closest("[data-jump-category]");
      if (jumpCat) {
        state.selectedCategory = jumpCat.getAttribute("data-jump-category");
        switchView("categories");
        return;
      }

      // Select category inside Categories view
      const selectCat = event.target.closest("[data-select-category]");
      if (selectCat) {
        state.selectedCategory = selectCat.getAttribute("data-select-category");
        renderCategoriesView();
        return;
      }

      // Task card actions (toggle complete, edit, delete)
      const actionBtn = event.target.closest("[data-action]");
      if (actionBtn) {
        const taskId = actionBtn.getAttribute("data-task-id");
        const action = actionBtn.getAttribute("data-action");
        if (action === "toggle") {
          toggleTaskCompletion(taskId);
        } else if (action === "edit") {
          const found = state.tasks.find((t) => t.id === taskId);
          if (found) openTaskModal("edit", found);
        } else if (action === "delete") {
          requestDeleteTask(taskId);
        }
        return;
      }

      // Status filter tabs in All Tasks
      const statusTab = event.target.closest("[data-filter-status]");
      if (statusTab) {
        state.filters.status = statusTab.getAttribute("data-filter-status");
        renderAllTasksView();
        return;
      }

      // Mode tabs in Pending Tasks
      const pendingTab = event.target.closest("[data-pending-mode]");
      if (pendingTab) {
        state.pendingView.mode = pendingTab.getAttribute("data-pending-mode");
        renderPendingTasksView();
        return;
      }

      // Remove individual active filter chip
      const chipClose = event.target.closest("[data-clear-chip]");
      if (chipClose) {
        const key = chipClose.getAttribute("data-clear-chip");
        if (key === "search") {
          state.filters.search = "";
        } else {
          state.filters[key] = "all";
        }
        syncFilterInputsToDOM();
        renderAllTasksView();
        return;
      }

      // Quick due date chips
      const quickDate = event.target.closest("[data-quick-date]");
      if (quickDate) {
        handleQuickDateChip(
          quickDate.getAttribute("data-quick-date"),
          quickDate.getAttribute("data-target")
        );
        return;
      }

      // Theme choice cards in Settings
      const themeCard = event.target.closest("[data-set-theme]");
      if (themeCard) {
        const chosen = themeCard.getAttribute("data-set-theme");
        if (chosen !== state.theme) {
          applyTheme(chosen, true);
        }
        return;
      }

      // Empty state action buttons
      const emptyAction = event.target.closest("[data-empty-action]");
      if (emptyAction) {
        const type = emptyAction.getAttribute("data-empty-action");
        if (type === "open-create") {
          openTaskModal("create");
        } else if (type === "open-create-category") {
          openTaskModal("create", { category: state.selectedCategory });
        } else if (type === "reset-filters") {
          resetAllFilters();
        } else if (type === "load-samples") {
          handleLoadSampleTasks();
        }
      }
    });

    // Mobile sidebar controls
    el.menuToggleBtn.addEventListener("click", openMobileSidebar);
    el.sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Header actions
    el.newTaskBtn.addEventListener("click", () => openTaskModal("create"));
    el.headerThemeToggle.addEventListener("click", toggleTheme);
    el.sidebarThemeToggle.addEventListener("click", toggleTheme);

    // Global search bar syncs cleanly with active task views
    el.globalSearchInput.addEventListener("input", () => {
      const val = el.globalSearchInput.value;
      if (state.currentView === "pending") {
        state.pendingView.search = val;
        el.pendingSearchInput.value = val;
        renderPendingTasksView();
      } else if (state.currentView === "completed") {
        state.completedSearch = val;
        el.completedSearchInput.value = val;
        renderCompletedTasksView();
      } else {
        state.filters.search = val;
        el.allSearchInput.value = val;
        if (state.currentView !== "all") {
          switchView("all");
        } else {
          renderAllTasksView();
        }
      }
    });

    // Inline Quick Add Form (Dashboard)
    el.quickAddForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearQuickFormErrors();

      const data = {
        title: el.quickTitle.value,
        description: el.quickDescription.value,
        category: el.quickCategory.value,
        priority: el.quickPriority.value,
        dueDate: el.quickDueDate.value,
      };

      const { isValid, errors } = validateTaskFields(data);
      if (!isValid) {
        showFormErrors(errors, {
          titleInput: el.quickTitle,
          descInput: el.quickDescription,
          titleErr: el.quickTitleError,
          descErr: el.quickDescriptionError,
          bannerErr: el.quickFormError,
        });
        return;
      }

      addTask(data);
      el.quickAddForm.reset();
      el.quickPriority.value = "Medium";
      el.quickTitle.focus();
    });

    // Live clear errors on input (quick form)
    el.quickTitle.addEventListener("input", () => {
      el.quickTitleError.textContent = "";
      el.quickFormError.textContent = "";
      el.quickTitle.classList.remove("invalid");
      el.quickTitle.removeAttribute("aria-invalid");
    });

    el.quickDescription.addEventListener("input", () => {
      el.quickDescriptionError.textContent = "";
      el.quickFormError.textContent = "";
      el.quickDescription.classList.remove("invalid");
      el.quickDescription.removeAttribute("aria-invalid");
    });

    // All Tasks search, filters, and sort
    el.allSearchInput.addEventListener("input", () => {
      state.filters.search = el.allSearchInput.value;
      el.globalSearchInput.value = el.allSearchInput.value;
      renderAllTasksView();
    });

    el.filterCategory.addEventListener("change", () => {
      state.filters.category = el.filterCategory.value;
      renderAllTasksView();
    });

    el.filterPriority.addEventListener("change", () => {
      state.filters.priority = el.filterPriority.value;
      renderAllTasksView();
    });

    el.sortTasks.addEventListener("change", () => {
      state.filters.sort = el.sortTasks.value;
      renderAllTasksView();
    });

    el.resetFiltersBtn.addEventListener("click", resetAllFilters);

    // Pending Tasks filters
    el.pendingSearchInput.addEventListener("input", () => {
      state.pendingView.search = el.pendingSearchInput.value;
      renderPendingTasksView();
    });
    el.pendingCategoryFilter.addEventListener("change", () => {
      state.pendingView.category = el.pendingCategoryFilter.value;
      renderPendingTasksView();
    });
    el.pendingSortSelect.addEventListener("change", () => {
      state.pendingView.sort = el.pendingSortSelect.value;
      renderPendingTasksView();
    });

    // Completed Tasks search
    el.completedSearchInput.addEventListener("input", () => {
      state.completedSearch = el.completedSearchInput.value;
      renderCompletedTasksView();
    });

    // Clear Completed triggers
    el.clearCompletedAllBtn.addEventListener("click", requestClearCompleted);
    el.clearCompletedBtn.addEventListener("click", requestClearCompleted);
    el.settingsClearCompletedBtn.addEventListener("click", requestClearCompleted);

    // Add task directly inside selected category
    el.addInCategoryBtn.addEventListener("click", () => {
      openTaskModal("create", { category: state.selectedCategory });
    });

    // Settings controls
    el.prefConfirmDelete.addEventListener("change", () => {
      state.settings.confirmDelete = el.prefConfirmDelete.checked;
      saveSettingsToStorage();
      showToast(
        state.settings.confirmDelete ? "Delete confirmation enabled." : "Delete confirmation disabled.",
        "info"
      );
    });

    el.prefCompactMode.addEventListener("change", () => {
      state.settings.compactMode = el.prefCompactMode.checked;
      applyCompactMode();
      saveSettingsToStorage();
      showToast(state.settings.compactMode ? "Compact layout enabled." : "Comfortable layout enabled.", "info");
    });

    el.prefDefaultSort.addEventListener("change", () => {
      state.settings.defaultSort = el.prefDefaultSort.value;
      state.filters.sort = el.prefDefaultSort.value;
      el.sortTasks.value = el.prefDefaultSort.value;
      saveSettingsToStorage();
      renderAllTasksView();
      showToast("Default sort order updated.", "info");
    });

    el.exportDataBtn.addEventListener("click", exportTasksJSON);
    el.importDataBtn.addEventListener("click", () => el.importFileInput.click());
    el.importFileInput.addEventListener("change", () => {
      if (el.importFileInput.files && el.importFileInput.files[0]) {
        handleImportFile(el.importFileInput.files[0]);
      }
    });
    el.loadSamplesBtn.addEventListener("click", handleLoadSampleTasks);
    el.deleteAllDataBtn.addEventListener("click", requestDeleteAllData);

    // Create / Edit Task Modal
    el.modalTaskForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearModalErrors();

      const editingId = el.modalTaskId.value.trim();
      const data = {
        title: el.modalTitle.value,
        description: el.modalDescription.value,
        category: el.modalCategory.value,
        priority: el.modalPriority.value,
        dueDate: el.modalDueDate.value,
      };

      const { isValid, errors } = validateTaskFields(data, editingId || null);
      if (!isValid) {
        showFormErrors(errors, {
          titleInput: el.modalTitle,
          descInput: el.modalDescription,
          titleErr: el.modalTitleError,
          descErr: el.modalDescriptionError,
          bannerErr: el.modalFormError,
        });
        return;
      }

      if (editingId) {
        updateTask(editingId, data);
      } else {
        addTask(data);
      }
      closeTaskModal();
    });

    el.modalTitle.addEventListener("input", () => {
      updateModalCharCounts();
      el.modalTitleError.textContent = "";
      el.modalFormError.textContent = "";
      el.modalTitle.classList.remove("invalid");
      el.modalTitle.removeAttribute("aria-invalid");
    });

    el.modalDescription.addEventListener("input", () => {
      updateModalCharCounts();
      el.modalDescriptionError.textContent = "";
      el.modalFormError.textContent = "";
      el.modalDescription.classList.remove("invalid");
      el.modalDescription.removeAttribute("aria-invalid");
    });

    // Support Ctrl/Cmd + Enter inside modal description textarea
    el.modalDescription.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        el.modalTaskForm.requestSubmit();
      }
    });

    el.closeTaskModalBtn.addEventListener("click", closeTaskModal);
    el.cancelTaskModalBtn.addEventListener("click", closeTaskModal);
    el.taskModalOverlay.addEventListener("click", (event) => {
      if (event.target === el.taskModalOverlay) closeTaskModal();
    });

    // Confirm Modal
    el.confirmCancelBtn.addEventListener("click", closeConfirmModal);
    el.confirmAcceptBtn.addEventListener("click", () => {
      const action = pendingConfirmAction;
      closeConfirmModal();
      if (typeof action === "function") action();
    });
    el.confirmModalOverlay.addEventListener("click", (event) => {
      if (event.target === el.confirmModalOverlay) closeConfirmModal();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (event) => {
      const isModalOpen = el.taskModalOverlay.classList.contains("open");
      const isConfirmOpen = el.confirmModalOverlay.classList.contains("open");

      if (event.key === "Escape") {
        if (isConfirmOpen) {
          closeConfirmModal();
        } else if (isModalOpen) {
          closeTaskModal();
        } else if (el.sidebar.classList.contains("open")) {
          closeMobileSidebar();
        } else if (document.activeElement && document.activeElement.type === "search" && document.activeElement.value) {
          document.activeElement.value = "";
          document.activeElement.dispatchEvent(new Event("input", { bubbles: true }));
        }
        return;
      }

      if (isModalOpen || isConfirmOpen) return;

      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
      const isTyping = tag === "input" || tag === "textarea" || tag === "select" || (document.activeElement && document.activeElement.isContentEditable);
      if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        openTaskModal("create");
      } else if (event.key === "/") {
        event.preventDefault();
        if (window.innerWidth > 768) {
          el.globalSearchInput.focus();
        } else {
          switchView("all");
          setTimeout(() => el.allSearchInput.focus(), 60);
        }
      }
    });

    // Hash routing sync on browser back/forward
    window.addEventListener("hashchange", () => {
      const hashView = window.location.hash.replace("#", "").toLowerCase();
      if (VALID_VIEWS.includes(hashView) && hashView !== state.currentView) {
        switchView(hashView, { updateHash: false });
      }
    });

    // Cross-tab Local Storage synchronization
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEYS.TASKS) {
        loadTasksFromStorage();
        renderApp();
      } else if (event.key === STORAGE_KEYS.THEME && (event.newValue === "light" || event.newValue === "dark")) {
        applyTheme(event.newValue, false);
      } else if (event.key === STORAGE_KEYS.SETTINGS) {
        state.settings = loadSettingsFromStorage();
        applyCompactMode();
        renderSettingsView();
      }
    });
  }

  /* ------------------------------------------------------------------------
     15. INITIALIZATION
     ------------------------------------------------------------------------ */
  function init() {
    cacheElements();

    // Load persisted preferences and data from Local Storage
    state.theme = loadThemeFromStorage();
    state.settings = loadSettingsFromStorage();
    state.filters.sort = state.settings.defaultSort;
    el.sortTasks.value = state.filters.sort;

    loadTasksFromStorage();
    applyTheme(state.theme, false);
    applyCompactMode();

    // Restore initial section from URL hash if valid
    const initialHash = window.location.hash.replace("#", "").toLowerCase();
    if (VALID_VIEWS.includes(initialHash)) {
      state.currentView = initialHash;
    }

    bindEvents();
    switchView(state.currentView, { updateHash: false });

    // Remove preload class on next animation frame to enable smooth transitions
    requestAnimationFrame(() => {
      document.body.classList.remove("preload");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
