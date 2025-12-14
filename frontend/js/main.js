// main.js - utilidades comunes y auth
const API_URL = 'http://localhost:3000/api';

function saveUser(user) {
  localStorage.setItem('lb_user', JSON.stringify(user));
}
function getUser() {
  try { return JSON.parse(localStorage.getItem('lb_user')); } catch (e) { return null; }
}
function logout() {
  localStorage.removeItem('lb_user');
  // si estamos en una página protegida, redirigir a login
  if (!location.pathname.endsWith('login.html')) location.href = 'login.html';
}

// bloquear páginas si no hay sesión (llamar al inicio de páginas protegidas)
function requireAuth() {
  const u = getUser();
  if (!u) {
    alert('Debes iniciar sesión');
    location.href = 'login.html';
    return null;
  }
  return u;
}

async function fetchJSON(url, options = {}) {
  const opts = Object.assign({ headers: { 'Content-Type': 'application/json' } }, options);
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
  const res = await fetch(url, opts);
  if (!res.ok) {
    // intentar extraer mensaje de error
    let errText = res.statusText;
    try { const j = await res.json(); if (j.error) errText = j.error; if (j.message) errText = j.message; } catch(e) {}
    throw new Error(errText || `HTTP ${res.status}`);
  }
  // algunos endpoints devuelven body vacío
  const txt = await res.text();
  try { return txt ? JSON.parse(txt) : {}; } catch(e) { return txt; }
}

/* LOGIN */
async function login() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('msg');
  msg.textContent = '';
  if (!email || !password) { msg.textContent = 'Ingresa email y contraseña'; return; }

  try {
    const res = await fetchJSON(`${API_URL}/auth/login`, { method: 'POST', body: { email, password }});
    // res puede ser { message, user } o { id, nombre... } según backend
    const user = res.user || res;
    saveUser(user);
    location.href = 'index.html';
  } catch (err) {
    msg.textContent = err.message || 'Error al iniciar sesión';
  }
}
