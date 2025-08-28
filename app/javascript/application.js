import { Application } from "@hotwired/stimulus";

window.Stimulus = Application.start();

import TodolistController from "./controllers/todolist_controller.js";
Stimulus.register("todolist", TodolistController);
