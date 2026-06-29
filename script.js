// Selectores del DOM
const taskForm = document.getElementById("taskForm");
const tituloInput = document.getElementById("titulo");
const prioridadSelect = document.getElementById("prioridad");
const fechaInput = document.getElementById("fechaLimite");
const filters = document.querySelectorAll(".filters span");
const clearAll = document.querySelector(".clear-btn");
const taskBox = document.querySelector(".task-box");

// Arreglo de objetos para almacenar tareas
let todos = JSON.parse(localStorage.getItem("todo-list")) || [];
let editId = null;
let isEditTask = false;

// Event Listeners
taskForm.addEventListener("submit", handleSubmit);
filters.forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelector("span.active").classList.remove("active");
        btn.classList.add("active");
        showTodo(btn.id);
    });
});

clearAll.addEventListener("click", clearAllTasks);

// Función para manejar el envío del formulario
function handleSubmit(e) {
    e.preventDefault();
    
    // Obtener valores del formulario
    const titulo = tituloInput.value.trim();
    const prioridad = prioridadSelect.value;
    const fechaLimite = fechaInput.value;
    
    // Validaciones
    if (!validarFormulario(titulo, prioridad, fechaLimite)) {
        return;
    }
    
    // Crear objeto de tarea
    if (!isEditTask) {
        const nuevaTarea = {
            id: Date.now(),
            titulo: titulo,
            prioridad: prioridad,
            fechaLimite: fechaLimite,
            status: "pending"
        };
        todos.push(nuevaTarea);
    } else {
        // Editar tarea existente
        todos[editId].titulo = titulo;
        todos[editId].prioridad = prioridad;
        todos[editId].fechaLimite = fechaLimite;
        isEditTask = false;
        editId = null;
    }
    
    // Guardar en localStorage y actualizar vista
    localStorage.setItem("todo-list", JSON.stringify(todos));
    showTodo(document.querySelector("span.active").id);
    
    // Limpiar formulario
    taskForm.reset();
}

// Función de validación
function validarFormulario(titulo, prioridad, fechaLimite) {
    // Validar campos vacíos
    if (!titulo) {
        alert("⚠️ El título de la tarea es obligatorio");
        tituloInput.focus();
        return false;
    }
    
    if (!prioridad) {
        alert("⚠️ Debes seleccionar una prioridad");
        prioridadSelect.focus();
        return false;
    }
    
    if (!fechaLimite) {
        alert("⚠️ Debes seleccionar una fecha límite");
        fechaInput.focus();
        return false;
    }
    
    // Validar formato de fecha (que no sea una fecha pasada)
    const fechaSeleccionada = new Date(fechaLimite);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaSeleccionada < hoy) {
        alert("⚠️ La fecha límite no puede ser anterior a hoy");
        fechaInput.focus();
        return false;
    }
    
    return true;
}

// Función para mostrar tareas
function showTodo(filter) {
    let liTag = "";
    
    if (todos && todos.length > 0) {
        todos.forEach((todo, id) => {
            let completed = todo.status === "completed" ? "checked" : "";
            
            if (filter === todo.status || filter === "all") {
                // Formatear fecha para mostrar
                const fechaFormateada = formatearFecha(todo.fechaLimite);
                
                liTag += `<li class="task">
                    <label for="${id}">
                        <input onclick="updateStatus(this)" type="checkbox" id="${id}" ${completed}>
                        <div>
                            <p class="${completed}">${todo.titulo}</p>
                            <div class="task-info">
                                <span class="task-priority priority-${todo.prioridad}">${todo.prioridad}</span>
                                <span class="task-date">📅 ${fechaFormateada}</span>
                            </div>
                        </div>
                    </label>
                    <div class="settings">
                        <i onclick="showMenu(this)" class="uil uil-ellipsis-h"></i>
                        <ul class="task-menu">
                            <li onclick='editTask(${id})'><i class="uil uil-pen"></i>Editar</li>
                            <li onclick='deleteTask(${id}, "${filter}")'><i class="uil uil-trash"></i>Eliminar</li>
                        </ul>
                    </div>
                </li>`;
            }
        });
    }
    
    taskBox.innerHTML = liTag || `<span>No tienes tareas aquí</span>`;
    
    // Controlar visibilidad del botón "Limpiar Todo"
    let checkTask = taskBox.querySelectorAll(".task");
    !checkTask.length ? clearAll.classList.remove("active") : clearAll.classList.add("active");
    taskBox.offsetHeight >= 300 ? taskBox.classList.add("overflow") : taskBox.classList.remove("overflow");
}

// Función para formatear fecha
function formatearFecha(fecha) {
    const opciones = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', opciones);
}

// Inicializar mostrando todas las tareas
showTodo("all");

// Función para mostrar menú de opciones
function showMenu(selectedTask) {
    let menuDiv = selectedTask.parentElement.lastElementChild;
    menuDiv.classList.add("show");
    
    document.addEventListener("click", e => {
        if (e.target.tagName !== "I" || e.target !== selectedTask) {
            menuDiv.classList.remove("show");
        }
    });
}

// Función para actualizar estado de tarea
function updateStatus(selectedTask) {
    let taskName = selectedTask.parentElement.lastElementChild.querySelector("p");
    let taskId = selectedTask.id;
    
    if (selectedTask.checked) {
        taskName.classList.add("checked");
        todos[taskId].status = "completed";
    } else {
        taskName.classList.remove("checked");
        todos[taskId].status = "pending";
    }
    
    localStorage.setItem("todo-list", JSON.stringify(todos));
}

// Función para editar tarea
function editTask(taskId) {
    editId = taskId;
    isEditTask = true;
    
    tituloInput.value = todos[taskId].titulo;
    prioridadSelect.value = todos[taskId].prioridad;
    fechaInput.value = todos[taskId].fechaLimite;
    
    tituloInput.focus();
    taskForm.querySelector(".add-btn").textContent = "Actualizar Tarea";
}

// Función para eliminar tarea
function deleteTask(deleteId, filter) {
    isEditTask = false;
    todos.splice(deleteId, 1);
    localStorage.setItem("todo-list", JSON.stringify(todos));
    showTodo(filter);
}

// Función para limpiar todas las tareas
function clearAllTasks() {
    isEditTask = false;
    todos = [];
    localStorage.setItem("todo-list", JSON.stringify(todos));
    showTodo(document.querySelector("span.active").id);
}