const API = (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:5000/api' : '/api';
const token = localStorage.getItem('token');

const showMsg = (msg, type = 'error') => {
  const msgEl = document.getElementById('msg');
  if (!msg) {
    msgEl.textContent = '';
    msgEl.className = 'msg';
    msgEl.style.display = 'none';
    return;
  }
  msgEl.textContent = msg;
  msgEl.className = `msg msg-${type}`;
  msgEl.style.display = 'block';
  setTimeout(() => { msgEl.textContent = ''; msgEl.className = 'msg'; msgEl.style.display = 'none'; }, 4000);
};

if (!token) {
  showMsg('No token found. Redirecting to login...');
  setTimeout(() => window.location = 'index.html', 1000);
}

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

// Elements
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout');
const form = document.getElementById('task-form');
const tasksList = document.getElementById('tasks');
const clearBtn = document.getElementById('clear');
const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filter-status');
const applyFilters = document.getElementById('apply-filters');

// Load and display username from token
try {
  const payload = JSON.parse(atob(token.split('.')[1]));
  if (payload && payload.name) {
    userDisplay.textContent = `👤 ${payload.name}`;
  } else {
    userDisplay.textContent = '👤 User';
  }
} catch (e) {
  userDisplay.textContent = '👤 User';
}

// Logout handler
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });
}

async function fetchTasks() {
  showMsg('');
  const params = new URLSearchParams();
  if (filterStatus.value) params.append('status', filterStatus.value);
  if (searchInput.value) params.append('q', searchInput.value);
  try {
    const res = await fetch(`${API}/tasks?${params.toString()}`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) return showMsg(data.message || 'Failed to fetch tasks');
    renderTasks(data);
  } catch (err) { showMsg('Network error'); console.error(err); }
}

function renderTasks(tasks) {
  tasksList.innerHTML = '';
  if (!tasks.length) { 
    const emptyMsg = document.createElement('li');
    emptyMsg.style.cssText = 'padding: 30px; text-align: center; color: #999;';
    emptyMsg.textContent = '📭 No tasks yet. Create one to get started!';
    tasksList.appendChild(emptyMsg);
    return;
  }
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.className = 'task-item';
    const statusEmoji = t.status === 'Completed' ? '✅' : t.status === 'In Progress' ? '⏳' : '⏹️';
    li.innerHTML = `
      <div>
        <strong>${escapeHtml(t.title)}</strong>
        <div class="task-meta">${new Date(t.createdAt).toLocaleString()} • ${statusEmoji} ${t.status}</div>
        <div style="margin-top: 8px; color: #666; font-size: 14px;">${escapeHtml(t.description || '(no description)')}</div>
      </div>
      <div class="task-actions">
        <button data-id="${t._id}" class="edit">✏️ Edit</button>
        <button data-id="${t._id}" class="delete">🗑️ Delete</button>
      </div>`;
    tasksList.appendChild(li);
  });
}

function escapeHtml(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// Create or update
form.addEventListener('submit', async (e) => {
  e.preventDefault(); showMsg('');
  const id = document.getElementById('task-id').value;
  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const status = document.getElementById('status').value;
  const body = JSON.stringify({ title, description, status });
  try {
    const url = id ? `${API}/tasks/${id}` : `${API}/tasks`;
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body });
    const data = await res.json();
    if (!res.ok) return showMsg(data.message || 'Save failed', 'error');
    form.reset(); document.getElementById('task-id').value = '';
    showMsg(id ? '✓ Task updated!' : '✓ Task created!', 'success');
    fetchTasks();
  } catch (err) { showMsg('Network error', 'error'); }
});

// Clear form
clearBtn.addEventListener('click', () => { form.reset(); document.getElementById('task-id').value = ''; showMsg(''); });

// Delegate edit/delete clicks
tasksList.addEventListener('click', async (e) => {
  if (e.target.matches('.edit')) {
    const id = e.target.dataset.id; showMsg('');
    try {
      const res = await fetch(`${API}/tasks?`, { headers: headers() });
      const all = await res.json();
      const t = all.find(x => x._id === id);
      if (!t) return showMsg('Task not found', 'error');
      document.getElementById('task-id').value = t._id;
      document.getElementById('title').value = t.title;
      document.getElementById('description').value = t.description || '';
      document.getElementById('status').value = t.status;
      document.querySelector('.task-form').scrollIntoView({ behavior: 'smooth' });
    } catch (err) { showMsg('Network error', 'error'); }
  }
  if (e.target.matches('.delete')) {
    const id = e.target.dataset.id; if (!confirm('🗑️ Delete this task? This cannot be undone.')) return;
    try {
      const res = await fetch(`${API}/tasks/${id}`, { method: 'DELETE', headers: headers() });
      const data = await res.json();
      if (!res.ok) return showMsg(data.message || 'Delete failed', 'error');
      showMsg('✓ Task deleted!', 'success');
      fetchTasks();
    } catch (err) { showMsg('Network error', 'error'); }
  }
});

applyFilters.addEventListener('click', () => fetchTasks());

// initial load
fetchTasks();
