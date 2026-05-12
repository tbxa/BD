// Frontend sem framework/CDN: toda renderização usa textContent/createElement para evitar injetar HTML externo.
const state = { db: null, propostas: [], lastModified: null, preview: null, filters: {} };
const statusList = ['Proposta enviada','Em negociação','Aguardando retorno','Revisão solicitada','Aceita','Recusada','Cancelada','Substituída','A confirmar'];
const confidenceList = ['Alto','Médio','Baixo'];
const terminalStatuses = ['Aceita','Recusada','Cancelada','Substituída'];
const $ = (id) => document.getElementById(id);
const fmtDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR') : '--';
const fmtDateTime = (value) => value ? new Date(value).toLocaleString('pt-BR') : '--';
const fmtMoney = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 4200);
}

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : await response.text();
  if (!response.ok) throw new Error(data.error || data || 'Erro na operação.');
  return data;
}

async function loadData() {
  state.db = await api('/api/propostas');
  state.propostas = state.db.propostas || [];
  state.lastModified = state.db.lastModified;
  $('serverStatus').textContent = 'Servidor local ativo';
  $('lastWrite').textContent = `Última gravação: ${fmtDateTime(state.db.ultimaGravacao)}`;
  $('fileStamp').textContent = `Versão do arquivo: ${Math.round(state.lastModified)}`;
  if (state.db.lock) toast(state.db.lock.stale ? 'Existe um lock antigo. Você pode desbloquear se ninguém estiver gravando.' : 'A base está temporariamente bloqueada por gravação.');
  populateFilters();
  renderAll();
}

function populateFilters() {
  fillSelect($('statusFilter'), statusList);
  fillSelect($('confidenceFilter'), confidenceList);
  const captadores = [...new Set(state.propostas.map((p) => p.captador).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'pt-BR'));
  fillSelect($('captadorFilter'), captadores);
}

function fillSelect(select, values) {
  const current = select.value;
  while (select.options.length > 1) select.remove(1);
  values.forEach((value) => select.add(new Option(value, value)));
  select.value = values.includes(current) ? current : '';
}

function renderAll() {
  renderSummary();
  renderAlerts();
  renderTable();
  renderPending();
  renderImportHistory();
}

function activeProposals() {
  return state.propostas.filter((p) => !terminalStatuses.includes(p.status));
}

function daysSince(date) {
  if (!date) return 0;
  return Math.floor((Date.now() - new Date(`${date}T00:00:00`).getTime()) / 86400000);
}

function renderSummary() {
  const totalValue = state.propostas.reduce((sum, p) => sum + Number(p.valorNumerico || 0), 0);
  const alerts = activeProposals().filter((p) => daysSince(p.ultimaAtualizacao) >= 30).length;
  const cards = [
    ['Total de Propostas', state.propostas.length],
    ['Valor Total', fmtMoney(totalValue)],
    ['Aceitas', countStatus('Aceita')],
    ['Em Negociação', countStatus('Em negociação')],
    ['Aguardando Retorno', countStatus('Aguardando retorno')],
    ['Pendentes de Validação', state.propostas.filter((p) => p.pendente).length],
    ['Alertas 30+ dias', alerts],
    ['Última Atualização', fmtDateTime(state.db?.ultimaGravacao)]
  ];
  const root = $('summaryCards');
  root.textContent = '';
  cards.forEach(([label, value]) => {
    const card = document.createElement('article'); card.className = 'card';
    const small = document.createElement('small'); small.textContent = label;
    const strong = document.createElement('strong'); strong.textContent = value;
    card.append(small, strong); root.append(card);
  });
}

const countStatus = (status) => state.propostas.filter((p) => p.status === status).length;

function renderAlerts() {
  const alerts = activeProposals().map((p) => ({ ...p, dias: daysSince(p.ultimaAtualizacao) })).filter((p) => p.dias >= 30).sort((a,b) => b.dias - a.dias);
  $('alertCount').textContent = alerts.length;
  const root = $('alertsList'); root.textContent = '';
  if (!alerts.length) { root.textContent = 'Nenhum alerta encontrado.'; root.classList.add('empty'); return; }
  root.classList.remove('empty');
  alerts.forEach((p) => root.append(itemCard(`${p.cliente} · ${p.status}`, `${p.dias} dias sem atualização · Última atualização em ${fmtDate(p.ultimaAtualizacao)}`, () => openDetails(p.id), 'Abrir detalhes')));
}

function filteredProposals() {
  const q = $('searchFilter').value.trim().toLowerCase();
  const start = $('startDateFilter').value;
  const end = $('endDateFilter').value;
  const [sortKey, sortDir] = $('sortFilter').value.split('-');
  return state.propostas.filter((p) => {
    const hay = [p.cliente,p.captador,p.status,p.objeto,p.valor,p.comentarios,p.auditoria].join(' ').toLowerCase();
    return (!q || hay.includes(q)) && (!$('statusFilter').value || p.status === $('statusFilter').value) && (!$('captadorFilter').value || p.captador === $('captadorFilter').value) && (!$('confidenceFilter').value || p.confianca === $('confidenceFilter').value) && (!start || p.dataEnvio >= start) && (!end || p.dataEnvio <= end);
  }).sort((a,b) => {
    const av = a[sortKey] || ''; const bv = b[sortKey] || '';
    return (sortDir === 'desc' ? -1 : 1) * (typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv), 'pt-BR'));
  });
}

function renderTable() {
  const rows = filteredProposals(); $('visibleCount').textContent = `${rows.length} registros`;
  const tbody = $('proposalTable'); tbody.textContent = '';
  rows.forEach((p) => {
    const tr = document.createElement('tr');
    [p.cliente, p.captador].forEach((text) => tr.append(td(text)));
    const status = document.createElement('td'); const badge = document.createElement('span'); badge.className = `status ${p.status.split(' ')[0]}`; badge.textContent = p.status; status.append(badge); tr.append(status);
    tr.append(td(p.objeto), td(p.valor || fmtMoney(p.valorNumerico)), td(fmtDate(p.dataEnvio)), td(p.comentarios || '--'));
    const actions = document.createElement('td');
    const details = button('Detalhes', () => openDetails(p.id)); const edit = button('Editar', () => openEdit(p.id)); edit.className = 'secondary';
    actions.append(details, ' ', edit); tr.append(actions); tbody.append(tr);
  });
}

function td(text) { const cell = document.createElement('td'); cell.textContent = text || '--'; return cell; }
function button(label, handler) { const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = label; btn.addEventListener('click', handler); return btn; }

function itemCard(title, body, onClick, actionLabel = 'Ver') {
  const card = document.createElement('div');
  const strong = document.createElement('strong'); strong.textContent = title;
  const p = document.createElement('p'); p.className = 'muted'; p.textContent = body;
  const btn = button(actionLabel, onClick); btn.className = 'secondary';
  card.append(strong, p, btn); return card;
}

function findProposal(id) { return state.propostas.find((p) => p.id === id); }

function openDetails(id) {
  const p = findProposal(id); if (!p) return;
  const root = $('detailsContent'); root.textContent = '';
  const grid = document.createElement('div'); grid.className = 'details-grid';
  Object.entries(p).filter(([key]) => key !== 'historicoAtualizacoes').forEach(([key, value]) => {
    const box = document.createElement('div'); box.className = 'detail';
    const label = document.createElement('small'); label.textContent = key;
    const span = document.createElement('span'); span.textContent = typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : String(value || '--');
    box.append(label, span); grid.append(box);
  });
  const historyTitle = document.createElement('h3'); historyTitle.textContent = 'Histórico de atualizações';
  const history = document.createElement('div'); history.className = 'stack';
  (p.historicoAtualizacoes || []).forEach((h) => history.append(itemCard(fmtDateTime(h.dataHora), `${h.origem || ''} · ${(h.alteracoes || []).join(', ')}`, () => {}, '')));
  root.append(grid, historyTitle, history); $('detailsModal').showModal();
}

function openEdit(id) {
  const p = findProposal(id); if (!p) return;
  const form = $('editForm'); form.textContent = ''; form.dataset.id = id;
  const fields = [
    ['cliente','Cliente'], ['captador','Captador'], ['status','Status','select',statusList], ['confianca','Confiança','select',confidenceList], ['objeto','Objeto da Proposta','textarea'], ['valor','Valor em BRL'], ['dataEnvio','Data de Envio','date'], ['comentarios','Comentários','textarea'], ['emailId','Email ID'], ['threadId','Thread ID'], ['fonte','Fonte'], ['auditoria','Auditoria','textarea'], ['pendente','Pendente','checkbox'], ['motivoPendencia','Motivo da pendência','textarea']
  ];
  fields.forEach(([key,label,type,options]) => form.append(inputField(key, label, type || 'text', p[key], options)));
  const actions = document.createElement('div'); actions.className = 'actions';
  actions.append(button('Salvar alterações', saveEdit), button('Cancelar', () => $('editModal').close())); form.append(actions);
  $('editModal').showModal();
}

function inputField(key, labelText, type, value, options = []) {
  const label = document.createElement('label'); if (['textarea'].includes(type)) label.className = 'full';
  label.textContent = labelText;
  let input;
  if (type === 'textarea') input = document.createElement('textarea');
  else if (type === 'select') { input = document.createElement('select'); options.forEach((opt) => input.add(new Option(opt, opt))); }
  else { input = document.createElement('input'); input.type = type; }
  input.name = key;
  if (type === 'checkbox') input.checked = Boolean(value); else input.value = value || '';
  label.append(input); return label;
}

async function saveEdit(event) {
  event.preventDefault?.();
  const form = $('editForm'); const original = findProposal(form.dataset.id); const data = { ...original };
  new FormData(form).forEach((value, key) => { data[key] = value; });
  data.pendente = form.elements.pendente.checked;
  data.valorNumerico = parseBRL(data.valor);
  if (!data.valor) data.valor = fmtMoney(data.valorNumerico);
  try {
    const result = await api(`/api/propostas/${encodeURIComponent(data.id)}`, { method: 'PUT', body: JSON.stringify({ proposta: data, expectedLastModified: state.lastModified, usuario: 'Usuário local' }) });
    state.db = { ...result.db, lastModified: result.lastModified }; state.propostas = state.db.propostas; state.lastModified = result.lastModified;
    $('editModal').close(); toast(`Alterações salvas. Backup criado: ${result.backup}`); populateFilters(); renderAll();
  } catch (err) { toast(err.message); }
}

function parseBRL(value) {
  const parsed = Number.parseFloat(String(value || '').replace(/R\$|\s/g, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function renderPending() {
  const pending = state.propostas.filter((p) => p.pendente);
  const root = $('pendingList'); root.textContent = '';
  if (!pending.length) { root.textContent = 'Nenhuma pendência.'; root.classList.add('empty'); return; }
  root.classList.remove('empty'); pending.forEach((p) => root.append(itemCard(p.cliente || 'Sem cliente', p.motivoPendencia || 'Revisão pendente', () => openEdit(p.id), 'Revisar')));
}

function renderImportHistory() {
  const root = $('importHistory'); root.textContent = '';
  const history = state.db?.importacoes || [];
  if (!history.length) { root.textContent = 'Nenhuma importação registrada.'; root.classList.add('empty'); return; }
  root.classList.remove('empty'); history.slice(0, 8).forEach((h) => {
    const stats = h.aplicado || h.estatisticas || {};
    root.append(itemCard(fmtDateTime(h.dataHora), `${h.fonte || 'Sem fonte'} · Novo: ${stats.novo || 0}, Atualizar: ${stats.atualizar || 0}, Revisar: ${stats.revisar || 0}, Ignorado: ${stats.ignorado || 0}`, () => {}, ''));
  });
}

async function validateImport() {
  try {
    const report = JSON.parse($('importText').value);
    state.preview = await api('/api/import/validate', { method: 'POST', body: JSON.stringify({ report }) });
    renderPreview(); $('applyImportBtn').disabled = false; toast('Relatório validado. Revise a prévia antes de aplicar.');
  } catch (err) { $('applyImportBtn').disabled = true; toast(`Erro na validação: ${err.message}`); }
}

function renderPreview() {
  const root = $('importPreview'); root.textContent = '';
  const stats = state.preview.estatisticas || {};
  $('importBadge').textContent = `Novos ${stats.novo || 0} · Atualizações ${stats.atualizar || 0} · Revisões ${stats.revisar || 0} · Erros ${stats.erro || 0}`;
  state.preview.items.forEach((item) => {
    const card = document.createElement('div'); const title = document.createElement('strong'); title.textContent = `${item.acao.toUpperCase()} · ${item.proposta.cliente || 'Sem cliente'}`;
    const body = document.createElement('p'); body.className = 'muted'; body.textContent = [item.regraDeduplicacao, ...item.pendencias, ...item.conflitos, ...item.erros].filter(Boolean).join(' · ') || item.proposta.objeto;
    card.append(title, body); root.append(card);
  });
}

async function applyImport() {
  try {
    const report = JSON.parse($('importText').value);
    const result = await api('/api/import/apply', { method: 'POST', body: JSON.stringify({ report, expectedLastModified: state.lastModified, usuario: 'Usuário local' }) });
    state.db = { ...result.db, lastModified: result.lastModified }; state.propostas = state.db.propostas; state.lastModified = result.lastModified;
    $('importText').value = ''; $('applyImportBtn').disabled = true; $('importBadge').textContent = 'Importação aplicada'; $('importPreview').textContent = 'Importação aplicada com sucesso.';
    toast(`Importação aplicada. Backup criado: ${result.backup}`); populateFilters(); renderAll();
  } catch (err) { toast(err.message); }
}

function exportFile(path) { window.location.href = path; }

['searchFilter','statusFilter','captadorFilter','confidenceFilter','startDateFilter','endDateFilter','sortFilter'].forEach((id) => $(id).addEventListener('input', renderAll));
$('reloadBtn').addEventListener('click', () => loadData().then(() => toast('Base recarregada.')).catch((e) => toast(e.message)));
$('unlockBtn').addEventListener('click', async () => { await api('/api/lock/unlock', { method: 'POST' }); toast('Lock removido. Use apenas se não houver outra gravação em andamento.'); loadData(); });
$('validateImportBtn').addEventListener('click', validateImport);
$('applyImportBtn').addEventListener('click', applyImport);
$('exportCsvBtn').addEventListener('click', () => exportFile('/api/export/csv'));
$('exportJsonBtn').addEventListener('click', () => exportFile('/api/export/json'));
$('printBtn').addEventListener('click', () => window.print());
document.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => btn.closest('dialog').close()));
loadData().catch((err) => { $('serverStatus').textContent = 'Erro de conexão'; toast(err.message); });
