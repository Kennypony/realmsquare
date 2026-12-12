const test = require('node:test')
const assert = require('node:assert')
const S = require('../lib/score')
const G = require('../lib/gno')
const M = require('../lib/market')
const A = require('../lib/auth')

test('점수: 출석·활동일·realm 수 중심, 거래량은 하루 상한', () => {
  const day = 1765000000
  const txs = [
    { time: day, success: true, pkgPath: 'gno.land/r/a', swap: { pool: 'p1', usdIn: 1000, usdOut: 0 } },
    { time: day + 60, success: true, pkgPath: 'gno.land/r/b' },
    { time: day + 86400, success: true, pkgPath: 'gno.land/r/a' },
    { time: day + 86400 * 2, success: false, pkgPath: 'gno.land/r/c' },
  ]
  const r = S.scoreAddress({ checkInDays: 3, txs })
  assert.equal(r.detail.activeDays, 2)
  assert.equal(r.detail.realms, 2)
  assert.equal(r.detail.volumePoints, 10) // $1000 × 0.1 = 100 → 하루 상한 10
  assert.equal(r.score, 3 * 10 + 2 * 5 + 2 * 5 + 10)
})

test('점수: 같은 풀에서 사고팔기는 상쇄된다 (워시 트레이딩 방지)', () => {
  const t0 = 1765000000
  const txs = Array.from({ length: 20 }, (_, i) => ({ time: t0 + i, success: true, pkgPath: 'gno.land/r/gnoswap/router', swap: { pool: 'p1', usdIn: i % 2 ? 0 : 500, usdOut: i % 2 ? 500 : 0 } }))
  const r = S.scoreAddress({ checkInDays: 0, txs })
  assert.equal(r.detail.netVolumeUsd, 0)
  assert.equal(r.detail.volumePoints, 0)
})

test('점수: 하루 거래 수가 너무 많으면 검토 표시', () => {
  const txs = Array.from({ length: 101 }, (_, i) => ({ time: 1765000000 + i, success: true, pkgPath: 'gno.land/r/x' }))
  assert.ok(S.scoreAddress({ txs }).flags.length === 1)
})

test('순위 문자열: 제외 주소 빼고 점수순', () => {
  const rows = [{ address: 'g1b', score: 5 }, { address: 'g1a', score: 9 }, { address: 'g1c', score: 7 }]
  assert.equal(S.rankingArg(rows, new Set(['g1c'])), 'g1a:9,g1b:5')
})

test('같은 자금원 주소 묶음 표시', () => {
  const f = S.sameFunderFlags({ a: 'F', b: 'F', c: 'F', d: 'G' })
  assert.deepEqual(Object.keys(f).sort(), ['a', 'b', 'c'])
})

test('qeval 결과 해석', () => {
  assert.deepEqual(G.parseQeval('("rs-abc" string)'), ['rs-abc'])
  assert.deepEqual(G.parseQeval('(3 int)\n(5 int)\n(12 int)'), [3, 5, 12])
  assert.deepEqual(G.parseQeval('(true bool)'), [true])
  assert.deepEqual(G.parseQeval('("a \\"b\\"" string)'), ['a "b"'])
})

test('공식 블로그 목록 추출', () => {
  const md = '# Blog\n- [**Hello gno**](/r/gnoland/blog:p/hello) by x\n- [Second post](/r/gnoland/blog:p/second-post)\n- [dup](/r/gnoland/blog:p/hello)\n[bad](https://evil.example)'
  const r = G.parseBlogList(md)
  assert.equal(r.length, 2)
  assert.deepEqual(r[0], { title: 'Hello gno', url: 'https://gno.land/r/gnoland/blog:p/hello' })
})

test('abciQuery: base64 응답 해석과 오류 처리', async () => {
  const ok = async () => ({ result: { response: { ResponseBase: { Data: Buffer.from('(1 int)').toString('base64') } } } })
  assert.deepEqual(await G.qeval('rpc', 'gno.land/r/x', 'Count()', ok), [1])
  const bad = async () => ({ result: { response: { ResponseBase: { Error: { value: 'pkg not found' } } } } })
  await assert.rejects(G.qeval('rpc', 'gno.land/r/x', 'Count()', bad), /pkg not found/)
})

test('시세: 실패하면 숫자를 지어내지 않고 no_data', async () => {
  const fail = async () => { throw new Error('down') }
  assert.equal((await M.gnotPrice(fail)).status, 'no_data')
  assert.equal((await M.gnoswapTvl(fail)).status, 'no_data')
  const ex = await M.exchangeTickers(fail)
  assert.ok(ex.every((x) => x.status === 'no_data'))
  const kr = await M.koreanListings(fail)
  assert.ok(kr.every((x) => x.status === 'unknown'))
})

test('시세: DefiLlama 정상 응답, 실패 시 CoinGecko 로 대체', async () => {
  const llama = async (u) => (u.includes('prices') ? { coins: { 'coingecko:gno-land': { price: 0.42 } } } : { coins: { 'coingecko:gno-land': 3.5 } })
  const p = await M.gnotPrice(llama)
  assert.equal(p.data.usd, 0.42)
  assert.equal(p.source, 'DefiLlama')
  const cg = async (u) => { if (u.includes('llama')) throw new Error('x'); return { 'gno-land': { usd: 0.4, usd_24h_change: -1 } } }
  assert.equal((await M.gnotPrice(cg)).source, 'CoinGecko')
})

test('국내 거래소: 목록에 없을 때만 미상장', async () => {
  const f = async (u) => (u.includes('upbit') ? [{ market: 'KRW-BTC' }] : { status: '5600' })
  const r = await M.koreanListings(f)
  assert.deepEqual(r.map((x) => x.status), ['not_listed', 'not_listed'])
})

test('비밀번호·토큰·복구 코드', () => {
  const h = A.hashPassword('correct horse')
  assert.ok(A.verifyPassword('correct horse', h))
  assert.ok(!A.verifyPassword('wrong', h))
  const tok = A.signToken(7, 'secret')
  assert.equal(A.readToken(tok, 'secret'), 7)
  assert.equal(A.readToken(tok, 'other'), null)
  assert.equal(A.readToken(tok.replace(/^7/, '8'), 'secret'), null)
  const code = A.newRecoveryCode()
  assert.match(code, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/)
  assert.equal(A.recoveryHash(code.toLowerCase()), A.recoveryHash(code))
  assert.match(A.newWalletNonce(), /^[A-Za-z0-9-]{6,64}$/)
})

test('닉네임 규칙: 렐름과 같은 금지 문자 + 공식 사칭 차단', () => {
  assert.equal(A.checkNickname('밥아저씨').nick, '밥아저씨')
  assert.ok(A.checkNickname('a').error)
  assert.ok(A.checkNickname('hi there').error)
  assert.ok(A.checkNickname('[link]').error)
  assert.ok(A.checkNickname('그노랜드공식').error)
  assert.ok(A.checkNickname('Admin_kr').error)
})

test('Turso 연결: 요청 형식과 응답 해석 (가짜 응답)', async () => {
  const { tursoDriver } = require('../lib/db')
  let seen
  const fake = async (url, opts) => {
    seen = { url, opts, body: JSON.parse(opts.body) }
    return { ok: true, json: async () => ({ results: [{ type: 'ok', response: { type: 'execute', result: { cols: [{ name: 'id' }, { name: 'nickname' }, { name: 'score' }, { name: 'telegram' }], rows: [[{ type: 'integer', value: '7' }, { type: 'text', value: '밥아저씨' }, { type: 'float', value: 1.5 }, { type: 'null' }]], affected_row_count: 0, last_insert_rowid: null } } }, { type: 'ok', response: { type: 'close' } }] }) }
  }
  const d = tursoDriver('libsql://rs-test.turso.io', 'tok', fake)
  const r = await d.exec('SELECT * FROM users WHERE id=? AND x=?', [7, 'a'])
  assert.equal(seen.url, 'https://rs-test.turso.io/v2/pipeline')
  assert.equal(seen.opts.headers.authorization, 'Bearer tok')
  assert.deepEqual(seen.body.requests[0].stmt.args, [{ type: 'integer', value: '7' }, { type: 'text', value: 'a' }])
  assert.equal(seen.body.requests[1].type, 'close')
  assert.deepEqual(r.rows, [{ id: 7, nickname: '밥아저씨', score: 1.5, telegram: null }])
  const bad = tursoDriver('libsql://x.turso.io', 'secret-token', async () => ({ ok: false, status: 401 }))
  await assert.rejects(bad.exec('SELECT 1'), (e) => !e.message.includes('secret-token'))
})

test('공식 릴리스 피드: gnolang/gno 릴리스 링크만, 최대 5개', () => {
  const xml = '<feed><entry><title>chain/test11 &amp; more</title><link rel="alternate" href="https://github.com/gnolang/gno/releases/tag/chain/test11"/><updated>2026-12-01T00:00:00Z</updated></entry>' +
    '<entry><title>v1.8.1</title><link href="https://github.com/gnolang/gno/releases/tag/v1.8.1"/><updated>2026-11-01T00:00:00Z</updated></entry>' +
    '<entry><title>evil</title><link href="https://evil.example/x"/></entry></feed>'
  const r = M.parseReleases(xml)
  assert.equal(r.length, 2) // evil 링크는 버림
  assert.equal(r[0].title, 'chain/test11 & more')
  assert.deepEqual(r[1], { title: 'v1.8.1', url: 'https://github.com/gnolang/gno/releases/tag/v1.8.1', date: Date.parse('2026-11-01T00:00:00Z') })
})

test('이력 그래프: 실패하면 no_data, CoinGecko 대체', async () => {
  const fail = async () => { throw new Error('down') }
  assert.equal((await M.gnotPriceHistory(fail)).status, 'no_data')
  assert.equal((await M.gnoswapTvlHistory(fail)).status, 'no_data')
  const cg = async (u) => { if (u.includes('llama')) throw new Error('x'); return { prices: [[2, 0.3], [1, 0.2]] } }
  const r = await M.gnotPriceHistory(cg, 999)
  assert.equal(r.source, 'CoinGecko')
  assert.equal(r.data.days, 30)
  assert.deepEqual(r.data.points.map((p) => p.v), [0.2, 0.3])
  const now = Date.now() / 1000
  const tvl = async () => ({ tvl: [{ date: now - 200 * 86400, totalLiquidityUSD: 1 }, { date: now - 86400, totalLiquidityUSD: 5 }, { date: now, totalLiquidityUSD: 6 }] })
  assert.equal((await M.gnoswapTvlHistory(tvl, 7)).data.points.length, 2)
})
