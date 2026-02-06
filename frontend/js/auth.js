const API = (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:5000/api' : '/api';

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

// Login form
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMsg('');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return showMsg(data.message || 'Login failed', 'error');
      localStorage.setItem('token', data.token);
      showMsg('✓ Login successful! Redirecting...', 'success');
      setTimeout(() => window.location = 'dashboard.html', 1500);
    } catch (err) { showMsg('Network error', 'error'); }
  });
}

// Register form
const regForm = document.getElementById('register-form');
if (regForm) {
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMsg('');
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) return showMsg(data.message || 'Registration failed', 'error');
      
      // Show success message and offer to go to login
      regForm.style.display = 'none';
      document.querySelector('.auth-page h1').textContent = '✓ Registration Successful!';
      showMsg('Account created successfully! Please log in.', 'success');
      
      const loginBtn = document.createElement('button');
      loginBtn.textContent = 'Go to Login';
      loginBtn.className = 'primary-btn';
      loginBtn.onclick = () => window.location = 'index.html';
      document.getElementById('msg').parentElement.insertBefore(loginBtn, document.getElementById('msg').nextSibling);
      
    } catch (err) { showMsg('Network error', 'error'); }
  });
}
