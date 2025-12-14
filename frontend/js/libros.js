// libros.js - gestión de libros
document.addEventListener('DOMContentLoaded', ()=> {
  if (location.pathname.endsWith('libros.html')) {
    requireAuth();
    loadBooks();
  }
});

async function loadBooks() {
  try {
    const data = await fetchJSON(`${API_URL}/books`);
    const table = document.getElementById('tablaLibros');
    // limpiar filas antiguas (excepto header)
    table.querySelectorAll('tr.item').forEach(r=>r.remove());

    data.forEach(b => {
      const tr = document.createElement('tr');
      tr.classList.add('item');
      tr.innerHTML = `
        <td>${b.titulo}</td>
        <td>${b.autor || ''}</td>
        <td>${b.categoria || ''}</td>
        <td>${b.disponible && Number(b.disponible) !== 0 ? 'Sí' : 'No'}</td>
        <td>
          <button onclick="startEditBook(${b.id}, '${escapeHtml(b.titulo)}', '${escapeHtml(b.autor||'')}', '${escapeHtml(b.categoria||'')}')">Editar</button>
          <button onclick="deleteBook(${b.id})">Eliminar</button>
        </td>
      `;
      table.appendChild(tr);
    });
  } catch (err) {
    alert('Error cargando libros: ' + err.message);
  }
}

function escapeHtml(s) {
  return String(s).replace(/"/g, '&quot;').replace(/'/g,"&#39;");
}

async function crearLibro() {
  const titulo = document.getElementById('titulo').value.trim();
  const autor = document.getElementById('autor').value.trim();
  const categoria = document.getElementById('categoria').value.trim();
  if (!titulo) { alert('El título es obligatorio'); return; }

  try {
    await fetchJSON(`${API_URL}/books`, { method: 'POST', body: { titulo, autor, categoria }});
    document.getElementById('titulo').value = '';
    document.getElementById('autor').value = '';
    document.getElementById('categoria').value = '';
    // si botón estaba en modo actualizar, restablecer
    const btn = document.querySelector('button[onclick="crearLibro()"]') || document.querySelector('button');
    if (btn) btn.textContent = 'Guardar';
    loadBooks();
  } catch (err) {
    alert('Error creando libro: ' + err.message);
  }
}

let editingBookId = null;
function startEditBook(id, titulo, autor, categoria) {
  // desescape simple
  document.getElementById('titulo').value = titulo.replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  document.getElementById('autor').value = autor.replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  document.getElementById('categoria').value = categoria.replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  editingBookId = id;
  // cambiar comportamiento del botón Guardar a Actualizar
  const btn = document.querySelector('button[onclick="crearLibro()"]');
  if (btn) {
    btn.textContent = 'Actualizar';
    btn.onclick = async function(){
      await updateBook();
    };
  }
}

async function updateBook() {
  if (!editingBookId) return;
  const titulo = document.getElementById('titulo').value.trim();
  const autor = document.getElementById('autor').value.trim();
  const categoria = document.getElementById('categoria').value.trim();
  try {
    await fetchJSON(`${API_URL}/books/${editingBookId}`, { method: 'PUT', body: { titulo, autor, categoria, disponible:1 }});
    editingBookId = null;
    // restaurar botón
    const btn = document.querySelector('button[onclick="crearLibro()"]') || document.querySelector('button');
    if (btn) {
      btn.textContent = 'Guardar';
      btn.onclick = crearLibro;
    }
    document.getElementById('titulo').value = '';
    document.getElementById('autor').value = '';
    document.getElementById('categoria').value = '';
    loadBooks();
  } catch (err) {
    alert('Error actualizando libro: ' + err.message);
  }
}

async function deleteBook(id) {
  if (!confirm('¿Eliminar este libro?')) return;
  try {
    await fetchJSON(`${API_URL}/books/${id}`, { method: 'DELETE' });
    loadBooks();
  } catch (err) {
    alert('Error eliminando libro: ' + err.message);
  }
}
