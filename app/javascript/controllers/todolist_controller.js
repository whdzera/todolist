import { Controller } from "@hotwired/stimulus";
import Sortable from "sortablejs";
import Swal from "sweetalert2";

export default class TodolistController extends Controller {
  static targets = ["taskInput", "taskList", "taskCount", "noTasksMessage"];
  static values = { currentFilter: String };

  connect() {
    this.tasks = [];
    this.loadTasks();
    this.initSortable();
  }

  initSortable() {
    new Sortable(this.taskListTarget, {
      animation: 150,
      handle: ".cursor-move", // Drag handle selector
      ghostClass: "bg-gray-700/50", // Class for the drop placeholder
      dragClass: "opacity-50", // Class for the dragged item
      onEnd: (event) => {
        // Update tasks array based on new order
        const taskElements = Array.from(this.taskListTarget.children);
        const newTasks = [];

        taskElements.forEach((element) => {
          if (element.dataset.taskId) {
            const taskId = parseInt(element.dataset.taskId);
            const task = this.tasks.find((t) => t.id === taskId);
            if (task) {
              newTasks.push(task);
            }
          }
        });

        this.tasks = newTasks;
        this.saveTasks();
      },
    });
  }

  loadTasks() {
    try {
      const savedTasks = localStorage.getItem("todoTasks");
      if (savedTasks) {
        this.tasks = JSON.parse(savedTasks);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
      this.tasks = [];
    }
    this.renderTasks();
  }

  saveTasks() {
    try {
      localStorage.setItem("todoTasks", JSON.stringify(this.tasks));
    } catch (error) {
      console.error("Error saving tasks:", error);
    }
  }

  // Add a new task
  addTask() {
    const taskText = this.taskInputTarget.value.trim();
    if (taskText === "") return;

    const newTask = {
      id: Date.now(),
      text: taskText,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(newTask);
    this.taskInputTarget.value = "";
    this.saveTasks();
    this.renderTasks();
  }

  // Handle Enter key press
  handleKeypress(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.addTask();
    }
  }

  // Delete a task (simplified without SweetAlert)
  deleteTask(event) {
    event.preventDefault();
    const button = event.currentTarget;
    const taskId = parseInt(button.dataset.taskId);
    const taskElement = button.closest("[data-task-id]");

    // Add fade out animation
    taskElement.style.transition = "all 0.3s ease";
    taskElement.style.opacity = "0";
    taskElement.style.transform = "translateX(20px)";

    setTimeout(() => {
      this.tasks = this.tasks.filter((task) => task.id !== taskId);
      this.saveTasks();
      this.renderTasks();
    }, 300);
  }

  // Toggle task completion
  toggleCompleted(event) {
    const id = parseInt(event.currentTarget.dataset.taskId);
    this.tasks = this.tasks.map((task) => {
      if (task.id === id) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });
    this.saveTasks();
    this.renderTasks();
  }

  // Clear completed tasks with SweetAlert confirmation
  async clearCompleted() {
    const completedTasks = this.tasks.filter((task) => task.completed);

    if (completedTasks.length === 0) {
      Swal.fire({
        title: "No Completed Tasks",
        text: "There are no completed tasks to clear.",
        icon: "info",
        background: document.documentElement.classList.contains("dark")
          ? "#1F2937"
          : "#FFFFFF",
        color: document.documentElement.classList.contains("dark")
          ? "#FFFFFF"
          : "#000000",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Clear Completed Tasks?",
      text: `Are you sure you want to clear ${completedTasks.length} completed task(s)?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Clear",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      background: document.documentElement.classList.contains("dark")
        ? "#1F2937"
        : "#FFFFFF",
      color: document.documentElement.classList.contains("dark")
        ? "#FFFFFF"
        : "#000000",
    });

    if (result.isConfirmed) {
      const completedElements = this.taskListTarget.querySelectorAll(
        "[data-task-id].completed"
      );

      // Animate all completed tasks
      completedElements.forEach((element) => {
        element.style.transition = "all 0.3s ease";
        element.style.opacity = "0";
        element.style.transform = "translateX(20px)";
      });

      setTimeout(() => {
        this.tasks = this.tasks.filter((task) => !task.completed);
        this.saveTasks();
        this.renderTasks();

        // Show success message
        Swal.fire({
          title: "Cleared!",
          text: "Completed tasks have been cleared.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: document.documentElement.classList.contains("dark")
            ? "#1F2937"
            : "#FFFFFF",
          color: document.documentElement.classList.contains("dark")
            ? "#FFFFFF"
            : "#000000",
        });
      }, 300);
    }
  }

  // Filter tasks
  filterTasks(event) {
    const filter = event.currentTarget.dataset.filter;
    this.currentFilterValue = filter;

    // Update active tab styling
    const filterButtons = this.element.querySelectorAll("[data-filter]");
    filterButtons.forEach((btn) => {
      if (btn.dataset.filter === filter) {
        btn.classList.add("bg-blue-500", "text-white");
        btn.classList.remove("text-gray-300", "hover:text-white");
      } else {
        btn.classList.remove("bg-blue-500", "text-white");
        btn.classList.add("text-gray-300", "hover:text-white");
      }
    });

    this.renderTasks();
  }

  // Render tasks
  renderTasks() {
    // Filter tasks based on current filter
    let filteredTasks = this.tasks;
    if (this.currentFilterValue === "active") {
      filteredTasks = this.tasks.filter((task) => !task.completed);
    } else if (this.currentFilterValue === "completed") {
      filteredTasks = this.tasks.filter((task) => task.completed);
    }

    // Clear task list
    this.taskListTarget.innerHTML = "";

    // Update task count
    const activeCount = this.tasks.filter((task) => !task.completed).length;
    this.taskCountTarget.textContent = `${activeCount} task${
      activeCount !== 1 ? "s" : ""
    } left`;

    // Show "No tasks" message if there are no tasks
    if (filteredTasks.length === 0) {
      const noTasksMsg = document.createElement("div");
      noTasksMsg.className = "text-center py-8 text-gray-400";
      noTasksMsg.textContent =
        this.currentFilterValue === "all"
          ? "No tasks yet"
          : this.currentFilterValue === "active"
          ? "No active tasks"
          : "No completed tasks";
      this.taskListTarget.appendChild(noTasksMsg);
      return;
    }

    // Render tasks
    filteredTasks.forEach((task) => {
      const taskItem = document.createElement("div");
      taskItem.className =
        "flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 transition-colors duration-200";
      taskItem.dataset.taskId = task.id; // Add data-task-id attribute for sorting

      taskItem.innerHTML = `
        <div class="flex-shrink-0 mr-3 text-gray-400 cursor-move">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </div>
        <button 
          data-action="click->todolist#toggleCompleted"
          data-task-id="${task.id}"
          class="flex-shrink-0 mr-3 text-xl hover:text-blue-400 transition-colors duration-200">
          ${
            task.completed
              ? this.getCheckboxCheckedSvg()
              : this.getCheckboxUncheckedSvg()
          }
        </button>
        <span class="flex-1 text-left break-words ${
          task.completed
            ? "line-through text-gray-400 dark:text-gray-500"
            : "text-gray-900 dark:text-white"
        }">${this.escapeHtml(task.text)}</span>
        <button 
          data-action="click->todolist#deleteTask"
          data-task-id="${task.id}"
          class="delete-btn clickable flex-shrink-0 ml-3 text-red-400 hover:text-red-300 transition-colors duration-200 p-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
        </button>
      `;

      this.taskListTarget.appendChild(taskItem);
    });

    // Reinitialize Sortable after rendering
    this.initSortable();
  }

  getCheckboxCheckedSvg() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-500 dark:text-blue-400 clickable" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
      </svg>
    `;
  }

  getCheckboxUncheckedSvg() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-400 dark:text-gray-500 clickable" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clip-rule="evenodd" />
      </svg>
    `;
  }

  // Escape HTML to prevent XSS
  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
