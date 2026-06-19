const API_URL = "https://dummyjson.com/todos";

let todos = [];

const pendingList =
    document.getElementById("pending-list");

const completedList =
    document.getElementById("completed-list");

const todoInput =
    document.getElementById("todo-input");

const submitBtn =
    document.getElementById("submit-btn");



function saveTodos() {
    localStorage.setItem(
        "todos",
        JSON.stringify(todos)
    );
}

function loadTodosFromStorage() {
    const saved =
        localStorage.getItem("todos");

    if (!saved) return false;

    todos = JSON.parse(saved);
    render();

    return true;
}




async function getTodos() {
    try {
        const response =
            await fetch(API_URL);

        const data =
            await response.json();

        todos = data.todos;

        saveTodos();
        render();
    }
    catch (error) {
        console.error(error);
    }
}



async function addTodo(text) {

    try {

        const response =
            await fetch(
                `${API_URL}/add`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body: JSON.stringify({
                        todo: text,
                        completed: false,
                        userId: 1
                    })
                }
            );

        const newTodo =
            await response.json();

        newTodo.id = Date.now();

        todos.unshift(newTodo);

        saveTodos();
        render();

    } catch (error) {
        console.error(error);
    }
}



async function deleteTodo(id) {

    try {

        await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        todos = todos.filter(
            todo => todo.id !== id
        );

        saveTodos();
        render();

    } catch (error) {
        console.error(error);
    }
}



async function toggleTodo(id) {

    const todo =
        todos.find(
            todo => todo.id === id
        );

    if (!todo) return;

    const updatedStatus =
        !todo.completed;

    try {

        await fetch(
            `${API_URL}/${id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    completed:
                        updatedStatus
                })
            }
        );

        todo.completed =
            updatedStatus;

        saveTodos();
        render();

    } catch (error) {
        console.error(error);
    }
}



async function editTodo(
    id,
    newText
) {

    try {

        await fetch(
            `${API_URL}/${id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    todo: newText
                })
            }
        );

        const todo =
            todos.find(
                todo => todo.id === id
            );

        if (todo) {
            todo.todo = newText;
        }

        saveTodos();
        render();

    } catch (error) {
        console.error(error);
    }
}



function createTodoElement(todo) {

    const li =
        document.createElement("li");

    li.className = "todo-item";
    li.dataset.id = todo.id;

    li.innerHTML = `
        <span class="todo-text">
            ${todo.todo}
        </span>

        <button class="toggle-btn">
            ${todo.completed ? "←" : "→"}
        </button>

        <button class="edit-btn">
            Edit
        </button>

        <button class="delete-btn">
            Delete
        </button>
    `;

    return li;
}




function render() {

    pendingList.replaceChildren();
    completedList.replaceChildren();

    todos.forEach(todo => {

        const element =
            createTodoElement(todo);

        if (todo.completed) {
            completedList.append(
                element
            );
        } else {
            pendingList.append(
                element
            );
        }
    });
}



function handleListClick(event) {

    const button =
        event.target;

    const todoItem =
        button.closest(".todo-item");

    if (!todoItem) return;

    const id =
        Number(todoItem.dataset.id);

    if (
        button.classList.contains(
            "delete-btn"
        )
    ) {
        deleteTodo(id);
    }

    if (
        button.classList.contains(
            "toggle-btn"
        )
    ) {
        toggleTodo(id);
    }

    if (
        button.classList.contains(
            "edit-btn"
        )
    ) {

        const span =
            todoItem.querySelector(
                ".todo-text"
            );

        const currentText =
            span.textContent;

        const input =
            document.createElement(
                "input"
            );

        input.value =
            currentText;

        span.replaceWith(input);

        button.textContent =
            "Save";

        button.classList.remove(
            "edit-btn"
        );

        button.classList.add(
            "save-btn"
        );
    }

    else if (
        button.classList.contains(
            "save-btn"
        )
    ) {

        const input =
            todoItem.querySelector(
                "input"
            );

        const updatedText =
            input.value.trim();

        if (!updatedText) return;

        editTodo(
            id,
            updatedText
        );
    }
}

pendingList.addEventListener(
    "click",
    handleListClick
);

completedList.addEventListener(
    "click",
    handleListClick
);




submitBtn.addEventListener(
    "click",
    () => {

        const text =
            todoInput.value.trim();

        if (!text) return;

        addTodo(text);

        todoInput.value = "";
    }
);



if (
    !loadTodosFromStorage()
) {
    getTodos();
}