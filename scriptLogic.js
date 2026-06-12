const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('new-task');
const dateInput = document.getElementById('task-date');
const timeInput = document.getElementById('task-time');
const priorityInput = document.getElementById('task-priority');
const taskList = document.getElementById('task-list');
const totalTaskLabel = document.getElementById('total-task');
const completedTaskLabel = document.getElementById('completed-task');
const filterButtons = document.querySelectorAll('.filter-btn');
const themeButtons = document.querySelectorAll('.theme-btn');
const modeToggle = document.getElementById('mode-toggle');

let tasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
let currentFilter = 'all';
let isLightMode = false;

function saveState() {
  localStorage.setItem('todoTasks', JSON.stringify(tasks));
  localStorage.setItem('todoTheme', document.body.className);
  localStorage.setItem('todoMode', isLightMode ? 'light' : 'dark');
}

function formatDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function createTaskCard(task) {
  const card = document.createElement('article');
  card.className = `task-card${task.completed ? ' completed' : ''}`;

  const details = document.createElement('div');
  details.className = 'task-details';

  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.text;
  details.appendChild(title);

  const metaRow = document.createElement('div');
  metaRow.className = 'task-meta-row';

  if (task.date) {
    const dateLabel = document.createElement('span');
    dateLabel.textContent = formatDate(task.date);
    metaRow.appendChild(dateLabel);
  }

  if (task.time) {
    const timeLabel = document.createElement('span');
    timeLabel.textContent = task.time;
    metaRow.appendChild(timeLabel);
  }

  const priorityTag = document.createElement('span');
  priorityTag.className = `task-tag tag-${task.priority}`;
  priorityTag.textContent = `${task.priority} priority`;
  metaRow.appendChild(priorityTag);
  details.appendChild(metaRow);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const completeBtn = document.createElement('button');
  completeBtn.type = 'button';
  completeBtn.className = 'complete-btn';
  completeBtn.textContent = task.completed ? 'Undo' : 'Complete';
  completeBtn.addEventListener('click', () => toggleTask(task.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => removeTask(task.id));

  actions.appendChild(completeBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(details);
  card.appendChild(actions);
  return card;
}

function renderTasks() {
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  taskList.innerHTML = '';

  if (filteredTasks.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = '<strong>No tasks yet</strong><p>Add your first task to get started.</p>';
    taskList.appendChild(emptyState);
  } else {
    filteredTasks.forEach((task) => taskList.appendChild(createTaskCard(task)));
  }

  totalTaskLabel.textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'}`;
  const completedCount = tasks.filter((task) => task.completed).length;
  completedTaskLabel.textContent = `${completedCount} completed`;
}

function addTask(event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  const newTask = {
    id: Date.now().toString(),
    text,
    date: dateInput.value,
    time: timeInput.value,
    priority: priorityInput.value,
    completed: false,
  };

  tasks.push(newTask);
  saveState();
  renderTasks();
  taskForm.reset();
  priorityInput.value = 'medium';
  taskInput.focus();
}

function clearTaskInput() {
  taskForm.reset();
  priorityInput.value = 'medium';
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
  saveState();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveState();
  renderTasks();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  renderTasks();
}

function applyTheme(theme) {
  themeButtons.forEach((button) => button.classList.toggle('active', button.dataset.theme === theme));
  document.body.classList.remove('theme-purple-blue', 'theme-red-yellow', 'theme-green-blue', 'theme-purple-pink', 'theme-orange-yellow');
  document.body.classList.add(`theme-${theme}`);
  saveState();
}

function toggleMode() {
  isLightMode = !isLightMode;
  document.body.classList.toggle('light', isLightMode);
  modeToggle.textContent = isLightMode ? 'Dark' : 'Light';
  saveState();
}

function loadState() {
  const storedTheme = localStorage.getItem('todoTheme');
  const storedMode = localStorage.getItem('todoMode');

  if (storedTheme) {
    document.body.className = storedTheme;
    themeButtons.forEach((button) => button.classList.toggle('active', document.body.classList.contains(`theme-${button.dataset.theme}`)));
  }

  if (storedMode === 'light') {
    isLightMode = true;
    document.body.classList.add('light');
    modeToggle.textContent = 'Dark';
  } else {
    isLightMode = false;
    modeToggle.textContent = 'Light';
  }
}

function initialize() {
  loadState();
  renderTasks();
  taskForm.addEventListener('submit', addTask);

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });

  themeButtons.forEach((button) => {
    button.addEventListener('click', () => applyTheme(button.dataset.theme));
  });

  modeToggle.addEventListener('click', toggleMode);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      clearTaskInput();
    }
  });

  taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      taskForm.requestSubmit();
    }
  });
}

initialize();
