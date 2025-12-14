// usuarios.js - gestión de usuarios
document.addEventListener('DOMContentLoaded', ()=> {
  if (location.pathname.endsWith('usuarios.html')) {
    requireAuth();
    loadUsers();
  }
});

async function loadUsers() {
  try {
    const data = await fetchJSON(`${API_URL}/users`);
    const table = document.getElementById('tablaUsuarios');
    table.querySelectorAll('tr.item').forEach(r=>r.remove());

    data.forEach(u => {
      const tr = document.createElement('tr');
      tr.classList.add('item');
      tr.innerHTML = `
        <td>${u.nombre}</td>
        <td>${u.email}</td>
        <td>${u.telefono || ''}</td>
        <td>${u.rol || 'user'}</td>
        <td>
          <button onclick="startEditUser(${u.id}, '${escape(u.nombre)}', '${escape(u.email)}', '${escape(u.telefono||'')}')">Editar</button>
          <button onclick="deleteUser(${u.id})">Eliminar</button>
        </td>
      `;
      table.appendChild(tr);
    });

  } catch (err) {
    alert('Error cargando usuarios: ' + err.message);
  }
}

function escape(s){ return String(s).replace(/'/g,"&#39;").replace(/"/g,'&quot;'); }

let editingUserId = null;
function startEditUser(id, nombre, email, telefono) {
  document.getElementById('nombre').value = nombre.replace(/&#39;/g,"'");
  document.getElementById('u_email').value = email.replace(/&#39;/g,"'");
  document.getElementById('u_tel').value = telefono.replace(/&#39;/g,"'");
  editingUserId = id;
  const btn = document.querySelector('button[onclick="crearUsuario()"]');
  if (btn) {
    btn.textContent = 'Actualizar';
    btn.onclick = async function(){ await updateUser(); };
  }
}

async function crearUsuario() {
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('u_email').value.trim();
  const telefono = document.getElementById('u_tel').value.trim();
  const password = document.getElementById('u_pass').value.trim() || 'User1234';
  const rol = document.getElementById('u_rol').value;

  if (!nombre || !email) { alert('Nombre y email son obligatorios'); return; }

  try {
    await fetchJSON(`${API_URL}/users`, { method: 'POST', body: { nombre, email, telefono, password, rol }});
    document.getElementById('nombre').value = '';
    document.getElementById('u_email').value = '';
    document.getElementById('u_tel').value = '';
    document.getElementById('u_pass').value = '';
    loadUsers();
  } catch (err) {
    alert('Error creando usuario: ' + err.message);
  }
}

async function updateUser() {
  if (!editingUserId) return;
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('u_email').value.trim();
  const telefono = document.getElementById('u_tel').value.trim();
  try {
    await fetchJSON(`${API_URL}/users/${editingUserId}`, { method: 'PUT', body: { nombre, email, telefono, rol:'user' }});
    editingUserId = null;
    const btn = document.querySelector('button[onclick="crearUsuario()"]');
    if (btn) { btn.textContent = 'Guardar'; btn.onclick = crearUsuario; }
    document.getElementById('nombre').value = '';
    document.getElementById('u_email').value = '';
    document.getElementById('u_tel').value = '';
    loadUsers();
  } catch (err) {
    alert('Error actualizando usuario: ' + err.message);
  }
}

async function deleteUser(id) {
  if (!confirm('¿Eliminar usuario?')) return;
  try {
    await fetchJSON(`${API_URL}/users/${id}`, { method: 'DELETE' });
    loadUsers();
  } catch (err) {
    alert('Error eliminando usuario: ' + err.message);
  }
}
