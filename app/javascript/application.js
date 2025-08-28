import { Application } from "@hotwired/stimulus";

window.Stimulus = Application.start();

import TodoController from "./controllers/todo_controller.js";
Stimulus.register("todo", TodoController);
