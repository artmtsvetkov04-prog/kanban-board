// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ И КОНСТАНТЫ =====
let tasks = JSON.parse(localStorage.getItem('kanban-tasks')) || [];
let editingTaskId = null;
let currentFilter = 'all';
let currentSort = 'created';
let searchQuery = '';

// Элементы DOM
const DOM = {
    // Модальное окно
    modal: document.getElementById('task-modal'),
    modalTitle: document.getElementById('modal-title'),
    taskForm: document.getElementById('task-form'),
    modalClose: document.querySelector('.modal-close'),
    modalCancel: document.querySelector('.modal-cancel'),
    
    // Поля формы
    taskTitle: document.getElementById('task-title'),
    taskDescription: document.getElementById('task-description'),
    taskPriority: document.getElementById('task-priority'),
    taskDeadline: document.getElementById('task-deadline'),
    taskTags: document.getElementById('task-tags'),
    taskColor: document.getElementById('task-color'),
    tagsPreview: document.getElementById('tags-preview'),
    
    // Основные элементы
    kanbanBoard: document.getElementById('kanban-board'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    newTaskBtn: document.getElementById('new-task-btn'),
    quickAddBtn: document.getElementById('quick-add-btn'),
    quickAddPanel: document.getElementById('quick-add-panel'),
    quickAddInput: document.getElementById('quick-add-input'),
    quickAddSubmit: document.getElementById('quick-add-submit'),
    
    // Фильтры и сортировка
    filterButtons: document.querySelectorAll('.filter-btn'),
    sortSelect: document.getElementById('sort-select'),
    tagsFilter: document.getElementById('tags-filter'),
    
    // Статистика
    statTotal: document.getElementById('stat-total'),
    statCompleted: document.getElementById('stat-completed'),
    statInProgress: document.getElementById('stat-inprogress'),
    statOverdue: document.getElementById('stat-overdue'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    
    // Счетчики колонок
    counters: {
        todo: document.getElementById('counter-todo'),
        inprogress: document.getElementById('counter-inprogress'),
        review: document.getElementById('counter-review'),
        done: document.getElementById('counter-done')
    },
    
    // Настройки
    themeToggle: document.getElementById('theme-toggle'),
    soundToggle: document.getElementById('sound-toggle'),
    exportBtn: document.getElementById('export-btn'),
    clearBtn: document.getElementById('clear-btn'),
    
    // Календарь
    calendarViewBtn: document.getElementById('calendar-view-btn'),
    calendarView: document.getElementById('calendar-view'),
    calendarClose: document.getElementById('calendar-close'),
    calendarGrid: document.getElementById('calendar-grid'),
    
    // Уведомления
    notification: document.getElementById('notification')
};

// ===== ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ =====
function initApp() {
    // Инициализация Flatpickr для выбора даты
    flatpickr('.date-picker', {
        dateFormat: 'd.m.Y',
        locale: 'ru',
        minDate: 'today',
        position: 'auto center'
    });
    
    // Загрузка задач из localStorage
    loadTasks();
    
    // Настройка обработчиков событий
    setupEventListeners();
    
    // Применение сохраненной темы
    applySavedTheme();
    
    // Инициализация фильтра тегов
    updateTagsFilter();
    
    // Обновление интерфейса
    updateUI();
    
    // Показать демо-задачи если нет своих
    if (tasks.length === 0) {
        createDemoTasks();
    }
}

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====
function setupEventListeners() {
    // Форма задачи
    DOM.taskForm.addEventListener('submit', handleTaskSubmit);
    DOM.modalClose.addEventListener('click', closeModal);
    DOM.modalCancel.addEventListener('click', closeModal);
    DOM.modal.addEventListener('click', (e) => {
        if (e.target === DOM.modal) closeModal();
    });
    
    // Создание новой задачи
    DOM.newTaskBtn.addEventListener('click', () => openModal());
    document.querySelectorAll('.btn-add-task').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const column = e.target.closest('.btn-add-task').dataset.column;
            openModal(column);
        });
    });
    
    // Быстрое добавление
    DOM.quickAddBtn.addEventListener('click', toggleQuickAddPanel);
    DOM.quickAddSubmit.addEventListener('click', handleQuickAdd);
    DOM.quickAddInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleQuickAdd();
    });
    
    // Поиск
    DOM.searchInput.addEventListener('input', handleSearch);
    DOM.searchClear.addEventListener('click', clearSearch);
    
    // Фильтры
    DOM.filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => handleFilterChange(e.target.dataset.filter));
    });
    
    // Сортировка
    DOM.sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        updateUI();
    });
    
    // Настройки
    DOM.themeToggle.addEventListener('change', toggleTheme);
    DOM.soundToggle.addEventListener('change', toggleSound);
    DOM.exportBtn.addEventListener('click', exportData);
    DOM.clearBtn.addEventListener('click', clearAllData);
    
    // Календарь
    DOM.calendarViewBtn.addEventListener('click', showCalendarView);
    DOM.calendarClose.addEventListener('click', hideCalendarView);
    
    // Drag & Drop
    setupDragAndDrop();
    
    // Обработка нажатия клавиш
    document.addEventListener('keydown', handleKeyPress);
    
    // Обновление предпросмотра тегов
    DOM.taskTags.addEventListener('input', updateTagsPreview);
    
    // Клики по цветовым пресетам
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', (e) => {
            DOM.taskColor.value = e.target.dataset.color;
        });
    });
}

// ===== УПРАВЛЕНИЕ ЗАДАЧАМИ =====
function loadTasks() {
    const saved = localStorage.getItem('kanban-tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

function saveTasks() {
    localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
    updateUI();
    updateStats();
}

function createDemoTasks() {
    const demoTasks = [
        {
            id: generateId(),
            title: 'Создать план проекта',
            description: 'Разработать детальный план и сроки для нового проекта',
            status: 'todo',
            priority: 'high',
            tags: ['работа', 'план'],
            color: '#4f46e5',
            createdAt: new Date().toISOString(),
            deadline: new Date(Date.now() + 86400000 * 2).toISOString()
        },
        {
            id: generateId(),
            title: 'Изучить новый фреймворк',
            description: 'Познакомиться с основами React и создать тестовый проект',
            status: 'inprogress',
            priority: 'medium',
            tags: ['учеба', 'разработка'],
            color: '#10b981',
            createdAt: new Date().toISOString(),
            deadline: new Date(Date.now() + 86400000 * 7).toISOString()
        },
        {
            id: generateId(),
            title: 'Оптимизировать производительность',
            description: 'Провести аудит и улучшить скорость загрузки сайта',
            status: 'review',
            priority: 'critical',
            tags: ['оптимизация', 'технический долг'],
            color: '#ef4444',
            createdAt: new Date().toISOString(),
            deadline: new Date(Date.now() + 86400000).toISOString()
        },
        {
            id: generateId(),
            title: 'Написать документацию',
            description: 'Создать подробную документацию по API',
            status: 'done',
            priority: 'low',
            tags: ['документация', 'работа'],
            color: '#8b5cf6',
            createdAt: new Date().toISOString(),
            deadline: new Date(Date.now() - 86400000).toISOString()
        }
    ];
    
    tasks = demoTasks;
    saveTasks();
    showNotification('Демо-задачи успешно созданы!', 'success');
}

function addTask(taskData) {
    const task = {
        id: generateId(),
        title: taskData.title.trim(),
        description: taskData.description?.trim() || '',
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        tags: parseTags(taskData.tags),
        color: taskData.color || '#4f46e5',
        createdAt: new Date().toISOString(),
        deadline: taskData.deadline ? new Date(taskData.deadline).toISOString() : null
    };
    
    tasks.push(task);
    saveTasks();
    showNotification('Задача успешно добавлена!', 'success');
    playSound('add');
}

function updateTask(id, taskData) {
    const taskIndex = tasks.findIndex(task => task.id === id);
    if (taskIndex !== -1) {
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            title: taskData.title.trim(),
            description: taskData.description?.trim() || '',
            status: taskData.status || tasks[taskIndex].status,
            priority: taskData.priority,
            tags: parseTags(taskData.tags),
            color: taskData.color,
            deadline: taskData.deadline ? new Date(taskData.deadline).toISOString() : null
        };
        
        saveTasks();
        showNotification('Задача успешно обновлена!', 'success');
    }
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    showNotification('Задача удалена', 'warning');
    playSound('delete');
}

function moveTask(taskId, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
        task.status = newStatus;
        
        // Если задача перемещена в "Выполнено", добавляем дату завершения
        if (newStatus === 'done' && !task.completedAt) {
            task.completedAt = new Date().toISOString();
        }
        
        saveTasks();
        playSound('move');
    }
}

// ===== ФИЛЬТРАЦИЯ И СОРТИРОВКА =====
function getFilteredTasks() {
    let filtered = [...tasks];
    
    // Применение поиска
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(task =>
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            task.tags.some(tag => tag.toLowerCase().includes(query))
        );
    }
    
    // Применение фильтров
    switch (currentFilter) {
        case 'today':
            const today = new Date().toDateString();
            filtered = filtered.filter(task => {
                if (!task.deadline) return false;
                const taskDate = new Date(task.deadline).toDateString();
                return taskDate === today;
            });
            break;
            
        case 'overdue':
            const now = new Date();
            filtered = filtered.filter(task => {
                if (!task.deadline || task.status === 'done') return false;
                return new Date(task.deadline) < now;
            });
            break;
            
        case 'high':
            filtered = filtered.filter(task => 
                task.priority === 'high' || task.priority === 'critical'
            );
            break;
            
        case 'all':
        default:
            // Все задачи
            break;
    }
    
    // Применение сортировки
    filtered.sort((a, b) => {
        switch (currentSort) {
            case 'deadline':
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                return new Date(a.deadline) - new Date(b.deadline);
                
            case 'priority':
                const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
                
            case 'title':
                return a.title.localeCompare(b.title);
                
            case 'created':
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });
    
    return filtered;
}

function handleFilterChange(filter) {
    currentFilter = filter;
    
    // Обновление активной кнопки фильтра
    DOM.filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    updateUI();
}

function handleSearch(e) {
    searchQuery = e.target.value.toLowerCase();
    DOM.searchClear.style.display = searchQuery ? 'block' : 'none';
    updateUI();
}

function clearSearch() {
    DOM.searchInput.value = '';
    searchQuery = '';
    DOM.searchClear.style.display = 'none';
    updateUI();
}

// ===== DRAG & DROP =====
function setupDragAndDrop() {
    const columns = document.querySelectorAll('.column-content');
    
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('dragenter', handleDragEnter);
        column.addEventListener('dragleave', handleDragLeave);
        column.addEventListener('drop', handleDrop);
    });
    
    // Обработчики для карточек будут добавляться динамически
}

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.taskId);
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    const newStatus = e.currentTarget.dataset.dropzone;
    
    moveTask(taskId, newStatus);
    
    // Удаляем класс dragging у элемента
    document.querySelector(`[data-task-id="${taskId}"]`)?.classList.remove('dragging');
}

// ===== ОБНОВЛЕНИЕ ИНТЕРФЕЙСА =====
function updateUI() {
    updateColumns();
    updateCounters();
    updateStats();
    updateTagsFilter();
}

function updateColumns() {
    const filteredTasks = getFilteredTasks();
    
    // Очищаем все колонки
    document.querySelectorAll('.column-content').forEach(column => {
        column.innerHTML = '';
    });
    
    // Добавляем задачи в соответствующие колонки
    filteredTasks.forEach(task => {
        const column = document.querySelector(`[data-dropzone="${task.status}"]`);
        if (column) {
            column.appendChild(createTaskCard(task));
        }
    });
    
    // Обновляем обработчики событий для новых карточек
    setupTaskEventListeners();
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card priority-${task.priority}`;
    card.dataset.taskId = task.id;
    card.draggable = true;
    card.style.borderLeftColor = task.color;
    
    // Форматирование даты
    const deadlineText = task.deadline 
        ? formatDate(new Date(task.deadline))
        : 'Нет дедлайна';
    
    const isOverdue = task.deadline && 
                     new Date(task.deadline) < new Date() && 
                     task.status !== 'done';
    
    card.innerHTML = `
        <div class="task-header">
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-actions">
                <button class="btn-icon btn-edit" title="Редактировать">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon btn-delete" title="Удалить">
                    <i class="fas fa-trash"></i>
                </button>
                <span class="btn-icon btn-drag" title="Перетащить">
                    <i class="fas fa-grip-vertical"></i>
                </span>
            </div>
        </div>
        
        ${task.description ? `
        <div class="task-description">${escapeHtml(task.description)}</div>
        ` : ''}
        
        ${task.tags.length > 0 ? `
        <div class="task-tags">
            ${task.tags.map(tag => `
                <span class="task-tag">${escapeHtml(tag)}</span>
            `).join('')}
        </div>
        ` : ''}
        
        <div class="task-footer">
            <div class="task-date ${isOverdue ? 'overdue' : ''}">
                <i class="far fa-clock"></i> ${deadlineText}
                ${isOverdue ? ' (Просрочено!)' : ''}
            </div>
            <span class="badge badge-${getPriorityClass(task.priority)}">
                ${getPriorityText(task.priority)}
            </span>
        </div>
    `;
    
    // Добавляем обработчик dragstart
    card.addEventListener('dragstart', handleDragStart);
    
    return card;
}

function setupTaskEventListeners() {
    // Кнопки редактирования
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = e.target.closest('.task-card').dataset.taskId;
            openModal(null, taskId);
        });
    });
    
    // Кнопки удаления
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = e.target.closest('.task-card').dataset.taskId;
            if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
                deleteTask(taskId);
            }
        });
    });
}

function updateCounters() {
    const counts = {
        todo: tasks.filter(t => t.status === 'todo').length,
        inprogress: tasks.filter(t => t.status === 'inprogress').length,
        review: tasks.filter(t => t.status === 'review').length,
        done: tasks.filter(t => t.status === 'done').length
    };
    
    Object.keys(counts).forEach(status => {
        if (DOM.counters[status]) {
            DOM.counters[status].textContent = counts[status];
        }
    });
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'done').length;
    const inProgress = tasks.filter(t => t.status === 'inprogress').length;
    const overdue = tasks.filter(t => {
        if (!t.deadline || t.status === 'done') return false;
        return new Date(t.deadline) < new Date();
    }).length;
    
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    DOM.statTotal.textContent = total;
    DOM.statCompleted.textContent = completed;
    DOM.statInProgress.textContent = inProgress;
    DOM.statOverdue.textContent = overdue;
    DOM.progressFill.style.width = `${completionRate}%`;
    DOM.progressText.textContent = `${completionRate}% выполнено`;
}

function updateTagsFilter() {
    // Собираем все уникальные теги
    const allTags = new Set();
    tasks.forEach(task => {
        task.tags.forEach(tag => allTags.add(tag));
    });
    
    DOM.tagsFilter.innerHTML = '';
    
    Array.from(allTags).sort().forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag-filter';
        tagElement.textContent = tag;
        tagElement.dataset.tag = tag;
        
        tagElement.addEventListener('click', () => {
            // Здесь можно добавить фильтрацию по тегу
            showNotification(`Показаны задачи с тегом "${tag}"`, 'info');
        });
        
        DOM.tagsFilter.appendChild(tagElement);
    });
}

// ===== МОДАЛЬНОЕ ОКНО =====
function openModal(status = null, taskId = null) {
    editingTaskId = taskId;
    
    if (taskId) {
        // Режим редактирования
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            DOM.modalTitle.textContent = 'Редактировать задачу';
            DOM.taskTitle.value = task.title;
            DOM.taskDescription.value = task.description;
            DOM.taskPriority.value = task.priority;
            DOM.taskDeadline.value = task.deadline ? formatDateForInput(new Date(task.deadline)) : '';
            DOM.taskTags.value = task.tags.join(', ');
            DOM.taskColor.value = task.color;
            DOM.taskForm.dataset.status = task.status;
        }
    } else {
        // Режим создания
        DOM.modalTitle.textContent = 'Новая задача';
        DOM.taskForm.reset();
        DOM.taskColor.value = '#4f46e5';
        DOM.taskPriority.value = 'medium';
        DOM.taskForm.dataset.status = status || 'todo';
        updateTagsPreview();
    }
    
    DOM.modal.classList.add('active');
    DOM.taskTitle.focus();
}

function closeModal() {
    DOM.modal.classList.remove('active');
    editingTaskId = null;
    DOM.taskForm.reset();
}

function handleTaskSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        title: DOM.taskTitle.value,
        description: DOM.taskDescription.value,
        priority: DOM.taskPriority.value,
        tags: DOM.taskTags.value,
        color: DOM.taskColor.value,
        deadline: DOM.taskDeadline.value,
        status: DOM.taskForm.dataset.status
    };
    
    if (editingTaskId) {
        updateTask(editingTaskId, taskData);
    } else {
        addTask(taskData);
    }
    
    closeModal();
}

function handleQuickAdd() {
    const title = DOM.quickAddInput.value.trim();
    if (!title) return;
    
    addTask({
        title: title,
        status: 'todo',
        priority: 'medium'
    });
    
    DOM.quickAddInput.value = '';
    toggleQuickAddPanel();
}

function toggleQuickAddPanel() {
    DOM.quickAddPanel.classList.toggle('active');
    if (DOM.quickAddPanel.classList.contains('active')) {
        DOM.quickAddInput.focus();
    }
}

// ===== КАЛЕНДАРЬ =====
function showCalendarView() {
    DOM.calendarView.classList.add('active');
    generateCalendar();
}

function hideCalendarView() {
    DOM.calendarView.classList.remove('active');
}

function generateCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    let calendarHTML = '';
    
    // Заголовки дней недели
    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    daysOfWeek.forEach(day => {
        calendarHTML += `<div class="calendar-day-header">${day}</div>`;
    });
    
    // Пустые ячейки для первого дня месяца
    for (let i = 0; i < firstDay.getDay(); i++) {
        calendarHTML += `<div class="calendar-day"></div>`;
    }
    
    // Дни месяца
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateString = date.toDateString();
        const dayTasks = tasks.filter(task => {
            if (!task.deadline) return false;
            return new Date(task.deadline).toDateString() === dateString;
        });
        
        calendarHTML += `
            <div class="calendar-day">
                <div class="calendar-day-header">${day}</div>
                <div class="calendar-tasks">
                    ${dayTasks.map(task => `
                        <div class="calendar-task" style="background-color: ${task.color};" 
                             onclick="openModal(null, '${task.id}')">
                            ${task.title}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    DOM.calendarGrid.innerHTML = calendarHTML;
}

// ===== НАСТРОЙКИ И УТИЛИТЫ =====
function toggleTheme() {
    const isDark = DOM.themeToggle.checked;
    document.body.dataset.theme = isDark ? 'dark' : 'light';
    localStorage.setItem('kanban-theme', isDark ? 'dark' : 'light');
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem('kanban-theme') || 'light';
    document.body.dataset.theme = savedTheme;
    DOM.themeToggle.checked = savedTheme === 'dark';
}

function toggleSound() {
    const soundEnabled = DOM.soundToggle.checked;
    localStorage.setItem('kanban-sound', soundEnabled ? 'true' : 'false');
}

function playSound(type) {
    if (DOM.soundToggle.checked) {
        // Здесь можно добавить реальные звуковые эффекты
        console.log(`Playing sound: ${type}`);
    }
}

function exportData() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kanban-tasks-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Данные успешно экспортированы!', 'success');
}

function clearAllData() {
    if (confirm('Вы уверены, что хотите удалить все задачи? Это действие нельзя отменить.')) {
        tasks = [];
        saveTasks();
        showNotification('Все задачи удалены', 'warning');
    }
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function parseTags(tagsString) {
    if (!tagsString) return [];
    return tagsString.split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
        .slice(0, 5); // Ограничиваем количество тегов
}

function updateTagsPreview() {
    const tags = parseTags(DOM.taskTags.value);
    DOM.tagsPreview.innerHTML = tags.map(tag => 
        `<span class="task-tag">${escapeHtml(tag)}</span>`
    ).join('');
}

function formatDate(date) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Сегодня';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Вчера';
    }
    
    return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short'
    });
}

function formatDateForInput(date) {
    return date.toLocaleDateString('ru-RU').replace(/\//g, '.');
}

function getPriorityText(priority) {
    const texts = {
        critical: 'Критический',
        high: 'Высокий',
        medium: 'Средний',
        low: 'Низкий'
    };
    return texts[priority] || priority;
}

function getPriorityClass(priority) {
    const classes = {
        critical: 'danger',
        high: 'warning',
        medium: 'info',
        low: 'success'
    };
    return classes[priority] || 'info';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type = 'info') {
    DOM.notification.textContent = message;
    DOM.notification.className = `notification ${type}`;
    DOM.notification.classList.add('show');
    
    setTimeout(() => {
        DOM.notification.classList.remove('show');
    }, 3000);
}

function handleKeyPress(e) {
    // Закрытие модального окна по Esc
    if (e.key === 'Escape') {
        if (DOM.modal.classList.contains('active')) {
            closeModal();
        }
        if (DOM.quickAddPanel.classList.contains('active')) {
            toggleQuickAddPanel();
        }
        if (DOM.calendarView.classList.contains('active')) {
            hideCalendarView();
        }
    }
    
    // Быстрое добавление по Ctrl+Enter
    if (e.ctrlKey && e.key === 'Enter') {
        if (!DOM.modal.classList.contains('active')) {
            toggleQuickAddPanel();
        }
    }
}

// ===== ЗАПУСК ПРИЛОЖЕНИЯ =====
document.addEventListener('DOMContentLoaded', initApp);