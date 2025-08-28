import { Application } from "@hotwired/stimulus";

window.Stimulus = Application.start();

import TodolistController from "./controllers/todolist_controller.js";
Stimulus.register("todolist", TodolistController);
import ThemeController from "./controllers/theme_controller.js"
Stimulus.register("theme", ThemeController);
