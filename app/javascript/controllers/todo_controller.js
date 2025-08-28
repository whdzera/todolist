import { Controller } from "@hotwired/stimulus";

export default class TodoController extends Controller {
  static targets = ["input", "list", "count", "template"];
  static values = {
    tasks: Array,
    filter: String,
  };

  connect() {
    this.filterValue = "all";
    this.loadTasks();
    this.render();
  }

  tasksValueChanged() {
    this.saveTasks();
    this.render();
  }

  filterValueChanged() {
    this.render();
    this.updateFilterTabs();
  }

  loadTasks() {
    const storedTasks = localStorage.getItem("stimulus-tasks");
    if (storedTasks) {
      this.tasksValue = JSON.parse(storedTasks);
    } else {
      this.tasksValue = [];
    }
  }

  saveTasks() {
    localStorage.setItem("stimulus-tasks", JSON.stringify(this.tasksValue));
  }

  addTask(event) {
    event.preventDefault();
    const taskText = this.inputTarget.value.trim();
    if (taskText === "") return;

    const newTask = {
      id: Date.now(),
      text: taskText,
      completed: false,
    };

    this.tasksValue = [...this.tasksValue, newTask];
    this.inputTarget.value = "";
  }

  toggleTask(event) {
    const taskId = parseInt(event.currentTarget.dataset.taskId);
    this.tasksValue = this.tasksValue.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
  }

  deleteTask(event) {
    const taskId = parseInt(event.currentTarget.dataset.taskId);
    this.tasksValue = this.tasksValue.filter((task) => task.id !== taskId);
  }

  clearCompleted() {
    this.tasksValue = this.tasksValue.filter((task) => !task.completed);
  }

  setFilter(event) {
    event.preventDefault();
    this.filterValue = event.currentTarget.dataset.filter;
  }

  handleKeydown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.addTask(event);
    }
  }

  render() {
    const filteredTasks = this.getFilteredTasks();
    const activeCount = this.tasksValue.filter(
      (task) => !task.completed
    ).length;

    // Update count
    this.countTarget.textContent = `${activeCount} task${
      activeCount !== 1 ? "s" : ""
    } left`;

    // Clear and render tasks
    this.listTarget.innerHTML = "";

    if (filteredTasks.length === 0) {
      this.renderNoTasks();
    } else {
      filteredTasks.forEach((task) => this.renderTask(task));
    }
  }

  getFilteredTasks() {
    switch (this.filterValue) {
      case "active":
        return this.tasksValue.filter((task) => !task.completed);
      case "completed":
        return this.tasksValue.filter((task) => task.completed);
      default:
        return this.tasksValue;
    }
  }

  renderNoTasks() {
    const noTasksElement = document.createElement("div");
    noTasksElement.className = "text-center py-8 text-gray-400";
    noTasksElement.textContent = "No tasks";
    this.listTarget.appendChild(noTasksElement);
  }

  renderTask(task) {
    const taskElement = document.createElement("div");
    taskElement.className =
      "flex items-center p-4 border-b border-gray-700 group hover:bg-gray-800 transition-colors";

    taskElement.innerHTML = `
                    <div class="drag-handle cursor-move mr-3 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <i class="fas fa-grip-vertical"></i>
                    </div>
                    <button 
                        class="mr-3 text-xl transition-colors hover:text-blue-400" 
                        data-action="click->todo#toggleTask"
                        data-task-id="${task.id}"
                    >
                        <i class="far ${
                          task.completed
                            ? "fa-check-square text-green-400"
                            : "fa-square text-gray-400"
                        }"></i>
                    </button>
                    <span class="flex-grow text-left break-words mr-3 ${
                      task.completed
                        ? "line-through text-gray-500"
                        : "text-gray-100"
                    }">
                        ${this.escapeHtml(task.text)}
                    </span>
                    <button 
                        class="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all p-2 rounded hover:bg-red-500/10"
                        data-action="click->todo#deleteTask"
                        data-task-id="${task.id}"
                    >
                        <i class="fas fa-trash"></i>
                    </button>
                `;

    this.listTarget.appendChild(taskElement);
  }

  updateFilterTabs() {
    const tabs = this.element.querySelectorAll("[data-filter]");
    tabs.forEach((tab) => {
      if (tab.dataset.filter === this.filterValue) {
        tab.classList.add("bg-blue-600", "text-white");
        tab.classList.remove("text-gray-300", "hover:text-white");
      } else {
        tab.classList.remove("bg-blue-600", "text-white");
        tab.classList.add("text-gray-300", "hover:text-white");
      }
    });
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
