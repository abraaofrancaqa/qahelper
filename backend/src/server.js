const express = require('express');
const fs = require('fs');
const { Pool, types } = require('pg');
types.setTypeParser(1082, (v) => v); // DATE como 'YYYY-MM-DD'

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
app.use(express.json());

const q = (sql, p) => pool.query(sql, p).then((r) => r.rows);
const w = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
  console.error(e);
  const map = { '23505': [409, 'Registro duplicado (nome/sigla já existe)'], '23503': [409, 'Registro em uso por outro cadastro'],
    '23502': [400, 'Preencha os campos obrigatórios'], '23514': [400, 'Valor inválido'] };
  const [s, m] = map[e.code] || [500, 'Erro interno'];
  res.status(s).json({ error: m });
});

const patch = async (t, cols, id, b) => {
  const ks = cols.filter((k) => k in b);
  if (!ks.length) return null;
  const sets = ks.map((k, i) => `${k}=$${i + 2}`).join(',');
  return (await q(`UPDATE ${t} SET ${sets} WHERE id=$1 RETURNING *`, [id, ...ks.map((k) => (b[k] === '' ? null : b[k]))]))[0];
};
const ins = async (t, cols, b) => {
  const ks = cols.filter((k) => b[k] !== undefined && b[k] !== '' && b[k] !== null);
  const sql = ks.length
    ? `INSERT INTO ${t}(${ks.join(',')}) VALUES(${ks.map((_, i) => '$' + (i + 1)).join(',')}) RETURNING *`
    : `INSERT INTO ${t} DEFAULT VALUES RETURNING *`;
  return (await q(sql, ks.map((k) => b[k])))[0];
};

/* ---------- Casos de teste ---------- */
const CASES = `SELECT c.*, m.name AS module, m.code AS module_code, s.name AS submodule, s.code AS submodule_code,
  (SELECT status FROM test_runs r WHERE r.case_id=c.id ORDER BY executed_at DESC LIMIT 1) AS last_status
  FROM test_cases c JOIN modules m ON m.id=c.module_id JOIN submodules s ON s.id=c.submodule_id`;
const CASE_COLS = ['title', 'description', 'gherkin', 'test_data', 'type'];

app.get('/api/cases', w(async (req, res) => {
  const { module_id, submodule_id } = req.query;
  res.json(await q(`${CASES} WHERE ($1::int IS NULL OR c.module_id=$1) AND ($2::int IS NULL OR c.submodule_id=$2) ORDER BY c.code`,
    [module_id || null, submodule_id || null]));
}));

app.get('/api/cases/export', w(async (req, res) => {
  const rows = await q(`${CASES} ORDER BY c.code`);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['ID', 'Módulo', 'Submódulo', 'Título', 'Descrição', 'Gherkin', 'Massa de Dados', 'Tipo'];
  const lines = rows.map((c) => [c.code, c.module, c.submodule, c.title, c.description, c.gherkin, c.test_data, c.type].map(esc).join(','));
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="casos-de-teste.csv"' });
  res.send('\uFEFF' + [head.map(esc).join(','), ...lines].join('\r\n'));
}));

app.post('/api/cases', w(async (req, res) => {
  const b = req.body;
  const [m] = await q('SELECT code FROM modules WHERE id=$1', [b.module_id || null]);
  const [s] = await q('SELECT code FROM submodules WHERE id=$1 AND module_id=$2', [b.submodule_id || null, b.module_id || null]);
  if (!m || !s || !b.title) return res.status(400).json({ error: 'Módulo, submódulo e título são obrigatórios' });
  const [{ n }] = await q('SELECT COALESCE(MAX(seq),0)+1 AS n FROM test_cases WHERE submodule_id=$1', [b.submodule_id]);
  const code = `CT-${m.code}-${s.code}-${String(n).padStart(3, '0')}`;
  const row = await ins('test_cases', ['code', 'module_id', 'submodule_id', 'seq', ...CASE_COLS],
    { ...b, code, seq: n, type: b.type || 'Manual' });
  res.status(201).json(row);
}));

app.put('/api/cases/:id', w(async (req, res) => {
  const row = await patch('test_cases', CASE_COLS, req.params.id, req.body);
  row ? res.json(row) : res.status(404).json({ error: 'Não encontrado' });
}));

app.delete('/api/cases/:id', w(async (req, res) => {
  await q('DELETE FROM test_cases WHERE id=$1', [req.params.id]);
  res.status(204).end();
}));

/* ---------- Execução e relatórios ---------- */
app.post('/api/executions', w(async (req, res) => {
  const { version_id, results = [] } = req.body;
  for (const r of results)
    await q('INSERT INTO test_runs(case_id,version_id,status,notes) VALUES($1,$2,$3,$4)',
      [r.case_id, version_id || null, r.status, r.notes || null]);
  res.status(201).json({ saved: results.length });
}));

app.get('/api/reports/execution', w(async (req, res) => {
  res.json(await q(`SELECT DISTINCT ON (r.case_id) c.code, c.title, m.name AS module, s.name AS submodule,
      r.status, r.notes, r.executed_at
    FROM test_runs r JOIN test_cases c ON c.id=r.case_id
    JOIN modules m ON m.id=c.module_id JOIN submodules s ON s.id=c.submodule_id
    WHERE r.version_id=$1 ORDER BY r.case_id, r.executed_at DESC`, [req.query.version_id || null]));
}));

app.get('/api/reports/bugs', w(async (req, res) => {
  res.json(await q(`SELECT b.*, v.name AS version FROM bugs b JOIN versions v ON v.id=b.version_id
    WHERE EXISTS (SELECT 1 FROM test_runs r WHERE r.version_id=b.version_id)
    ORDER BY v.id DESC, b.id DESC`));
}));

/* ---------- Dashboard e atividades concluídas ---------- */
app.get('/api/dashboard', w(async (req, res) => {
  const [activities, versions, runs] = await Promise.all([
    q(`SELECT * FROM activities WHERE status='Em execução' ORDER BY id DESC`),
    q(`SELECT v.name, MAX(s.executed_at) AS last_run, COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE s.status='OK')::int AS ok,
        COUNT(*) FILTER (WHERE s.status='NOK')::int AS nok,
        COUNT(*) FILTER (WHERE s.status='BLOQUEADO')::int AS blocked
      FROM (SELECT DISTINCT ON (version_id, case_id) version_id, status, executed_at
            FROM test_runs WHERE version_id IS NOT NULL
            ORDER BY version_id, case_id, executed_at DESC) s
      JOIN versions v ON v.id = s.version_id
      GROUP BY v.id ORDER BY last_run DESC LIMIT 5`),
    q(`SELECT r.executed_at, r.status, c.code, c.title, v.name AS version
      FROM test_runs r JOIN test_cases c ON c.id = r.case_id
      LEFT JOIN versions v ON v.id = r.version_id
      ORDER BY r.executed_at DESC LIMIT 10`),
  ]);
  res.json({ activities, versions, runs });
}));

app.get('/api/activities/finished', w(async (req, res) => {
  res.json(await q(`SELECT title, conclusion, finished_at FROM activities
    WHERE status='Finalizada' AND finished_at >= $1 ORDER BY finished_at`, [req.query.since]));
}));

/* ---------- CRUD genérico ---------- */
const T = {
  modules: ['name', 'code'],
  submodules: ['module_id', 'name', 'code'],
  versions: ['name'],
  activities: ['title', 'description', 'status', 'conclusion', 'finished_at'],
  bugs: ['title', 'version_id', 'steps', 'expected', 'obtained', 'notes', 'apk_link', 'data_used',
    'device_model', 'screen_size', 'nav_system', 'val_status', 'val_result', 'val_scenario'],
  daily_logs: ['log_date', 'content', 'member_notes'],
  members: ['name', 'role', 'summary', 'active'],
  notes: ['title', 'content'],
};
const ORD = { modules: 'code', submodules: 'code', members: 'name', daily_logs: 'log_date DESC, id DESC' };
const fix = (t, b) => {
  if (b.code) b.code = String(b.code).trim().toUpperCase();
  if (t === 'activities' && b.status) b.finished_at = b.status === 'Finalizada' ? new Date() : null;
  return b;
};
const known = (req, res, next) => (T[req.params.t] ? next() : res.status(404).json({ error: 'Rota inexistente' }));

app.get('/api/:t', known, w(async (req, res) => res.json(await q(`SELECT * FROM ${req.params.t} ORDER BY ${ORD[req.params.t] || 'id DESC'}`))));
app.post('/api/:t', known, w(async (req, res) => res.status(201).json(await ins(req.params.t, T[req.params.t], fix(req.params.t, req.body)))));
app.put('/api/:t/:id', known, w(async (req, res) => {
  const row = await patch(req.params.t, T[req.params.t], req.params.id, fix(req.params.t, req.body));
  row ? res.json(row) : res.status(404).json({ error: 'Não encontrado' });
}));
app.delete('/api/:t/:id', known, w(async (req, res) => {
  await q(`DELETE FROM ${req.params.t} WHERE id=$1`, [req.params.id]);
  res.status(204).end();
}));

const migrate = async () => {
  const sql = fs.readFileSync(__dirname + '/migrate.sql', 'utf8');
  for (let i = 0; ; i++) {
    try { await pool.query(sql); return; } catch (e) {
      if (i >= 10) throw e;
      console.log('Aguardando o banco...');
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
};
migrate().then(() => app.listen(3000, () => console.log('API na porta 3000')))
  .catch((e) => { console.error(e); process.exit(1); });
