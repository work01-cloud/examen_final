// reservas.js - crear y listar reservas
document.addEventListener('DOMContentLoaded', ()=> {
  if (location.pathname.endsWith('reservas.html')) {
    requireAuth();
    loadReservations();
  }
});

async function loadReservations() {
  try {
    const data = await fetchJSON(`${API_URL}/reservations`);
    const table = document.getElementById('tablaReservas');
    table.querySelectorAll('tr.item').forEach(r=>r.remove());

    data.forEach(r => {
      const tr = document.createElement('tr');
      tr.classList.add('item');
      const fecha = r.fecha_reserva ? new Date(r.fecha_reserva).toLocaleString() : '';
      tr.innerHTML = `
        <td>${r.usuario}</td>
        <td>${r.libro}</td>
        <td>${fecha}</td>
        <td>${r.estado || ''}</td>
      `;
      table.appendChild(tr);
    });

  } catch (err) {
    alert('Error cargando reservas: ' + err.message);
  }
}

async function crearReserva() {
  const id_usuario = document.getElementById('r_usuario').value.trim();
  const id_libro = document.getElementById('r_libro').value.trim();
  if (!id_usuario || !id_libro) { alert('ID usuario y ID libro son obligatorios'); return; }

  try {
    await fetchJSON(`${API_URL}/reservations`, { method: 'POST', body: { id_usuario: Number(id_usuario), id_libro: Number(id_libro) }});
    document.getElementById('r_usuario').value = '';
    document.getElementById('r_libro').value = '';
    loadReservations();
    // actualizar libros si estás en la página de libros
    if (typeof loadBooks === 'function') loadBooks();
  } catch (err) {
    alert('Error creando reserva: ' + err.message);
  }
}
