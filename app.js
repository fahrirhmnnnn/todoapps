// ===== TaskFlow — Todo App Matakuliah =====

const MATKUL_LIST = [
  "Propaganda dan Opini Publik",
  "Public Relations Multibudaya",
  "Manajemen Event",
  "Komunikasi Antarpribadi",
  "Metode Penelitian Kuantitatif Public Relationship",
  "Public Relations Writing",
  "Komunikasi Politik",
  "Sistem Politik Indonesia",
];

const MATKUL_KEYS = {
  "Propaganda dan Opini Publik": "prop",
  "Public Relations Multibudaya": "prm",
  "Manajemen Event": "event",
  "Komunikasi Antarpribadi": "komant",
  "Metode Penelitian Kuantitatif Public Relationship": "metpen",
  "Public Relations Writing": "prw",
  "Komunikasi Politik": "kompol",
  "Sistem Politik Indonesia": "spi",
};

class TaskFlowApp {
  constructor() {
    this.tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
    this.currentFilter = "all";
    this.currentMatkul = null;
    this.currentSort = "newest";
    this.searchQuery = "";
    this.deleteTargetId = null;

    this.initElements();
    this.bindEvents();
    this.render();
  }

  initElements() {
    // Sidebar
    this.sidebar = document.getElementById("sidebar");
    this.mobileMenuBtn = document.getElementById("mobileMenuBtn");

    // Search
    this.searchInput = document.getElementById("searchInput");

    // Sort
    this.sortBtn = document.getElementById("sortBtn");
    this.sortDropdown = document.getElementById("sortDropdown");
    this.sortLabel = document.getElementById("sortLabel");

    // Add Task
    this.addTaskTrigger = document.getElementById("addTaskTrigger");
    this.addTaskForm = document.getElementById("addTaskForm");
    this.taskTitleInput = document.getElementById("taskTitleInput");
    this.taskDescInput = document.getElementById("taskDescInput");
    this.taskMatkul = document.getElementById("taskMatkul");
    this.taskCategory = document.getElementById("taskCategory");
    this.taskDueDate = document.getElementById("taskDueDate");
    this.cancelTaskBtn = document.getElementById("cancelTaskBtn");

    // Task List
    this.taskList = document.getElementById("taskList");
    this.emptyState = document.getElementById("emptyState");

    // Edit Modal
    this.editModal = document.getElementById("editModal");
    this.editTaskForm = document.getElementById("editTaskForm");
    this.editTaskId = document.getElementById("editTaskId");
    this.editTitle = document.getElementById("editTitle");
    this.editDesc = document.getElementById("editDesc");
    this.editMatkul = document.getElementById("editMatkul");
    this.editCategory = document.getElementById("editCategory");
    this.editDueDate = document.getElementById("editDueDate");
    this.closeEditModal = document.getElementById("closeEditModal");
    this.cancelEditBtn = document.getElementById("cancelEditBtn");

    // Delete Modal
    this.deleteModal = document.getElementById("deleteModal");
    this.deleteTaskName = document.getElementById("deleteTaskName");
    this.closeDeleteModal = document.getElementById("closeDeleteModal");
    this.cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    this.confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

    // Progress
    this.progressRing = document.getElementById("progressRing");
    this.progressText = document.getElementById("progressText");
    this.statsDetail = document.getElementById("statsDetail");

    // Page info
    this.pageTitle = document.getElementById("pageTitle");
    this.pageSubtitle = document.getElementById("pageSubtitle");

    // Toast
    this.toastContainer = document.getElementById("toastContainer");
  }

  bindEvents() {
    // Mobile menu
    this.mobileMenuBtn.addEventListener("click", () => {
      this.sidebar.classList.toggle("open");
    });

    // Close sidebar on overlay click (mobile)
    document.addEventListener("click", (e) => {
      if (
        window.innerWidth <= 768 &&
        this.sidebar.classList.contains("open") &&
        !this.sidebar.contains(e.target) &&
        e.target !== this.mobileMenuBtn
      ) {
        this.sidebar.classList.remove("open");
      }
    });

    // Search
    this.searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      this.render();
    });

    // Keyboard shortcut Ctrl+K
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        this.searchInput.focus();
      }
      if (e.key === "Escape") {
        this.closeAllModals();
        this.searchInput.blur();
      }
    });

    // Sort
    this.sortBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.sortDropdown.classList.toggle("hidden");
    });

    document.addEventListener("click", () => {
      this.sortDropdown.classList.add("hidden");
    });

    this.sortDropdown.querySelectorAll(".sort-option").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.currentSort = btn.dataset.sort;
        this.sortLabel.textContent = btn.textContent;
        this.sortDropdown
          .querySelectorAll(".sort-option")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.sortDropdown.classList.add("hidden");
        this.render();
      });
    });

    // Sidebar nav - filter
    document.querySelectorAll(".nav-item[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.currentFilter = btn.dataset.filter;
        this.currentMatkul = null;
        document
          .querySelectorAll(".nav-item")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.updatePageTitle();
        this.render();
        if (window.innerWidth <= 768) this.sidebar.classList.remove("open");
      });
    });

    // Sidebar nav - matakuliah
    document.querySelectorAll(".nav-item[data-matkul]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.currentFilter = "all";
        this.currentMatkul = btn.dataset.matkul;
        document
          .querySelectorAll(".nav-item")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.updatePageTitle();
        this.render();
        if (window.innerWidth <= 768) this.sidebar.classList.remove("open");
      });
    });

    // Add Task Form
    this.addTaskTrigger.addEventListener("click", () => {
      this.addTaskTrigger.classList.add("hidden");
      this.addTaskForm.classList.remove("hidden");
      this.taskTitleInput.focus();
    });

    this.cancelTaskBtn.addEventListener("click", () => {
      this.addTaskForm.classList.add("hidden");
      this.addTaskTrigger.classList.remove("hidden");
      this.resetAddForm();
    });

    this.addTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addTask();
    });

    // Edit Modal
    this.closeEditModal.addEventListener("click", () => this.hideEditModal());
    this.cancelEditBtn.addEventListener("click", () => this.hideEditModal());
    this.editModal.addEventListener("click", (e) => {
      if (e.target === this.editModal) this.hideEditModal();
    });

    this.editTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.saveEdit();
    });

    // Delete Modal
    this.closeDeleteModal.addEventListener("click", () =>
      this.hideDeleteModal(),
    );
    this.cancelDeleteBtn.addEventListener("click", () =>
      this.hideDeleteModal(),
    );
    this.deleteModal.addEventListener("click", (e) => {
      if (e.target === this.deleteModal) this.hideDeleteModal();
    });
    this.confirmDeleteBtn.addEventListener("click", () => this.confirmDelete());
  }

  // ===== CRUD Operations =====

  addTask() {
    const title = this.taskTitleInput.value.trim();
    if (!title) return;

    const task = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      title,
      description: this.taskDescInput.value.trim(),
      matkul: this.taskMatkul.value,
      category: this.taskCategory.value,
      dueDate: this.taskDueDate.value,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(task);
    this.save();
    this.resetAddForm();
    this.addTaskForm.classList.add("hidden");
    this.addTaskTrigger.classList.remove("hidden");
    this.render();
    this.showToast("Tugas berhasil ditambahkan!", "success");
  }

  toggleComplete(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.save();
      this.render();
      this.showToast(
        task.completed
          ? "Tugas ditandai selesai ✓"
          : "Tugas dikembalikan ke aktif",
        "info",
      );
    }
  }

  showEditModal(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return;

    this.editTaskId.value = task.id;
    this.editTitle.value = task.title;
    this.editDesc.value = task.description || "";
    this.editMatkul.value = task.matkul || MATKUL_LIST[0];
    this.editCategory.value = task.category || "Tugas";
    this.editDueDate.value = task.dueDate || "";

    this.editModal.classList.remove("hidden");
    this.editTitle.focus();
  }

  hideEditModal() {
    this.editModal.classList.add("hidden");
  }

  saveEdit() {
    const id = this.editTaskId.value;
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return;

    task.title = this.editTitle.value.trim();
    task.description = this.editDesc.value.trim();
    task.matkul = this.editMatkul.value;
    task.category = this.editCategory.value;
    task.dueDate = this.editDueDate.value;

    this.save();
    this.hideEditModal();
    this.render();
    this.showToast("Tugas berhasil diperbarui!", "success");
  }

  showDeleteModal(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return;

    this.deleteTargetId = id;
    this.deleteTaskName.textContent = `"${task.title}"`;
    this.deleteModal.classList.remove("hidden");
  }

  hideDeleteModal() {
    this.deleteModal.classList.add("hidden");
    this.deleteTargetId = null;
  }

  confirmDelete() {
    if (!this.deleteTargetId) return;

    const el = document.querySelector(
      `[data-task-id="${this.deleteTargetId}"]`,
    );
    if (el) {
      el.classList.add("removing");
      setTimeout(() => {
        this.tasks = this.tasks.filter((t) => t.id !== this.deleteTargetId);
        this.save();
        this.hideDeleteModal();
        this.render();
        this.showToast("Tugas berhasil dihapus!", "error");
      }, 300);
    } else {
      this.tasks = this.tasks.filter((t) => t.id !== this.deleteTargetId);
      this.save();
      this.hideDeleteModal();
      this.render();
      this.showToast("Tugas berhasil dihapus!", "error");
    }
  }

  closeAllModals() {
    this.hideEditModal();
    this.hideDeleteModal();
  }

  // ===== Filtering & Sorting =====

  getFilteredTasks() {
    let filtered = [...this.tasks];

    // Filter by status
    if (this.currentFilter === "active") {
      filtered = filtered.filter((t) => !t.completed);
    } else if (this.currentFilter === "completed") {
      filtered = filtered.filter((t) => t.completed);
    }

    // Filter by matakuliah
    if (this.currentMatkul) {
      filtered = filtered.filter((t) => t.matkul === this.currentMatkul);
    }

    // Search
    if (this.searchQuery) {
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(this.searchQuery) ||
          (t.description &&
            t.description.toLowerCase().includes(this.searchQuery)) ||
          (t.matkul && t.matkul.toLowerCase().includes(this.searchQuery)) ||
          (t.category && t.category.toLowerCase().includes(this.searchQuery)),
      );
    }

    // Sort
    switch (this.currentSort) {
      case "oldest":
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "newest":
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "matkul":
        filtered.sort((a, b) => (a.matkul || "").localeCompare(b.matkul || ""));
        break;
      case "alphabetical":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return filtered;
  }

  // ===== Rendering =====

  render() {
    const filtered = this.getFilteredTasks();
    this.renderTaskList(filtered);
    this.updateCounts();
    this.updateProgress();
  }

  renderTaskList(tasks) {
    if (tasks.length === 0) {
      this.taskList.classList.add("hidden");
      this.emptyState.classList.remove("hidden");

      const emptyTitle = document.getElementById("emptyTitle");
      const emptyDesc = document.getElementById("emptyDesc");

      if (this.searchQuery) {
        emptyTitle.textContent = "Tidak ditemukan";
        emptyDesc.textContent = `Tidak ada tugas yang cocok dengan "${this.searchQuery}"`;
      } else if (this.currentFilter === "completed") {
        emptyTitle.textContent = "Belum ada tugas selesai";
        emptyDesc.textContent =
          "Tandai tugas sebagai selesai untuk melihatnya di sini";
      } else if (this.currentFilter === "active") {
        emptyTitle.textContent = "Semua tugas selesai! 🎉";
        emptyDesc.textContent = "Kerja bagus! Tambah tugas baru untuk memulai";
      } else if (this.currentMatkul) {
        emptyTitle.textContent = `Belum ada tugas ${this.currentMatkul}`;
        emptyDesc.textContent = "Tambah tugas baru untuk matakuliah ini";
      } else {
        emptyTitle.textContent = "Belum ada tugas";
        emptyDesc.textContent = "Mulai dengan menambahkan tugas baru di atas";
      }
      return;
    }

    this.taskList.classList.remove("hidden");
    this.emptyState.classList.add("hidden");

    this.taskList.innerHTML = tasks
      .map((task) => this.createTaskHTML(task))
      .join("");

    // Bind task events
    this.taskList.querySelectorAll(".task-checkbox").forEach((cb) => {
      cb.addEventListener("click", () => this.toggleComplete(cb.dataset.id));
    });
    this.taskList.querySelectorAll(".task-action-btn.edit").forEach((btn) => {
      btn.addEventListener("click", () => this.showEditModal(btn.dataset.id));
    });
    this.taskList.querySelectorAll(".task-action-btn.delete").forEach((btn) => {
      btn.addEventListener("click", () => this.showDeleteModal(btn.dataset.id));
    });
  }

  getMatkulKey(matkul) {
    return MATKUL_KEYS[matkul] || "algo";
  }

  createTaskHTML(task) {
    const isOverdue =
      task.dueDate &&
      !task.completed &&
      new Date(task.dueDate) < new Date(new Date().toDateString());
    const matkulKey = this.getMatkulKey(task.matkul);

    let metaTags = "";
    if (task.matkul) {
      metaTags += `<span class="task-tag tag-matkul">📚 ${this.escapeHTML(task.matkul)}</span>`;
    }
    if (task.category) {
      metaTags += `<span class="task-tag tag-jenis">📝 ${this.escapeHTML(task.category)}</span>`;
    }
    if (task.dueDate) {
      const dateClass = isOverdue ? "tag-overdue" : "tag-date";
      const dateLabel = isOverdue ? "⚠ " : "📅 ";
      metaTags += `<span class="task-tag ${dateClass}">${dateLabel}${this.formatDate(task.dueDate)}</span>`;
    }

    return `
            <div class="task-item ${task.completed ? "completed" : ""}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? "checked" : ""} matkul-${matkulKey}" data-id="${task.id}"></div>
                <div class="task-content">
                    <div class="task-title">${this.escapeHTML(task.title)}</div>
                    ${task.description ? `<div class="task-description">${this.escapeHTML(task.description)}</div>` : ""}
                    <div class="task-meta">${metaTags}</div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn edit" data-id="${task.id}" title="Edit">✏️</button>
                    <button class="task-action-btn delete" data-id="${task.id}" title="Hapus">🗑️</button>
                </div>
            </div>
        `;
  }

  updateCounts() {
    const all = this.tasks.length;
    const active = this.tasks.filter((t) => !t.completed).length;
    const completed = this.tasks.filter((t) => t.completed).length;

    document.getElementById("count-all").textContent = all;
    document.getElementById("count-active").textContent = active;
    document.getElementById("count-completed").textContent = completed;

    // Count per matakuliah
    for (const [matkul, key] of Object.entries(MATKUL_KEYS)) {
      const el = document.getElementById(`count-${key}`);
      if (el) {
        el.textContent = this.tasks.filter(
          (t) => t.matkul === matkul && !t.completed,
        ).length;
      }
    }
  }

  updateProgress() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

    const circumference = 2 * Math.PI * 24; // r=24
    const offset = circumference - (pct / 100) * circumference;
    this.progressRing.style.strokeDashoffset = offset;
    this.progressText.textContent = pct + "%";
    this.statsDetail.textContent = `${completed} dari ${total} selesai`;
  }

  updatePageTitle() {
    const titles = {
      all: ["Semua Tugas", "Kelola semua tugas matakuliah Anda"],
      active: ["Tugas Aktif", "Tugas yang belum selesai"],
      completed: ["Tugas Selesai", "Tugas yang sudah diselesaikan"],
    };

    if (this.currentMatkul) {
      this.pageTitle.textContent = this.currentMatkul;
      this.pageSubtitle.textContent = `Tugas untuk matakuliah ${this.currentMatkul}`;
    } else {
      const t = titles[this.currentFilter] || titles.all;
      this.pageTitle.textContent = t[0];
      this.pageSubtitle.textContent = t[1];
    }
  }

  // ===== Utilities =====

  save() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(this.tasks));
  }

  resetAddForm() {
    this.taskTitleInput.value = "";
    this.taskDescInput.value = "";
    this.taskMatkul.selectedIndex = 0;
    this.taskCategory.selectedIndex = 0;
    this.taskDueDate.value = "";
  }

  formatDate(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("removing");
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  window.app = new TaskFlowApp();
});
