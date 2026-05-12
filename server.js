import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, 'data');
const BACKUP_DIR = path.join(__dirname, 'backups');
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(DATA_DIR, 'propostas.json');
const LOCK_FILE = path.join(DATA_DIR, 'propostas.lock');
const LOCK_TTL_MS = 10 * 60 * 1000;

// Backend local sem banco externo: todas as rotas abaixo leem/gravam data/propostas.json.
// As funções de escrita sempre verificam versão, criam backup e usam lock simples.
const STATUS = ['Proposta enviada', 'Em negociação', 'Aguardando retorno', 'Revisão solicitada', 'Aceita', 'Recusada', 'Cancelada', 'Substituída', 'A confirmar'];
const CONFIANCAS = ['Alto', 'Médio', 'Baixo'];
const TERMINAIS = ['Aceita', 'Recusada', 'Cancelada', 'Substituída'];

async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  if (!existsSync(DATA_FILE)) {
    await writeJsonAtomic(DATA_FILE, initialDatabase());
  }
}

function initialDatabase() {
  const hoje = new Date().toISOString().slice(0, 10);
  return {
    version: 1,
    ultimaGravacao: new Date().toISOString(),
    propostas: [],
    importacoes: [],
    logs: [{ dataHora: new Date().toISOString(), acao: 'Base inicial criada', usuario: 'Sistema' }],
    configuracao: { statusDisponiveis: STATUS, confiancas: CONFIANCAS, aviso: 'Evite edições simultâneas na pasta sincronizada do OneDrive/SharePoint.' },
    demonstracao: hoje
  };
}

async function readDatabase() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return normalizeDatabase(parsed);
  } catch (error) {
    const corruptName = path.join(BACKUP_DIR, `propostas-corrompido-${timestamp()}.json`);
    if (existsSync(DATA_FILE)) await fs.copyFile(DATA_FILE, corruptName).catch(() => {});
    const clean = initialDatabase();
    clean.logs.push({ dataHora: new Date().toISOString(), acao: 'Arquivo corrompido isolado e base limpa recriada', detalhes: error.message });
    await writeJsonAtomic(DATA_FILE, clean);
    return clean;
  }
}

function normalizeDatabase(db) {
  const base = { ...initialDatabase(), ...db };
  base.propostas = Array.isArray(db.propostas) ? db.propostas.map(normalizeProposal) : [];
  base.importacoes = Array.isArray(db.importacoes) ? db.importacoes : [];
  base.logs = Array.isArray(db.logs) ? db.logs : [];
  return base;
}

function normalizeProposal(item = {}) {
  const valorNumerico = toNumber(item.valorNumerico ?? item.valor);
  return {
    id: String(item.id || cryptoId()),
    cliente: clean(item.cliente),
    captador: clean(item.captador),
    status: STATUS.includes(item.status) ? item.status : 'A confirmar',
    objeto: clean(item.objeto),
    valor: clean(item.valor) || formatBRL(valorNumerico),
    valorNumerico,
    dataEnvio: validDate(item.dataEnvio) ? item.dataEnvio : '',
    comentarios: clean(item.comentarios),
    emailId: clean(item.emailId),
    threadId: clean(item.threadId),
    ultimaAtualizacao: validDate(item.ultimaAtualizacao) ? item.ultimaAtualizacao : new Date().toISOString().slice(0, 10),
    fonte: clean(item.fonte),
    confianca: CONFIANCAS.includes(item.confianca) ? item.confianca : 'Médio',
    auditoria: clean(item.auditoria),
    historicoAtualizacoes: Array.isArray(item.historicoAtualizacoes) ? item.historicoAtualizacoes : [],
    pendente: Boolean(item.pendente),
    motivoPendencia: clean(item.motivoPendencia)
  };
}

function clean(value) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 5000);
}

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function toNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = String(value ?? '').replace(/R\$|\s/g, '').replace(/\./g, '').replace(',', '.');
  const parsed = Number.parseFloat(text);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function cryptoId() {
  return `prop-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, '').replace('T', '-');
}

async function fileStamp() {
  const stat = await fs.stat(DATA_FILE);
  return stat.mtimeMs;
}

async function writeJsonAtomic(file, data) {
  const temp = `${file}.tmp`;
  await fs.writeFile(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await fs.rename(temp, file);
}

async function backupDatabase() {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  if (existsSync(DATA_FILE)) {
    const backup = path.join(BACKUP_DIR, `propostas-backup-${timestamp()}.json`);
    await fs.copyFile(DATA_FILE, backup);
    return path.basename(backup);
  }
  return null;
}

async function lockInfo() {
  try {
    const raw = await fs.readFile(LOCK_FILE, 'utf8');
    const lock = JSON.parse(raw);
    const ageMs = Date.now() - Date.parse(lock.createdAt);
    return { ...lock, ageMs, stale: ageMs > LOCK_TTL_MS };
  } catch {
    return null;
  }
}

async function acquireLock(usuario = 'Usuário local') {
  const current = await lockInfo();
  if (current && !current.stale) {
    const err = new Error('A base está bloqueada por outra gravação. Aguarde alguns instantes ou desbloqueie se o lock for antigo.');
    err.status = 423;
    err.lock = current;
    throw err;
  }
  const lock = { createdAt: new Date().toISOString(), usuario: clean(usuario), pid: process.pid };
  await fs.writeFile(LOCK_FILE, JSON.stringify(lock, null, 2), { flag: 'w' });
  return lock;
}

async function releaseLock() {
  await fs.rm(LOCK_FILE, { force: true }).catch(() => {});
}

async function guardedWrite(mutator, { expectedLastModified, usuario }) {
  const currentStamp = await fileStamp();
  if (expectedLastModified && Math.abs(Number(expectedLastModified) - currentStamp) > 1) {
    const err = new Error('O arquivo foi alterado externamente desde o último carregamento. Recarregue antes de salvar para evitar perda de dados.');
    err.status = 409;
    err.currentLastModified = currentStamp;
    throw err;
  }
  await acquireLock(usuario);
  try {
    const backup = await backupDatabase();
    const db = await readDatabase();
    const next = await mutator(db);
    next.ultimaGravacao = new Date().toISOString();
    await writeJsonAtomic(DATA_FILE, next);
    return { db: next, backup, lastModified: await fileStamp() };
  } finally {
    await releaseLock();
  }
}

function similarity(a, b) {
  const tokensA = new Set(clean(a).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\W+/).filter(Boolean));
  const tokensB = new Set(clean(b).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\W+/).filter(Boolean));
  if (!tokensA.size || !tokensB.size) return 0;
  const intersection = [...tokensA].filter((t) => tokensB.has(t)).length;
  return intersection / Math.max(tokensA.size, tokensB.size);
}

function findDuplicate(incoming, propostas) {
  const p = normalizeProposal(incoming);
  if (p.emailId) {
    const found = propostas.find((item) => item.emailId && item.emailId === p.emailId);
    if (found) return { match: found, regra: 'emailId idêntico' };
  }
  if (p.threadId) {
    const found = propostas.find((item) => item.threadId && item.threadId === p.threadId);
    if (found) return { match: found, regra: 'threadId idêntico' };
  }
  const approx = propostas.find((item) => item.dataEnvio === p.dataEnvio && similarity(item.cliente, p.cliente) >= 0.6 && similarity(item.objeto, p.objeto) >= 0.45);
  if (approx) return { match: approx, regra: 'cliente + objeto + data aproximados' };
  const text = propostas.find((item) => similarity(`${item.cliente} ${item.objeto}`, `${p.cliente} ${p.objeto}`) >= 0.78);
  if (text) return { match: text, regra: 'similaridade textual' };
  return null;
}

function missingReasons(p) {
  const reasons = [];
  if (!p.cliente) reasons.push('cliente ausente');
  if (!p.captador) reasons.push('captador ausente');
  if (!p.objeto) reasons.push('objeto ausente');
  if (!p.dataEnvio) reasons.push('data de envio ausente');
  if (!p.valorNumerico) reasons.push('valor não informado ou inválido');
  if (p.confianca === 'Baixo') reasons.push('confiança baixa');
  return reasons;
}

// Valida e classifica importações antes de qualquer gravação, mantendo JSON como dados.
function classifyReport(report, propostas) {
  if (!report || !Array.isArray(report.propostas)) throw Object.assign(new Error('JSON inválido: campo propostas deve ser uma lista.'), { status: 400 });
  const seen = new Set();
  const items = report.propostas.map((raw, index) => {
    const proposta = normalizeProposal({ ...raw, fonte: raw.fonte || report.fonte });
    const chave = `${proposta.emailId || ''}|${proposta.threadId || ''}|${proposta.cliente}|${proposta.objeto}|${proposta.dataEnvio}`.toLowerCase();
    const erros = [];
    if (!proposta.cliente && !proposta.objeto) erros.push('cliente/objeto insuficientes');
    if (proposta.status && !STATUS.includes(proposta.status)) erros.push('status inválido');
    const duplicateInBatch = seen.has(chave);
    seen.add(chave);
    const dup = findDuplicate(proposta, propostas);
    const pendencias = missingReasons(proposta);
    const conflitos = dup?.match ? relevantConflicts(dup.match, proposta) : [];
    let acao = 'novo';
    if (erros.length) acao = 'erro';
    else if (duplicateInBatch) acao = 'duplicata';
    else if (pendencias.length || conflitos.length || raw.acaoSugerida === 'revisar') acao = 'revisar';
    else if (dup?.match) acao = hasMeaningfulChange(dup.match, proposta) ? 'atualizar' : 'sem alteração';
    return { index, acao, regraDeduplicacao: dup?.regra || '', idExistente: dup?.match?.id || '', proposta, pendencias, conflitos, erros };
  });
  const estatisticas = items.reduce((acc, item) => ({ ...acc, [item.acao]: (acc[item.acao] || 0) + 1 }), { novo: 0, atualizar: 0, 'sem alteração': 0, duplicata: 0, revisar: 0, erro: 0 });
  return { fonte: clean(report.fonte), periodoAnalisado: report.periodoAnalisado || {}, dataGeracaoRelatorio: clean(report.dataGeracaoRelatorio), items, estatisticas };
}

function relevantConflicts(existing, incoming) {
  const conflicts = [];
  if (existing.valorNumerico && incoming.valorNumerico && existing.valorNumerico !== incoming.valorNumerico) conflicts.push('valor divergente');
  if (existing.status && incoming.status && existing.status !== incoming.status) conflicts.push('status divergente');
  if (existing.cliente && incoming.cliente && similarity(existing.cliente, incoming.cliente) < 0.7) conflicts.push('cliente divergente');
  return conflicts;
}

function hasMeaningfulChange(existing, incoming) {
  return ['cliente', 'captador', 'status', 'objeto', 'valor', 'valorNumerico', 'dataEnvio', 'comentarios', 'confianca', 'auditoria'].some((key) => String(existing[key] ?? '') !== String(incoming[key] ?? ''));
}

function mergeProposal(existing, incoming, origem) {
  const before = { ...existing };
  const merged = { ...existing };
  for (const key of ['cliente', 'captador', 'status', 'objeto', 'valor', 'dataEnvio', 'comentarios', 'emailId', 'threadId', 'fonte', 'confianca', 'auditoria']) {
    if (incoming[key] && (!merged[key] || String(incoming[key]).length >= String(merged[key]).length || ['status', 'confianca'].includes(key))) merged[key] = incoming[key];
  }
  if (incoming.valorNumerico) merged.valorNumerico = incoming.valorNumerico;
  merged.ultimaAtualizacao = new Date().toISOString().slice(0, 10);
  const conflicts = relevantConflicts(before, incoming);
  if (conflicts.length || incoming.confianca === 'Baixo') {
    merged.pendente = true;
    merged.motivoPendencia = [...new Set([...(merged.motivoPendencia ? [merged.motivoPendencia] : []), ...conflicts, incoming.confianca === 'Baixo' ? 'confiança baixa' : ''].filter(Boolean))].join('; ');
  }
  merged.historicoAtualizacoes = [...(merged.historicoAtualizacoes || []), { dataHora: new Date().toISOString(), origem, alteracoes: changedFields(before, merged) }];
  return normalizeProposal(merged);
}

function changedFields(before, after) {
  return Object.keys(after).filter((key) => !['historicoAtualizacoes'].includes(key) && JSON.stringify(before[key]) !== JSON.stringify(after[key]));
}

function csvEscape(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function toCsv(db) {
  const headers = ['Cliente', 'Captador', 'Status', 'Objeto da Proposta', 'Valor', 'Valor Numérico', 'Data de Envio', 'Última Atualização', 'Confiança', 'Pendente', 'Motivo Pendência', 'Comentários'];
  const rows = db.propostas.map((p) => [p.cliente, p.captador, p.status, p.objeto, p.valor, String(p.valorNumerico).replace('.', ','), p.dataEnvio, p.ultimaAtualizacao, p.confianca, p.pendente ? 'Sim' : 'Não', p.motivoPendencia, p.comentarios]);
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvEscape).join(';')).join('\n')}`;
}

async function parseBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  if (raw.length > 5 * 1024 * 1024) throw Object.assign(new Error('Payload muito grande.'), { status: 413 });
  return JSON.parse(raw);
}

function send(res, status, data, headers = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  res.writeHead(status, { 'Content-Type': typeof data === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

async function api(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/propostas') {
    const db = await readDatabase();
    return send(res, 200, { ...db, lastModified: await fileStamp(), lock: await lockInfo() });
  }
  if (req.method === 'PUT' && url.pathname.startsWith('/api/propostas/')) {
    const id = decodeURIComponent(url.pathname.split('/').pop());
    const body = await parseBody(req);
    const result = await guardedWrite((db) => {
      const idx = db.propostas.findIndex((p) => p.id === id);
      if (idx < 0) throw Object.assign(new Error('Proposta não encontrada.'), { status: 404 });
      const normalized = normalizeProposal({ ...db.propostas[idx], ...body.proposta, id });
      const reasons = missingReasons(normalized);
      normalized.pendente = body.proposta?.pendente ?? reasons.length > 0;
      normalized.motivoPendencia = body.proposta?.motivoPendencia || reasons.join('; ');
      normalized.ultimaAtualizacao = new Date().toISOString().slice(0, 10);
      normalized.historicoAtualizacoes.push({ dataHora: new Date().toISOString(), origem: 'Edição manual', alteracoes: changedFields(db.propostas[idx], normalized), observacao: clean(body.observacao) });
      db.propostas[idx] = normalized;
      db.logs.push({ dataHora: new Date().toISOString(), acao: 'Proposta editada', propostaId: id, usuario: clean(body.usuario || 'Usuário local') });
      return db;
    }, body);
    return send(res, 200, result);
  }
  if (req.method === 'POST' && url.pathname === '/api/import/validate') {
    const body = await parseBody(req);
    const db = await readDatabase();
    return send(res, 200, classifyReport(body.report || body, db.propostas));
  }
  if (req.method === 'POST' && url.pathname === '/api/import/apply') {
    const body = await parseBody(req);
    const result = await guardedWrite((db) => {
      const preview = classifyReport(body.report || body, db.propostas);
      const applied = { novo: 0, atualizar: 0, revisar: 0, ignorado: 0 };
      for (const item of preview.items) {
        if (['erro', 'duplicata', 'sem alteração'].includes(item.acao)) { applied.ignorado += 1; continue; }
        if (item.acao === 'novo') {
          const p = normalizeProposal({ ...item.proposta, id: cryptoId() });
          const reasons = missingReasons(p);
          p.pendente = reasons.length > 0;
          p.motivoPendencia = reasons.join('; ');
          p.historicoAtualizacoes.push({ dataHora: new Date().toISOString(), origem: 'Importação', alteracoes: ['criação'] });
          db.propostas.push(p);
          applied.novo += 1;
        } else if (item.acao === 'atualizar' && item.idExistente) {
          const idx = db.propostas.findIndex((p) => p.id === item.idExistente);
          if (idx >= 0) db.propostas[idx] = mergeProposal(db.propostas[idx], item.proposta, 'Importação');
          applied.atualizar += 1;
        } else if (item.acao === 'revisar') {
          const p = normalizeProposal({ ...item.proposta, id: cryptoId(), pendente: true, motivoPendencia: [...item.pendencias, ...item.conflitos].join('; ') || 'revisão solicitada pela importação' });
          p.historicoAtualizacoes.push({ dataHora: new Date().toISOString(), origem: 'Importação para revisão', alteracoes: ['criação pendente'] });
          db.propostas.push(p);
          applied.revisar += 1;
        }
      }
      db.importacoes.unshift({ dataHora: new Date().toISOString(), fonte: preview.fonte, periodoAnalisado: preview.periodoAnalisado, estatisticas: preview.estatisticas, aplicado: applied });
      db.logs.push({ dataHora: new Date().toISOString(), acao: 'Relatório JSON importado', estatisticas: applied, usuario: clean(body.usuario || 'Usuário local') });
      return db;
    }, body);
    return send(res, 200, result);
  }
  if (req.method === 'GET' && url.pathname === '/api/export/json') {
    return send(res, 200, await readDatabase(), { 'Content-Disposition': 'attachment; filename="propostas-manucci.json"' });
  }
  if (req.method === 'GET' && url.pathname === '/api/export/csv') {
    return send(res, 200, toCsv(await readDatabase()), { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="propostas-manucci.csv"' });
  }
  if (req.method === 'POST' && url.pathname === '/api/lock/unlock') {
    await releaseLock();
    return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: 'Endpoint não encontrado.' });
}

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' }[ext] || 'application/octet-stream';
}

async function staticFile(req, res, url) {
  const unsafe = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const resolved = path.normalize(path.join(PUBLIC_DIR, unsafe));
  if (!resolved.startsWith(PUBLIC_DIR)) return send(res, 403, 'Acesso negado.');
  if (!existsSync(resolved)) return send(res, 404, 'Arquivo não encontrado.');
  res.writeHead(200, { 'Content-Type': contentType(resolved), 'Cache-Control': 'no-store' });
  createReadStream(resolved).pipe(res);
}

await ensureStorage();
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else await staticFile(req, res, url);
  } catch (error) {
    send(res, error.status || 500, { error: error.message || 'Erro interno.', lock: error.lock, currentLastModified: error.currentLastModified });
  }
}).listen(PORT, () => {
  console.log(`Sistema Manucci BD em http://localhost:${PORT}`);
});
