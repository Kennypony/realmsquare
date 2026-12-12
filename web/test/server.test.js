// 서버 통합 테스트: 외부 API·RPC 는 가짜(fetcher)로 바꿔서 돌린다. 실제 네트워크는 부르지 않는다.
const test = require('node:test')
const assert = require('node:assert')
const http = require('node:http')
const DB = require('../lib/db')
const { createApp } = require('../server')

const ADDR = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5'
const REALMS = { members: 'gno.land/r/test/realmsquare/members', quest: 'gno.land/r/test/realmsquare/quest', contest: 'gno.land/r/test/realmsquare/contest', meetup: 'gno.land/r/test/realmsquare/meetup' }

function fakeChain() {
  const chain = { nonces: {}, participants: [ADDR], calls: [] }
  const fetcher = async (url, opts = {}) => {
    if (opts.method === 'POST' && opts.body?.includes('abci_query')) {
      const { params } = JSON.parse(opts.body)
      const data = Buffer.from(params.data, 'base64').toString()
      chain.calls.push(data)
      let out = ''
      if (params.path === 'vm/qrender') out = '# Realm Square · test\n| a | b |\n|---|---|\n| 1 | 2 |'
      else if (data.includes('.NonceOf(')) out = `(${JSON.stringify(chain.nonces[data.match(/"(g1[^"]+)"/)[1]] || '')} string)`
      else if (data.includes('.ParticipantsPage(')) out = `(${JSON.stringify(chain.participants.join(','))} string)`
      else if (data.includes('.CheckInsBetween(')) out = '(4 int)'
      else if (data.includes('.StreakOf(')) out = '(2 int)\n(5 int)\n(9 int)'
      else if (data.includes('.BadgesOf(')) out = '("1,3" string)'
      else if (data.includes('.IsMember(')) out = '(true bool)'
      else if (data.includes('.Today()')) out = '(20800 int)'
      else if (data.includes('.CountOn(')) out = '(7 int)'
      else throw new Error('unexpected query ' + data)
      return { result: { response: { ResponseBase: { Data: Buffer.from(out).toString('base64') } } } }
    }
    if (url.endsWith('/status')) return { result: { sync_info: { latest_block_height: '123456', latest_block_time: '2026-12-12T00:00:00Z' } } }
    if (url.includes('coins.llama.fi/prices')) return { coins: { 'coingecko:gno-land': { price: 0.5 } } }
    if (url.includes('coins.llama.fi/chart')) return { coins: { 'coingecko:gno-land': { prices: [{ timestamp: 1700000000, price: 0.4 }, { timestamp: 1700086400, price: 0.45 }] } } }
    if (url.includes('publish.twitter.com/oembed') && url.includes('2131712108471660622')) return { author_name: 'gno.land', html: '<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Hello &amp; welcome<br>to gno.land <a href="https://t.co/x">pic.twitter.com/abc</a><script>alert(1)</script></p>&mdash; gno.land (@_gnoland) <a href="https://twitter.com/_gnoland/status/2131712108471660622">December 12, 2026</a></blockquote>' }
    if (url.includes('/blockchain?')) return { result: { block_metas: [{ header: { height: '123455', time: '2026-12-12T00:00:00Z', num_txs: '2' } }, { header: { height: '123456', time: '2026-12-12T00:00:05Z', num_txs: '0' } }] } }
    throw new Error('offline in test: ' + url)
  }
  return { chain, fetcher }
}

async function boot(extra = {}) {
  const { chain, fetcher } = fakeChain()
  const app = createApp({ db: DB.open({ file: ':memory:', tursoUrl: '' }), deps: { appSecret: 'test-secret', realms: REALMS, fetcher, adminUsers: ['boss'], indexer: '', ...extra } })
  const srv = http.createServer(app)
  await new Promise((r) => srv.listen(0, r))
  const base = `http://127.0.0.1:${srv.address().port}`
  const call = async (path, { method = 'GET', body, token } = {}) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined })
    return { status: res.status, headers: res.headers, body: await res.json().catch(() => null) }
  }
  return { chain, call, close: () => srv.close() }
}

test('회원가입 → 로그인 → 복구 코드 → 지갑 연결 확인', async (t) => {
  const s = await boot()
  t.after(s.close)
  const su = await s.call('/api/auth/signup', { method: 'POST', body: { username: 'chan01', password: 'password1', nickname: '밥아저씨' } })
  assert.equal(su.status, 200)
  assert.match(su.body.recovery_code, /^[A-Z2-9-]{19}$/)
  assert.ok(!('pass_hash' in su.body.user))
  const dup = await s.call('/api/auth/signup', { method: 'POST', body: { username: 'chan02', password: 'password1', nickname: '밥아저씨' } })
  assert.equal(dup.status, 409)

  const bad = await s.call('/api/auth/login', { method: 'POST', body: { username: 'chan01', password: 'nope' } })
  assert.equal(bad.status, 401)
  const li = await s.call('/api/auth/login', { method: 'POST', body: { username: 'chan01', password: 'password1' } })
  const token = li.body.token
  assert.equal((await s.call('/api/me', { token })).body.user.nickname, '밥아저씨')

  // 지갑: 문구 발급 → (사용자가 Adena 로 Register 서명했다고 가정) → 체인에서 같은 문구 확인
  const n = await s.call('/api/wallet/nonce', { method: 'POST', token })
  assert.deepEqual(n.body.args, ['밥아저씨', n.body.nonce])
  const early = await s.call('/api/wallet/verify', { method: 'POST', token, body: { address: ADDR } })
  assert.equal(early.status, 409) // 아직 체인에 없음
  s.chain.nonces[ADDR] = n.body.nonce
  const ok = await s.call('/api/wallet/verify', { method: 'POST', token, body: { address: ADDR } })
  assert.equal(ok.status, 200)
  assert.equal(ok.body.user.wallet, ADDR)

  const onchain = await s.call('/api/onchain/me', { token })
  assert.deepEqual([onchain.body.streak, onchain.body.best, onchain.body.total], [2, 5, 9])
  assert.deepEqual(onchain.body.badges, ['1', '3'])
  const board = await s.call('/api/onchain/board', { token })
  assert.equal(board.body.today, 20800)
  assert.equal(board.body.days.length, 14)
  assert.equal(board.body.days[13].day, 20800)
  assert.ok(board.body.days.every((d) => d.on === true)) // 가짜 체인은 CheckInsBetween 이 늘 4
  assert.equal(board.body.countToday, 7)
  assert.equal((await s.call('/api/onchain/board')).status, 401)

  const rec = await s.call('/api/auth/recover', { method: 'POST', body: { username: 'chan01', code: su.body.recovery_code, newPassword: 'newpass99' } })
  assert.equal(rec.status, 200)
  assert.equal((await s.call('/api/auth/login', { method: 'POST', body: { username: 'chan01', password: 'newpass99' } })).status, 200)
  // 예전 복구 코드는 다시 못 씀
  assert.equal((await s.call('/api/auth/recover', { method: 'POST', body: { username: 'chan01', code: su.body.recovery_code, newPassword: 'x1234567' } })).status, 401)
})

test('로그인 10회 실패하면 잠김', async (t) => {
  const s = await boot()
  t.after(s.close)
  await s.call('/api/auth/signup', { method: 'POST', body: { username: 'locked1', password: 'password1', nickname: '잠금테스트' } })
  for (let i = 0; i < 10; i++) await s.call('/api/auth/login', { method: 'POST', body: { username: 'locked1', password: 'wrong' } })
  const r = await s.call('/api/auth/login', { method: 'POST', body: { username: 'locked1', password: 'password1' } })
  assert.equal(r.status, 429)
})

test('관리자: 권한 확인, 점수 집계, 결과 문자열, 밋업 코드', async (t) => {
  const s = await boot()
  t.after(s.close)
  const user = (await s.call('/api/auth/signup', { method: 'POST', body: { username: 'someone', password: 'password1', nickname: '일반회원' } })).body.token
  assert.equal((await s.call('/api/admin/status', { token: user })).status, 403)
  const boss = (await s.call('/api/auth/signup', { method: 'POST', body: { username: 'boss', password: 'password1', nickname: '운영찬' } })).body.token

  const st = await s.call('/api/admin/status', { token: boss })
  assert.equal(st.status, 200)
  assert.ok(st.body.dbTables.length <= 8)
  assert.equal(st.body.indexer.status, 'not_connected')
  assert.equal(st.body.cexVolumeContest.status, 'not_connected')
  assert.ok(st.body.secrets.every((x) => !('value' in x)))

  const rs = await s.call('/api/admin/contests/1/rescore', { method: 'POST', token: boss, body: { startsAt: 1765000000, endsAt: 1765600000 } })
  assert.equal(rs.status, 200)
  assert.equal(rs.body.rows[0].score, 40) // 출석 4일 × 10, 인덱서 꺼짐
  const lb = await s.call('/api/contests/1/leaderboard')
  assert.equal(lb.body.rows[0].address, ADDR)
  assert.equal(lb.body.indexer, 'off')

  const pa = await s.call('/api/admin/contests/1/publish-arg', { method: 'POST', token: boss, body: {} })
  assert.equal(pa.body.ranking, `${ADDR}:40`)
  const pa2 = await s.call('/api/admin/contests/1/publish-arg', { method: 'POST', token: boss, body: { exclude: [ADDR] } })
  assert.equal(pa2.body.ranking, '')

  const mc = await s.call('/api/admin/meetup-codes', { method: 'POST', token: boss, body: { count: 3 } })
  assert.equal(mc.body.codes.length, 3)
  const crypto = require('node:crypto')
  assert.equal(mc.body.hashes.split(',')[0], crypto.createHash('sha256').update(mc.body.codes[0]).digest('hex'))

  const ft = await s.call('/api/admin/featured-tweets', { method: 'POST', token: boss, body: { urls: ['https://x.com/_gnoland/status/123', 'https://evil.example/x'] } })
  assert.deepEqual(ft.body.urls, ['https://x.com/_gnoland/status/123'])
})

test('대시보드: 실패한 출처는 no_data 로, 성공한 출처는 값과 출처·시각 표시', async (t) => {
  const s = await boot()
  t.after(s.close)
  const d = await s.call('/api/dashboard')
  assert.equal(d.status, 200)
  // 공식 X: 기본 글 두 개를 최신순으로, 읽힌 글은 글자만, 못 읽은 글은 no_data(링크 카드)
  assert.deepEqual(d.body.xTimeline, ['https://x.com/_gnoland/status/2131712108471660622', 'https://x.com/_gnoland/status/2131425976332730521'])
  assert.equal(d.body.xPosts[0].status, 'ok')
  assert.equal(d.body.xPosts[0].data.text, 'Hello & welcome\nto gno.land alert(1)')
  assert.equal(d.body.xPosts[0].data.date, 'December 12, 2026')
  assert.equal(d.body.xPosts[1].status, 'no_data')
  assert.equal(d.body.xPosts[1].url, 'https://x.com/_gnoland/status/2131425976332730521')
  assert.equal(d.body.price.status, 'ok')
  assert.equal(d.body.price.data.usd, 0.5)
  assert.ok(d.body.price.updatedAt)
  assert.equal(d.body.gnoswap.status, 'no_data')
  assert.equal(d.body.block.data.height, 123456)
  assert.ok(d.body.exchanges.every((x) => x.status === 'no_data'))
  assert.ok(d.body.korea.every((x) => x.status === 'unknown'))
})

test('렐름 화면과 배포 전 상태', async (t) => {
  const s = await boot()
  t.after(s.close)
  const r = await s.call('/api/realm/contest?path=c/1')
  assert.equal(r.body.deployed, true)
  assert.match(r.body.webUrl, /^https:\/\/latest\.testnets\.gno\.land\/r\/test\/realmsquare\/contest:c\/1$/)
  assert.equal((await s.call('/api/realm/evil')).status, 404)
  assert.equal((await s.call('/api/realm/quest?path=%3Cscript%3E')).status, 400)

  const pre = await boot({ realms: null })
  t.after(pre.close)
  assert.equal((await pre.call('/api/config')).body.deployed, false)
  assert.equal((await pre.call('/api/realm/quest')).body.deployed, false)
  const tok = (await pre.call('/api/auth/signup', { method: 'POST', body: { username: 'early1', password: 'password1', nickname: '얼리' } })).body.token
  const v = await pre.call('/api/wallet/verify', { method: 'POST', token: tok, body: { address: ADDR } })
  assert.equal(v.status, 400) // 문구 발급 전
})

test('보안 헤더와 정적 파일', async (t) => {
  const s = await boot()
  t.after(s.close)
  const r = await s.call('/api/config')
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/)
  assert.equal(r.headers.get('x-frame-options'), 'DENY')
  assert.ok(!JSON.stringify(r.body).includes('test-secret'))
})

test('그래프: 가격 이력·최근 블록은 값과 출처, TVL 은 실패 시 no_data, 모르는 종류는 404', async (t) => {
  const s = await boot()
  t.after(s.close)
  const p = await s.call('/api/chart/price?days=7')
  assert.equal(p.body.status, 'ok')
  assert.equal(p.body.data.points.length, 2)
  assert.equal(p.body.data.days, 7)
  assert.equal(p.body.source, 'DefiLlama')
  const b = await s.call('/api/chart/block')
  assert.equal(b.body.status, 'ok')
  assert.equal(b.body.data.avgBlockSec, 5)
  assert.equal(b.body.data.points[0].v, 2)
  assert.equal((await s.call('/api/chart/tvl')).body.status, 'no_data')
  assert.equal((await s.call('/api/chart/evil')).status, 404)
  const d = await s.call('/api/dashboard')
  assert.equal(d.body.releases.status, 'no_data')
  assert.ok(d.body.links.every((l) => /^https:\/\//.test(l.url)))
})
