// DB: 테이블 5개 (목표 8개 이하). 온체인 데이터(회원 등록·출석·대회·밋업)는 저장하지 않고 캐시만 한다.
// 두 가지 방식 중 하나를 자동으로 고른다.
//  - Vercel(서버리스): 디스크가 유지되지 않으므로 Turso(무료, SQLite 호환)에 HTTP 로 저장
//      환경변수 TURSO_DATABASE_URL, TURSO_AUTH_TOKEN 이 있으면 이 방식
//  - 내 컴퓨터·테스트: Node 22 내장 SQLite 파일(또는 ':memory:')
// 어느 쪽이든 get / all / run 은 Promise 를 돌려준다.

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    pass_hash TEXT NOT NULL,
    nickname TEXT NOT NULL,
    telegram TEXT,
    wallet TEXT UNIQUE,
    wallet_nonce TEXT,
    recovery_hash TEXT,
    role TEXT NOT NULL DEFAULT 'member',
    status TEXT NOT NULL DEFAULT 'active',
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS contest_scores (
    contest_id INTEGER NOT NULL,
    address TEXT NOT NULL,
    score REAL NOT NULL,
    detail TEXT NOT NULL,
    flags TEXT NOT NULL DEFAULT '',
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (contest_id, address)
  )`,
  `CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, actor TEXT, message TEXT NOT NULL, created_at INTEGER NOT NULL)`,
]

// ---------- 내 컴퓨터용: node:sqlite ----------
function localDriver(file) {
  const { DatabaseSync } = require('node:sqlite')
  if (file !== ':memory:') require('fs').mkdirSync(require('path').dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL;')
  return {
    kind: 'sqlite-file',
    async exec(sql, args = []) {
      const st = db.prepare(sql)
      if (/^\s*(select|pragma)/i.test(sql)) return { rows: st.all(...args) }
      const r = st.run(...args)
      return { rows: [], lastInsertRowid: Number(r.lastInsertRowid), changes: Number(r.changes) }
    },
    async batch(sqls) { for (const s of sqls) db.exec(s) },
  }
}

// ---------- Vercel용: Turso HTTP API (의존성 없이 fetch 로 호출) ----------
// ⚠️ 2026-12-12 기준 실제 Turso 계정으로는 호출해 보지 못했다. 가짜 응답으로만 테스트함.
function tursoDriver(url, authToken, fetchImpl = fetch) {
  const base = url.replace(/^libsql:\/\//, 'https://').replace(/\/$/, '')
  const toArg = (v) => {
    if (v === null || v === undefined) return { type: 'null' }
    if (typeof v === 'number') return Number.isInteger(v) ? { type: 'integer', value: String(v) } : { type: 'float', value: v }
    if (typeof v === 'boolean') return { type: 'integer', value: v ? '1' : '0' }
    return { type: 'text', value: String(v) }
  }
  const fromVal = (c) => {
    if (!c || c.type === 'null') return null
    if (c.type === 'integer') return Number(c.value)
    if (c.type === 'float') return Number(c.value)
    if (c.type === 'blob') return c.base64
    return c.value
  }
  async function pipeline(stmts) {
    const res = await fetchImpl(`${base}/v2/pipeline`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ requests: [...stmts.map((stmt) => ({ type: 'execute', stmt })), { type: 'close' }] }),
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`DB HTTP ${res.status}`) // 토큰이 오류 메시지에 섞이지 않도록 상태 코드만
    const j = await res.json()
    return (j.results || []).slice(0, stmts.length).map((r) => {
      if (r.type !== 'ok') throw new Error('DB 오류: ' + String(r.error?.message || 'unknown').slice(0, 200))
      return r.response.result
    })
  }
  return {
    kind: 'turso',
    async exec(sql, args = []) {
      const [r] = await pipeline([{ sql, args: args.map(toArg) }])
      const names = r.cols.map((c) => c.name)
      const rows = r.rows.map((row) => Object.fromEntries(row.map((c, i) => [names[i], fromVal(c)])))
      return { rows, lastInsertRowid: r.last_insert_rowid != null ? Number(r.last_insert_rowid) : null, changes: r.affected_row_count }
    },
    async batch(sqls) { await pipeline(sqls.map((sql) => ({ sql, args: [] }))) },
  }
}

function open(opts = {}) {
  const env = process.env
  const tursoUrl = opts.tursoUrl ?? env.TURSO_DATABASE_URL
  const driver = tursoUrl
    ? tursoDriver(tursoUrl, opts.tursoToken ?? env.TURSO_AUTH_TOKEN ?? '', opts.fetch)
    : localDriver(opts.file || env.DB_PATH || './data/realmsquare.db')
  let ready = null
  const init = () => (ready ||= driver.batch(STATEMENTS).catch((e) => { ready = null; throw e }))
  const exec = async (sql, args) => { await init(); return driver.exec(sql, args) }
  return {
    kind: driver.kind,
    init,
    get: async (sql, ...p) => (await exec(sql, p)).rows[0],
    all: async (sql, ...p) => (await exec(sql, p)).rows,
    run: async (sql, ...p) => exec(sql, p),
    tables: async () => (await exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_litestream%' AND name NOT LIKE 'libsql_%'", [])).rows.map((r) => r.name),
    async log(kind, actor, message) {
      await exec('INSERT INTO logs (kind, actor, message, created_at) VALUES (?,?,?,?)', [kind, actor || null, String(message).slice(0, 500), Date.now()])
    },
    async getSetting(key, fallback) {
      const r = (await exec('SELECT value FROM settings WHERE key=?', [key])).rows[0]
      if (!r) return fallback
      try { return JSON.parse(r.value) } catch { return fallback }
    },
    async setSetting(key, value) {
      await exec('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, JSON.stringify(value)])
    },
  }
}

module.exports = { open, tursoDriver, STATEMENTS }
