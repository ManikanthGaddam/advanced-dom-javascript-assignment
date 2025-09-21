const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};

const saveTodos = (todos) => {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
};

const loadTodos = () => {
    try {
        return JSON.parse(localStorage.getItem('todos') || '[]');
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return [];
    }
};

const renderTodos = (todos, filter = 'all', search = '') => {
    const todoList = document.getElementById('todoList');
    const todoStats = document.getElementById('todoStats');
    let filteredTodos = todos;

    if (search) {
        filteredTodos = todos.filter(todo => todo.text.toLowerCase().includes(search.toLowerCase()));
    }

    if (filter === 'active') {
        filteredTodos = filteredTodos.filter(todo => !todo.completed);
    } else if (filter === 'completed') {
        filteredTodos = filteredTodos.filter(todo => todo.completed);
    }

    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;

    todoStats.textContent = `📝 Todo List (${total} total, ${completed} completed)`;
    todoList.innerHTML = filteredTodos.length === 0
        ? '<p>No todos match your criteria</p>'
        : filteredTodos.map(todo => `
            <div class="todo-item">
                <input type="checkbox" data-id="${todo.id}" ${todo.completed ? 'checked' : ''}>
                <span style="${todo.completed ? 'text-decoration: line-through;' : ''}">${todo.text}</span>
                <button class="delete-btn" data-id="${todo.id}">Delete</button>
            </div>
        `).join('');
};

const addTodo = (text) => {
    if (!text.trim()) return;
    const todos = loadTodos();
    todos.push({
        id: Date.now(),
        text,
        completed: false,
        createdAt: new Date().toISOString()
    });
    saveTodos(todos);
    renderTodos(todos, document.querySelector('.filter.active').dataset.filter, document.getElementById('searchInput').value);
    document.getElementById('todoInput').value = '';
};

const toggleTodo = (id) => {
    const todos = loadTodos();
    const todo = todos.find(t => t.id === Number(id));
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos(todos);
        renderTodos(todos, document.querySelector('.filter.active').dataset.filter, document.getElementById('searchInput').value);
    }
};

const deleteTodo = (id) => {
    const todos = loadTodos().filter(t => t.id !== Number(id));
    saveTodos(todos);
    renderTodos(todos, document.querySelector('.filter.active').dataset.filter, document.getElementById('searchInput').value);
};

const searchTodos = debounce((value) => {
    renderTodos(loadTodos(), document.querySelector('.filter.active').dataset.filter, value);
}, 400);

document.getElementById('addTodo').addEventListener('click', () => {
    addTodo(document.getElementById('todoInput').value);
});

document.getElementById('todoInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo(e.target.value);
    }
});

document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTodos(e.target.value);
});

document.getElementById('todoList').addEventListener('click', (e) => {
    if (e.target.type === 'checkbox') {
        toggleTodo(e.target.dataset.id);
    } else if (e.target.classList.contains('delete-btn')) {
        deleteTodo(e.target.dataset.id);
    }
});

document.querySelector('.filters').addEventListener('click', (e) => {
    if (e.target.classList.contains('filter')) {
        document.querySelectorAll('.filter').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        renderTodos(loadTodos(), e.target.dataset.filter, document.getElementById('searchInput').value);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    renderTodos(loadTodos());
});