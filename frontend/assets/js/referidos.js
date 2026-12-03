// Referidos desde MySQL vía backend/api/referrals.php (GET, POST, PATCH)
// y receptores desde backend/api/members.php.
const API_REFERIDOS = '../backend/api/referrals.php';
const API_MIEMBROS  = '../backend/api/members.php';
const FASES = ['Referido', 'Contacto', 'Reunión 1-a-1', 'Oportunidad', 'Cotización', 'Ganado', 'Perdido'];

let referidosCache = [];
let miembrosCache  = [];
let guardandoReferido = false;
let cargandoReferidos = false;
let cargandoReceptores = false;
let filtroTipo = 'todos';
let ultimoDetalle = null;
const normalizarBusqueda = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');

function actualizarProgresoFormulario() {
  const valor = id => document.getElementById(id).value.trim();
  const completos = [valor('selectReceptor'), valor('prospectoNombre'), valor('prospectoEmpresa'),
    valor('prospectoTelefono') || valor('prospectoEmail'), valor('necesidadReferido')].filter(Boolean).length;
  document.getElementById('barraProgresoFormulario').style.width = `${completos * 20}%`;
  document.getElementById('textoProgresoFormulario').textContent = completos === 5
    ? 'Datos esenciales completos. Revisa y envía tu referido.' : `${completos} de 5 datos esenciales completos`;
}

function actualizarCuota() {
  const hoy = new Date();
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() - (hoy.getDay() + 6) % 7);
  const fecha = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const inicio = fecha(lunes);
  const fin = fecha(hoy);
  const cantidad = referidosCache.filter(r => r.generadorId === miIdMiembro() &&
    String(r.fechaRegistro).slice(0, 10) >= inicio && String(r.fechaRegistro).slice(0, 10) <= fin).length;
  const meta = window.NetxStore.getRules().cuotaReferidosSemanal || 2;
  document.getElementById('tituloCuota').textContent = `Meta semanal: ${meta} referidos`;
  document.getElementById('textoCuota').textContent = `Esta semana · ${cantidad} de ${meta} referidos enviados${cantidad >= meta ? ' · ¡Meta cumplida!' : ''}`;
  document.getElementById('barraCuota').style.width = `${Math.min(cantidad / meta, 1) * 100}%`;
  document.getElementById('progresoCuota').setAttribute('aria-valuemax', String(meta));
  document.getElementById('progresoCuota').setAttribute('aria-valuenow', String(Math.min(cantidad, meta)));
}

function actualizarNavegacionTablero() {
  const board = document.getElementById('tableroEmbudo');
  document.getElementById('faseAnterior').disabled = board.scrollLeft <= 2;
  document.getElementById('faseSiguiente').disabled = board.scrollLeft + board.clientWidth >= board.scrollWidth - 2;
}

function aplicarFiltrosReferidos() {
  renderizarTableroEmbudo();
  const tablero = document.getElementById('tableroEmbudo');
  const primera = Array.from(tablero.children).find(col => col.querySelector('.pipeline-card'));
  if (primera) tablero.scrollLeft += primera.getBoundingClientRect().left - tablero.getBoundingClientRect().left;
}

function abrirDetalleReferido(id) {
  const ref = referidosCache.find(r => r.id === id);
  if (!ref) return;
  ultimoDetalle = id;
  const texto = (campo, valor) => { document.getElementById(campo).textContent = valor || 'No registrado'; };
  texto('detalleFolio', `Referido #${ref.id}`);
  texto('detalleEmpresa', ref.prospectoEmpresa);
  texto('detalleProspecto', ref.prospectoNombre);
  texto('detalleEstado', ref.estado);
  texto('detalleNecesidad', ref.necesidad);
  texto('detalleGenerador', ref.generadorNombre);
  texto('detalleReceptor', ref.receptorNombre);
  texto('detalleGiro', ref.giroRequerido);
  const registro = new Date(String(ref.fechaRegistro).replace(' ', 'T'));
  texto('detalleFecha', Number.isNaN(registro.getTime()) ? ref.fechaRegistro : registro.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }));
  const contacto = (campo, valor, href) => {
    const el = document.getElementById(campo);
    el.replaceChildren();
    if (!valor || !href) { el.textContent = valor || 'No registrado'; return; }
    const enlace = document.createElement('a');
    enlace.textContent = valor;
    enlace.href = href;
    el.appendChild(enlace);
  };
  contacto('detalleEmail', ref.prospectoEmail, ref.prospectoEmail ? `mailto:${encodeURIComponent(ref.prospectoEmail)}` : null);
  contacto('detalleTelefono', ref.prospectoTelefono, /^[+\d\s().-]+$/.test(ref.prospectoTelefono || '') ? `tel:${ref.prospectoTelefono.replace(/[^+\d]/g, '')}` : null);
  texto('detalleMonto', ref.estado === 'Ganado' ? `$${pesos(ref.montoGanado)} MXN · Negocio ganado` : '');
  if (ref.estado !== 'Ganado') document.getElementById('detalleMonto').textContent = '';
  bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('detalleReferido')).show();
}

const CAMPOS_REFERIDO = {
  receptorId: 'selectReceptor', prospectoNombre: 'prospectoNombre',
  prospectoEmpresa: 'prospectoEmpresa', prospectoTelefono: 'prospectoTelefono',
  prospectoEmail: 'prospectoEmail', necesidad: 'necesidadReferido'
};

function limpiarErroresReferido() {
  Object.values(CAMPOS_REFERIDO).forEach(id => {
    const campo = document.getElementById(id);
    campo.setCustomValidity('');
    campo.classList.remove('is-invalid');
    campo.removeAttribute('aria-invalid');
  });
  document.getElementById('alertaDuplicado').classList.add('d-none');
}

function mostrarErrorReferido(mensaje, errores = {}) {
  const detalles = Object.values(errores).filter(v => typeof v === 'string');
  document.getElementById('mensajeDuplicado').textContent = [mensaje, ...detalles].join(' ');
  const alerta = document.getElementById('alertaDuplicado');
  alerta.classList.remove('d-none');
  Object.entries(errores).forEach(([nombre, texto]) => {
    const campo = document.getElementById(CAMPOS_REFERIDO[nombre]);
    if (!campo || typeof texto !== 'string') return;
    campo.setCustomValidity(texto);
    campo.classList.add('is-invalid');
    campo.setAttribute('aria-invalid', 'true');
  });
  alerta.focus();
}

// Los datos los capturan usuarios: escapar todo lo que va a innerHTML.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const primerNombre = (n) => String(n || '').split(' ')[0];
const pesos = (n) => Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 });

/** fetch JSON con la cookie de sesión. Lanza Error con el mensaje del servidor. */
async function api(url, opciones = {}) {
  let resp;
  try {
    resp = await fetch(url, {
      credentials: 'same-origin',
      ...opciones,
      headers: opciones.body ? { 'Content-Type': 'application/json' } : undefined
    });
  } catch {
    throw new Error('No se pudo contactar al servidor. Comprueba tu conexión e inténtalo de nuevo.');
  }
  if (resp.status === 401) {               // sesión vencida
    location.replace('login.html');
    throw new Error('Sesión expirada.');
  }
  const data = await resp.json().catch(() => null);
  if (!data || typeof data !== 'object') {
    throw new Error('El servidor no devolvió una respuesta válida. Inténtalo de nuevo.');
  }
  if (!resp.ok || !data.success) {
    const err = new Error(data.message || `Error ${resp.status}`);
    err.status = resp.status;
    err.errores = data.errores || {};
    throw err;
  }
  return data;
}

const miIdMiembro = () => window.NetxAuth?.user?.idMiembro ?? null;
const soyAdmin    = () => window.NetxAuth?.rol === 'administrador';

document.addEventListener('DOMContentLoaded', () => {
  cargarReceptoresSelect();
  cargarReferidos();

  document.getElementById('formReferido').addEventListener('submit', guardarReferidoHandler);
  document.getElementById('formReferido').addEventListener('input', limpiarErroresReferido);
  document.getElementById('formReferido').addEventListener('input', actualizarProgresoFormulario);
  document.getElementById('formReferido').addEventListener('change', actualizarProgresoFormulario);
  document.getElementById('selectReceptor').addEventListener('change', limpiarErroresReferido);
  document.getElementById('reintentarReferidos').addEventListener('click', cargarReferidos);
  document.getElementById('formNegocioGanado').addEventListener('submit', guardarGanadoHandler);

  // Si se cancela el modal de "Ganado", la tarjeta vuelve a su fase real.
  document.getElementById('modalNegocioGanado').addEventListener('hidden.bs.modal', renderizarTableroEmbudo);
  document.getElementById('modalEmitirReferido').addEventListener('show.bs.modal', () => {
    limpiarErroresReferido();
    cargarReceptoresSelect();
    actualizarProgresoFormulario();
  });
  document.getElementById('buscarReferidos').addEventListener('input', aplicarFiltrosReferidos);
  document.getElementById('filtroFase').addEventListener('change', aplicarFiltrosReferidos);
  document.querySelectorAll('[data-ref-filter]').forEach(boton => boton.addEventListener('click', () => {
    filtroTipo = boton.dataset.refFilter;
    document.querySelectorAll('[data-ref-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
    aplicarFiltrosReferidos();
  }));
  document.getElementById('limpiarFiltros').addEventListener('click', () => {
    document.getElementById('buscarReferidos').value = '';
    document.getElementById('filtroFase').value = '';
    document.querySelector('[data-ref-filter="todos"]').click();
  });
  const tablero = document.getElementById('tableroEmbudo');
  tablero.addEventListener('scroll', actualizarNavegacionTablero, { passive: true });
  window.addEventListener('resize', actualizarNavegacionTablero);
  ['faseAnterior', 'faseSiguiente'].forEach((id, i) => document.getElementById(id).addEventListener('click', () => {
    tablero.scrollBy({ left: (i ? 1 : -1) * 285, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }));
  document.getElementById('detalleReferido').addEventListener('hidden.bs.offcanvas', () => {
    document.querySelector(`[data-ref-detail="${ultimoDetalle}"]`)?.focus();
  });
});

async function cargarReceptoresSelect() {
  if (cargandoReceptores) return;
  cargandoReceptores = true;
  const select = document.getElementById('selectReceptor');
  const anterior = select.value;
  const boton = document.querySelector('#formReferido button[type="submit"]');
  select.disabled = true;
  boton.disabled = true;
  try {
    const { miembros } = await api(API_MIEMBROS);
    if (!Array.isArray(miembros)) throw new Error('La lista de socios no es válida.');
    miembrosCache = miembros.filter(m => m.id !== miIdMiembro());
    select.innerHTML = '<option value="">Selecciona al socio receptor...</option>' +
      miembrosCache.map(m =>
        `<option value="${m.id}">${esc(m.nombre)} — ${esc(m.giro)} (${esc(m.empresa)})</option>`).join('');
    select.value = miembrosCache.some(m => String(m.id) === anterior) ? anterior : '';
    select.disabled = miembrosCache.length === 0;
    boton.disabled = miembrosCache.length === 0 || guardandoReferido;
    if (!miembrosCache.length) {
      select.innerHTML = '<option value="">No hay otros socios activos disponibles</option>';
      mostrarErrorReferido('No hay otros socios activos para recibir el referido.');
    }
  } catch (err) {
    miembrosCache = [];
    select.innerHTML = '<option value="">No se pudieron cargar los socios</option>';
    mostrarErrorReferido('No se pudieron cargar los socios. Cierra y abre el formulario para reintentar. ' + err.message);
  } finally {
    cargandoReceptores = false;
    actualizarProgresoFormulario();
  }
}

async function cargarReferidos() {
  if (cargandoReferidos) return;
  cargandoReferidos = true;
  const estado = document.getElementById('estadoCargaReferidos');
  const mensaje = document.getElementById('mensajeCargaReferidos');
  const reintentar = document.getElementById('reintentarReferidos');
  estado.className = 'alert alert-info py-2';
  mensaje.textContent = 'Cargando referidos...';
  reintentar.classList.add('d-none');
  document.getElementById('tableroEmbudo').setAttribute('aria-busy', 'true');
  try {
    const { referidos } = await api(API_REFERIDOS);
    if (!Array.isArray(referidos)) throw new Error('La lista de referidos no es válida.');
    referidosCache = referidos;
    renderizarTableroEmbudo();
    estado.classList.add('d-none');
  } catch (err) {
    estado.className = 'alert alert-danger py-2';
    mensaje.textContent = 'No se pudieron cargar los referidos: ' + err.message;
    document.getElementById('textoCuota').textContent = 'Avance no disponible. Reintenta cargar los referidos.';
    reintentar.classList.remove('d-none');
  } finally {
    cargandoReferidos = false;
    document.getElementById('tableroEmbudo').setAttribute('aria-busy', 'false');
  }
}

function renderizarTableroEmbudo() {
  const columnas = {
    'Referido': document.getElementById('lista-Referido'),
    'Contacto': document.getElementById('lista-Contacto'),
    'Reunión 1-a-1': document.getElementById('lista-Reunión-1-a-1'),
    'Oportunidad': document.getElementById('lista-Oportunidad'),
    'Cotización': document.getElementById('lista-Cotización'),
    'Ganado': document.getElementById('lista-Ganado')
  };
  const conteos = { 'Referido': 0, 'Contacto': 0, 'Reunión 1-a-1': 0, 'Oportunidad': 0, 'Cotización': 0, 'Ganado': 0 };
  Object.values(columnas).forEach(col => col.innerHTML = '');

  const busqueda = normalizarBusqueda(document.getElementById('buscarReferidos').value.trim());
  const fase = document.getElementById('filtroFase').value;
  const filtrando = Boolean(busqueda || fase || filtroTipo !== 'todos');
  const visibles = referidosCache.filter(ref => {
    if (fase && ref.estado !== fase) return false;
    if (filtroTipo === 'recibidos' && ref.receptorId !== miIdMiembro()) return false;
    if (filtroTipo === 'enviados' && ref.generadorId !== miIdMiembro()) return false;
    if (filtroTipo === 'urgentes' && (!ref.esUrgente || ['Ganado', 'Perdido'].includes(ref.estado))) return false;
    return !busqueda || normalizarBusqueda([ref.prospectoNombre, ref.prospectoEmpresa, ref.receptorNombre, ref.generadorNombre].join(' ')).includes(busqueda);
  });
  document.getElementById('resultadoFiltros').textContent = filtrando
    ? `${visibles.length} de ${referidosCache.length} referidos coinciden con tus filtros`
    : `${referidosCache.length} ${referidosCache.length === 1 ? 'oportunidad en tu red' : 'oportunidades en tu red'} · Abre una tarjeta para ver el detalle`;
  document.getElementById('limpiarFiltros').classList.toggle('d-none', !filtrando);
  actualizarCuota();

  visibles.forEach(ref => {
    const est = ref.estado;
    const colKey = est === 'Perdido' ? 'Ganado' : est;   // la columna 6 agrupa los cierres
    if (!columnas[colKey]) return;
    conteos[colKey]++;

    const cerrado  = est === 'Ganado' || est === 'Perdido';
    const editable = !cerrado && (soyAdmin() || ref.receptorId === miIdMiembro());
    const opciones = FASES.map((f, i) =>
      `<option value="${esc(f)}" ${est === f ? 'selected' : ''}>${i < 6 ? i + 1 : 6}. ${esc(f)}</option>`).join('');

    const card = document.createElement('div');
    card.className = 'pipeline-card';
    const iniciales = String(ref.prospectoEmpresa || ref.prospectoNombre).trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-start mb-1">
        <span class="badge bg-light text-muted border small">#${ref.id}</span>
        ${ref.esUrgente && !cerrado ? '<span class="badge bg-danger-subtle text-danger"><i class="bi bi-fire"></i> Urgente</span>' : ''}
        ${est === 'Ganado' ? `<span class="badge bg-success">$${pesos(ref.montoGanado)} MXN</span>` : ''}
        ${est === 'Perdido' ? '<span class="badge bg-secondary">Perdido</span>' : ''}
      </div>
      <button type="button" class="ref-company mb-2" data-ref-detail="${ref.id}" aria-label="Ver detalle de ${esc(ref.prospectoEmpresa || ref.prospectoNombre)}"><span class="ref-company-mark" aria-hidden="true">${esc(iniciales)}</span><span>${esc(ref.prospectoEmpresa || ref.prospectoNombre)}</span></button>
      <div class="small text-muted mb-2"><i class="bi bi-person me-1"></i>${esc(ref.prospectoNombre)}${ref.prospectoTelefono ? ` (${esc(ref.prospectoTelefono)})` : ''}</div>

      <div class="ref-need p-2 bg-light rounded small mb-2 text-secondary" style="font-size: 0.8rem;">
        ${esc(ref.necesidad)}
      </div>

      <div class="ref-card-footer small text-muted border-top pt-2 mt-2">
        <div class="ref-people">
          <span class="d-block" style="font-size: 0.72rem;">De: <strong>${esc(primerNombre(ref.generadorNombre))}</strong></span>
          <span class="d-block" style="font-size: 0.72rem;">Para: <strong>${esc(primerNombre(ref.receptorNombre))}</strong></span>
        </div>
        <div>
          <select class="form-select form-select-sm ref-stage" aria-label="Fase del referido ${esc(ref.prospectoEmpresa)}"
                  ${editable ? '' : 'disabled'}
                  title="${editable ? 'Cambiar fase' : cerrado ? 'Referido cerrado' : 'Solo el receptor o un administrador puede moverlo'}"
                  onchange="cambiarFaseSelect(${ref.id}, this.value)">
            ${opciones}
          </select>
        </div>
        <button type="button" class="ref-detail-link" data-ref-detail="${ref.id}">Ver contacto y necesidad <i class="bi bi-arrow-up-right" aria-hidden="true"></i></button>
      </div>
    `;
    card.querySelectorAll('[data-ref-detail]').forEach(b => b.addEventListener('click', () => abrirDetalleReferido(ref.id)));
    columnas[colKey].appendChild(card);
  });

  document.getElementById('badge-count-Referido').textContent = conteos['Referido'];
  document.getElementById('badge-count-Contacto').textContent = conteos['Contacto'];
  document.getElementById('badge-count-Reunion').textContent = conteos['Reunión 1-a-1'];
  document.getElementById('badge-count-Oportunidad').textContent = conteos['Oportunidad'];
  document.getElementById('badge-count-Cotización').textContent = conteos['Cotización'];
  document.getElementById('badge-count-Ganado').textContent = conteos['Ganado'];
  Object.values(columnas).forEach(col => {
    if (!col.children.length) {
      const vacio = document.createElement('p');
      vacio.className = 'ref-empty small text-muted p-2 mb-0';
      const icon = document.createElement('i');
      icon.className = 'bi bi-inbox';
      icon.setAttribute('aria-hidden', 'true');
      vacio.append(icon, document.createTextNode(filtrando ? 'Sin coincidencias en esta fase.' : 'Aquí aparecerán tus oportunidades.'));
      col.appendChild(vacio);
    }
  });
  requestAnimationFrame(actualizarNavegacionTablero);
}

/** Reemplaza el referido en la caché con la versión que devolvió el servidor. */
function actualizarCache(ref) {
  const i = referidosCache.findIndex(r => r.id === ref.id);
  if (i >= 0) referidosCache[i] = ref; else referidosCache.unshift(ref);
  renderizarTableroEmbudo();
}

async function cambiarFaseSelect(referidoId, nuevaFase) {
  if (nuevaFase === 'Ganado') {
    document.getElementById('ganadoReferidoId').value = referidoId;
    document.getElementById('montoGanadoInput').value = '';
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalNegocioGanado')).show();
    return;
  }
  if (nuevaFase === 'Perdido') {
    const ref = referidosCache.find(r => r.id === referidoId);
    // Perdido es definitivo: pedir confirmación.
    if (!window.confirm(`¿Marcar "${ref?.prospectoEmpresa}" como Perdido? Ya no podrá moverse.`)) {
      renderizarTableroEmbudo();
      return;
    }
  }
  try {
    const { referido } = await api(API_REFERIDOS, {
      method: 'PATCH',
      body: JSON.stringify({ id: referidoId, estado: nuevaFase })
    });
    actualizarCache(referido);
    window.NetxAlert(`Referido movido a la fase [${esc(nuevaFase)}].`);
  } catch (err) {
    renderizarTableroEmbudo();              // regresa el select a la fase real
    window.NetxAlert(esc(err.message), 'danger');
  }
}

async function guardarGanadoHandler(e) {
  e.preventDefault();
  const refId = Number(document.getElementById('ganadoReferidoId').value);
  const monto = Number(document.getElementById('montoGanadoInput').value);
  const boton = e.submitter;
  if (boton) boton.disabled = true;

  try {
    const { referido } = await api(API_REFERIDOS, {
      method: 'PATCH',
      body: JSON.stringify({ id: refId, estado: 'Ganado', montoGanado: monto })
    });
    referidosCache = referidosCache.map(r => r.id === referido.id ? referido : r);
    bootstrap.Modal.getInstance(document.getElementById('modalNegocioGanado'))?.hide();  // re-renderiza al cerrarse
    window.NetxAlert(`¡Negocio Ganado por $${pesos(monto)} MXN registrado exitosamente!`);
  } catch (err) {
    window.NetxAlert(esc(err.message), 'danger');
  } finally {
    if (boton) boton.disabled = false;
  }
}

async function guardarReferidoHandler(e) {
  e.preventDefault();
  if (guardandoReferido || cargandoReceptores) return;
  const form = document.getElementById('formReferido');
  const boton = form.querySelector('button[type="submit"]');
  limpiarErroresReferido();

  const receptorId = Number(document.getElementById('selectReceptor').value);
  const receptor   = miembrosCache.find(m => m.id === receptorId);

  const refData = {
    receptorId,
    prospectoNombre:   document.getElementById('prospectoNombre').value.trim(),
    prospectoEmpresa:  document.getElementById('prospectoEmpresa').value.trim(),
    prospectoTelefono: document.getElementById('prospectoTelefono').value.trim(),
    prospectoEmail:    document.getElementById('prospectoEmail').value.trim(),
    giroRequerido:     receptor ? receptor.giro : null,
    necesidad:         document.getElementById('necesidadReferido').value.trim(),
    esUrgente:         document.getElementById('checkEsUrgente').checked
  };

  const errores = {};
  if (!receptor) errores.receptorId = 'Selecciona un socio receptor activo.';
  if (!refData.prospectoNombre) errores.prospectoNombre = 'El nombre del prospecto es obligatorio.';
  if (!refData.prospectoEmpresa) errores.prospectoEmpresa = 'La empresa del prospecto es obligatoria.';
  if (!refData.necesidad) errores.necesidad = 'Describe la necesidad comercial.';
  if (!refData.prospectoTelefono && !refData.prospectoEmail) {
    errores.prospectoTelefono = 'Captura un teléfono o un correo electrónico.';
    errores.prospectoEmail = 'Captura un teléfono o un correo electrónico.';
  }
  if (Object.keys(errores).length) {
    mostrarErrorReferido('Revisa los datos del referido.', errores);
    return;
  }
  if (!form.reportValidity()) return;
  guardandoReferido = true;
  boton.disabled = true;
  form.setAttribute('aria-busy', 'true');
  try {
    const { referido } = await api(API_REFERIDOS, { method: 'POST', body: JSON.stringify(refData) });
    actualizarCache(referido);
    document.getElementById('formReferido').reset();
    actualizarProgresoFormulario();
    bootstrap.Modal.getInstance(document.getElementById('modalEmitirReferido'))?.hide();
    window.NetxAlert('Referido emitido correctamente al socio. Candado antiduplicados verificado.');
  } catch (err) {
    // 409 = duplicado activo (HU-19); 422 = datos inválidos. Ambos se muestran en el modal.
    mostrarErrorReferido(err.message, err.errores);
  } finally {
    guardandoReferido = false;
    form.setAttribute('aria-busy', 'false');
    boton.disabled = cargandoReceptores || miembrosCache.length === 0;
  }
}
