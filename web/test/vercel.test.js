// Vercel 방식 흉내: (1) req.body 가 미리 채워진 요청, (2) Turso HTTP API 를 흉내 내는 가짜 DB 서버.
// 실제 Turso·Vercel 이 아니라 그 형식만 흉내 낸 것이다.
const test = require('node:test')
const assert = require('node:assert')
const http = require('node:http')
const { DatabaseSync } = require('node:sqlite')
const DB = require('../lib/db')
const { createApp } = require('../server')

function fakeTurso() {
  const db = new DatabaseSync(':memory:')
  const val = (a) => (a.type === 'null' ? null : a.type === 'integer' ? Number(a.value) : a.type === 'float' ? a.value : a.value)
  const cell = (v) => (v === null ? { type: 'null' } : typeof v === 'number' ? (Number.isInteger(v) ? { type: 'integer', value: String(v) } : { type: 'float', value: v }) : { type: 'text', value: String(v) })
  return http.createServer(async (req, res) => {
    let raw = ''
    for await (const c of req) raw += c
    assert.equal(req.headers.authorization, 'Bearer test-token')
    const results = JSON.parse(raw).requests.map((r) => {
      if (r.type === 'close') return { type: 'ok', response: { type: 'close' } }
      try {
        const st = db.prepare(r.stmt.sql)
        const args = (r.stmt.args || []).map(val)
        let cols = [], rows = [], info = { changes: 0, lastInsertRowid: null }
        if (/^\s*select/i.test(r.stmt.sql)) {
          const out = st.all(...args)
          cols = st.columns().map((c) => ({ name: c.name }))
          rows = out.map((o) => cols.map((c) => cell(o[c.name])))
        } else info = st.run(...args)
        return { type: 'ok', response: { type: 'execute', result: { cols, rows, affected_row_count: Number(info.changes), last_insert_rowid: info.lastInsertRowid == null ? null : String(info.lastInsertRowid) } } }
      } catch (e) { return { type: 'error', error: { message: e.message } } }
    })
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ results }))
  })
}

test('Vercel 방식: 미리 읽힌 req.body + Turso 형식 DB 로 가입·로그인·잠금', async (t) => {
  const turso = fakeTurso()
  await new Promise((r) => turso.listen(0, r))
  t.after(() => turso.close())
  const db = DB.open({ tursoUrl: `http://127.0.0.1:${turso.address().port}`, tursoToken: 'test-token' })
  assert.equal(db.kind, 'turso')
  const app = createApp({ db, deps: { appSecret: 's', realms: null, adminUsers: [] } })
  // Vercel 처럼 본문을 미리 읽어 req.body 에 넣어 주는 서버
  const srv = http.createServer(async (req, res) => {
    let raw = ''
    for await (const c of req) raw += c
    Object.defineProperty(req, 'body', { get: () => (raw ? JSON.parse(raw) : undefined), configurable: true })
    return app(req, res)
  })
  await new Promise((r) => srv.listen(0, r))
  t.after(() => srv.close())
  const call = async (path, body, token) => {
    const r = await fetch(`http://127.0.0.1:${srv.address().port}${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined })
    return { status: r.status, body: await r.json() }
  }
  const su = await call('/api/auth/signup', { username: 'vercel1', password: 'password1', nickname: '버셀테스트' })
  assert.equal(su.status, 200)
  assert.equal(su.body.user.id, 1)
  const me = await call('/api/me', null, su.body.token)
  assert.equal(me.body.user.nickname, '버셀테스트')
  for (let i = 0; i < 10; i++) await call('/api/auth/login', { username: 'vercel1', password: 'nope' })
  assert.equal((await call('/api/auth/login', { username: 'vercel1', password: 'password1' })).status, 429)
  assert.deepEqual((await db.tables()).sort(), ['cache', 'contest_scores', 'logs', 'settings', 'users'])
})
