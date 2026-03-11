  let tasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
  let currentFilter = 'all';

  const taskList    = document.getElementById('task-list');
  const taskInput   = document.getElementById('task-input');
  const addBtn      = document.getElementById('add-btn');
  const prioritySel = document.getElementById('priority-select');
  const emptyState  = document.getElementById('empty-state');
  const bottomBar   = document.getElementById('bottom-bar');
  const progressFill= document.getElementById('progress-fill');
  const progressLabel=document.getElementById('progress-label');
  const clearDoneBtn= document.getElementById('clear-done');

  function save() {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
  }

  function getFiltered() {
    switch (currentFilter) {
      case 'active': return tasks.filter(t => !t.done);
      case 'done':   return tasks.filter(t => t.done);
      case 'high':   return tasks.filter(t => t.priority === 'high');
      default:       return tasks;
    }
  }

  function updateStats() {
    const total   = tasks.length;
    const done    = tasks.filter(t => t.done).length;
    const pending = total - done;
    document.getElementById('stat-total').textContent   = total;
    document.getElementById('stat-done').textContent    = done;
    document.getElementById('stat-pending').textContent = pending;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    progressFill.style.width = pct + '%';
    progressLabel.textContent = pct + '%';
    bottomBar.classList.toggle('visible', total > 0);
  }

  function render() {
    taskList.innerHTML = '';
    const filtered = getFiltered();
    emptyState.classList.toggle('show', filtered.length === 0);

    filtered.forEach(task => {
      const li = document.createElement('div');
      li.className = 'task-item' + (task.done ? ' done' : '');
      li.dataset.id = task.id;

      const priorityColors = { high: 'high', med: 'med', low: 'low' };

      li.innerHTML = `
        <label class="check-wrap">
          <input type="checkbox" ${task.done ? 'checked' : ''} data-action="toggle" data-id="${task.id}"/>
          <div class="check-box">
            <svg viewBox="0 0 12 10"><polyline points="1,5 4.5,9 11,1"/></svg>
          </div>
        </label>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <div class="task-meta">
          <div class="priority-dot ${priorityColors[task.priority]}"></div>
          <button class="del-btn" data-action="delete" data-id="${task.id}" title="Delete">✕</button>
        </div>
      `;
      taskList.appendChild(li);
    });

    updateStats();
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
      taskInput.focus();
      taskInput.style.borderColor = 'var(--danger)';
      setTimeout(() => taskInput.style.borderColor = '', 600);
      return;
    }
    const task = {
      id: Date.now().toString(),
      text,
      priority: prioritySel.value,
      done: false,
      created: new Date().toISOString()
    };
    tasks.unshift(task);
    save();
    render();
    taskInput.value = '';
    taskInput.focus();
    // pop animation on first item
    const first = taskList.querySelector('.task-item');
    if (first) {
      first.classList.add('popping');
      setTimeout(() => first.classList.remove('popping'), 300);
    }
  }

  // Event delegation
  taskList.addEventListener('change', e => {
    if (e.target.dataset.action === 'toggle') {
      const id = e.target.dataset.id;
      const task = tasks.find(t => t.id === id);
      if (task) { task.done = e.target.checked; save(); render(); }
    }
  });

  taskList.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete"]');
    if (btn) {
      const id = btn.dataset.id;
      const item = taskList.querySelector(`[data-id="${id}"]`);
      if (item) {
        item.style.transition = 'opacity 0.25s, transform 0.25s';
        item.style.opacity = '0';
        item.style.transform = 'translateX(20px)';
        setTimeout(() => {
          tasks = tasks.filter(t => t.id !== id);
          save();
          render();
        }, 250);
      }
    }
  });

  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearDoneBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    save();
    render();
  });

  // Init
  render();