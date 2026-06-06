// Task Manager App
const STORAGE_KEY = 'taskflow_tasks';
let tasks = [];
let editingTaskId = null;
let confirmCallback = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupEventListeners();
    renderTasks();
    updateStats();
});

// Setup event listeners
function setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', switchTab);
    });

    // Modal controls
    document.getElementById('addTaskBtn').addEventListener('click', openAddModal);
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.getElementById('modalCancel').addEventListener('click', closeModal);
    document.getElementById('modalSave').addEventListener('click', saveTask);

    // Confirm dialog
    document.getElementById('confirmCancel').addEventListener('click', closeConfirm);
    document.getElementById('confirmOk').addEventListener('click', () => {
        if (confirmCallback) confirmCallback();
        closeConfirm();
    });

    // Close modal on background click
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });

    document.getElementById('confirmDialog').addEventListener('click', (e) => {
        if (e.target.id === 'confirmDialog') closeConfirm();
    });
}

// Tab switching
function switchTab(e) {
    const tabName = e.currentTarget.dataset.tab;
    
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabName + '-tab').classList.add('active');

    if (tabName === 'stats') {
        updateStats();
    }
}

// Load tasks from localStorage
function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    tasks = saved ? JSON.parse(saved) : [];
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Render tasks
function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const emptyState = document.getElementById('emptyState');
    
    tasksList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    // Sort: active tasks first, then completed
    const sorted = [...tasks].sort((a, b) => {
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1;
    });

    sorted.forEach(task => {
        const taskEl = createTaskElement(task);
        tasksList.appendChild(taskEl);
    });
}

// Create task element
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    const date = new Date(task.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    div.innerHTML = `
        <div class="task-checkbox" onclick="toggleTask('${task.id}')">${task.completed ? '✓' : ''}</div>
        <div class="task-content">
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-description">${escapeHtml(task.description)}</div>
            <div class="task-date">${date}</div>
        </div>
        <div class="task-actions">
            <button class="btn-icon edit" onclick="openEditModal('${task.id}')">✎</button>
            <button class="btn-icon delete" onclick="deleteTask('${task.id}')">🗑</button>
        </div>
    `;
    
    return div;
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Open add modal
function openAddModal() {
    editingTaskId = null;
    document.getElementById('modalTitle').textContent = 'Add New Task';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('modal').classList.add('active');
    document.getElementById('taskTitle').focus();
}

// Open edit modal
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    editingTaskId = id;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description;
    document.getElementById('modal').classList.add('active');
    document.getElementById('taskTitle').focus();
}

// Save task
function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();

    if (!title) {
        alert('Please enter a task title');
        return;
    }

    if (editingTaskId) {
        // Edit existing task
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.title = title;
            task.description = description;
        }
    } else {
        // Add new task
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
    }

    saveTasks();
    renderTasks();
    updateStats();
    closeModal();
}

// Delete task
function deleteTask(id) {
    confirmCallback = () => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    };

    document.getElementById('confirmMessage').textContent = 'Delete this task?';
    document.getElementById('confirmDialog').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('modal').classList.remove('active');
    editingTaskId = null;
}

// Close confirm dialog
function closeConfirm() {
    document.getElementById('confirmDialog').classList.remove('active');
    confirmCallback = null;
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completionRate').textContent = rate;
    document.getElementById('progressFill').style.width = rate + '%';
}

// Utility: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle back button
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.getElementById('modal').classList.contains('active')) {
            closeModal();
        } else if (document.getElementById('confirmDialog').classList.contains('active')) {
            closeConfirm();
        }
    }
});
