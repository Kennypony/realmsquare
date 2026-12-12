// Realm Square (렐름 스퀘어) 서버 — 의존성 없는 Node 22 (node:http + node:sqlite)
// 구조: 브라우저 → 이 서버 → 외부 공개 API / gno.land RPC (읽기 전용)
// 서버는 지갑 서명·송금을 하지 않는다. 개인키·시드 문구는 받지도 저장하지도 않는다.
const http = require('http')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { config, publicConfig } = require('./lib/config')
const DB = require('./lib/db')
const A = require('./lib/auth')
const G = require('./lib/gno')
const M = require('./lib/market')
const S = require('./lib/score')
const { getJson } = require('./lib/http')
const IDX = require('./lib/indexer')

// 공식 채널: gno.land 온체인 링크 페이지(r/gnoland/pages:p/links)에 실린 주소만 쓴다.
// 생태계 항목은 각 서비스의 자기 도메인이다. (확인 2026-12-12)
const OFFICIAL_LINKS = [
  { key: 'web', label: 'gno.land', url: 'https://gno.land', kind: 'official' },
  { key: 'x', label: 'X @_gnoland', url: 'https://x.com/_gnoland', kind: 'official' },
  { key: 'discord', label: 'Discord', url: 'https://discord.gg/gnoland', kind: 'official' },
  { key: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@_gnoland', kind: 'official' },
  { key: 'github', label: 'GitHub', url: 'https://github.com/gnolang/gno', kind: 'official' },
  { key: 'docs', label: 'Docs', url: 'https://docs.gno.land/', kind: 'official' },
  { key: 'blog', label: 'Blog', url: 'https://gno.land/r/gnoland/blog', kind: 'official' },
  { key: 'play', label: 'Playground', url: 'https://play.gno.land', kind: 'official' },
  { key: 'scan', label: 'GnoScan', url: 'https://gnoscan.io/', kind: 'official' },
  { key: 'adena', label: 'Adena', url: 'https://adena.app', kind: 'ecosystem' },
  { key: 'gnoswap', label: 'GnoSwap', url: 'https://gnoswap.io', kind: 'ecosystem' },
]
const LINKS_SOURCE = 'https://gno.land/r/gnoland/pages:p/links'

function createApp({ db, deps = {} } = {}) {
  const fetcher = deps.fetcher // 테스트에서 외부 호출을 가짜로 바꿀 때만 사용
  const secret = deps.appSecret || config.appSecret
  if (!secret) throw new Error('APP_SECRET 환경변수가 필요합니다')

  // ---------- 공통 ----------
  const send = (res, code, obj, headers = {}) => {
    res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', ...headers })
    res.end(JSON.stringify(obj))
  }
  const err = (res, code, message) => send(res, code, { error: message })
  async function body(req) {
    // Vercel 은 req.body 를 미리 읽어 둔다 (JSON 이면 객체)
    if ('body' in req) {
      let b
      try { b = req.body } catch { throw Object.assign(new Error('JSON 형식이 아닙니다'), { status: 400 }) }
      if (b == null || b === '') return {}
      if (Buffer.isBuffer(b) || typeof b === 'string') {
        try { return JSON.parse(String(b)) } catch { throw Object.assign(new Error('JSON 형식이 아닙니다'), { status: 400 }) }
      }
      return typeof b === 'object' ? b : {}
    }
    let size = 0
    const chunks = []
    for await (const c of req) {
      size += c.length
      if (size > 32 * 1024) throw Object.assign(new Error('요청이 너무 큽니다'), { status: 413 })
      chunks.push(c)
    }
    if (!chunks.length) return {}
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw Object.assign(new Error('JSON 형식이 아닙니다'), { status: 400 }) }
  }
  async function userOf(req) {
    const h = req.headers.authorization || ''
    const uid = A.readToken(h.replace(/^Bearer\s+/i, ''), secret)
    if (!uid) return null
    const u = await db.get('SELECT id, username, nickname, telegram, wallet, role, status, created_at FROM users WHERE id=?', uid)
    return u && u.status === 'active' ? u : null
  }
  const isAdmin = (u) => u && u.role === 'admin'
  const publicUser = (u) => ({ id: u.id, username: u.username, nickname: u.nickname, telegram: u.telegram, wallet: u.wallet, role: u.role, created_at: u.created_at })


  // 로그인·복구 실패 잠금: 서버리스(Vercel)는 메모리가 요청마다 달라질 수 있어 DB(cache 테이블)에 센다
  const LOCK_MS = 10 * 60_000
  const lock = {
    async blocked(key, max = 10) {
      const r = await db.get('SELECT value, updated_at FROM cache WHERE key=?', 'fail:' + key)
      if (!r || Date.now() - r.updated_at > LOCK_MS) return false
      return JSON.parse(r.value).count >= max
    },
    async note(key) {
      const r = await db.get('SELECT value, updated_at FROM cache WHERE key=?', 'fail:' + key)
      const fresh = !r || Date.now() - r.updated_at > LOCK_MS
      const count = fresh ? 1 : JSON.parse(r.value).count + 1
      await db.run('INSERT INTO cache (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at',
        'fail:' + key, JSON.stringify({ count }), fresh ? Date.now() : r.updated_at)
    },
    clear: (key) => db.run('DELETE FROM cache WHERE key=?', 'fail:' + key),
  }

  // 간단한 캐시 (DB): 외부 API 는 90초~5분 주기로만 호출
  // 1) 서버 메모리(같은 인스턴스 안에서 가장 빠름) 2) DB 3) 실제 호출. 실패도 잠깐(20초) 기억해서
  //    응답 없는 RPC 를 화면마다 다시 기다리지 않게 한다.
  const mem = new Map()
  const FAIL_TTL = 20_000
  async function cached(key, ttlMs, fn) {
    const now = Date.now()
    const m = mem.get(key)
    if (m && now - m.at < (m.err ? FAIL_TTL : ttlMs)) { if (m.err) throw m.err; return m.v }
    const row = await db.get('SELECT value, updated_at FROM cache WHERE key=?', key)
    if (row && now - row.updated_at < ttlMs) { const v = JSON.parse(row.value); mem.set(key, { v, at: row.updated_at }); return v }
    let v
    try { v = await fn() } catch (e) { mem.set(key, { err: e, at: Date.now() }); throw e }
    mem.set(key, { v, at: Date.now() })
    if (mem.size > 500) mem.delete(mem.keys().next().value)
    await db.run('INSERT INTO cache (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at', key, JSON.stringify(v), Date.now())
    return v
  }

  const realms = 'realms' in deps ? deps.realms : config.realms
  const adminUsers = deps.adminUsers || config.adminUsers
  const hasIndexer = !!(deps.indexer ?? config.activity.indexer)
  const indexerUrl = deps.indexer ?? config.activity.indexer
  const rpc = config.activity.rpc
  // 테스트넷 RPC 는 5초 안에 답이 없으면 포기한다 (화면이 오래 멈추지 않게)
  const rpcFetch = fetcher || ((url, opts = {}) => getJson(url, { timeout: 5000, ...opts }))
  async function qe(pkgKey, expr) {
    if (!realms) throw Object.assign(new Error('렐름이 아직 배포되지 않았습니다 (GNO_NAMESPACE 미설정)'), { status: 503 })
    return G.qeval(rpc, realms[pkgKey], expr, rpcFetch)
  }

  // ---------- 라우트 ----------
  const routes = []
  const on = (method, pattern, handler) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler })

  on('GET', '/api/config', async (req, res) => send(res, 200, { ...publicConfig(), realms: realms || null, deployed: !!realms, indexer: hasIndexer }))

  on('GET', '/api/dashboard', async (req, res) => {
    const data = await cached('dashboard', 120_000, async () => {
      const [price, exchanges, korea, gnoswap, block, blog, releases] = await Promise.all([
        M.gnotPrice(fetcher), M.exchangeTickers(fetcher), M.koreanListings(fetcher), M.gnoswapTvl(fetcher),
        G.latestBlock(config.mainnet.rpc, fetcher).then((d) => ({ status: 'ok', source: 'gno.land RPC', data: d, updatedAt: Date.now() })).catch((e) => ({ status: 'no_data', source: 'gno.land RPC', error: e.message, updatedAt: Date.now() })),
        G.qrender(config.mainnet.rpc, 'gno.land/r/gnoland/blog', '', fetcher).then((md) => {
          const posts = G.parseBlogList(md)
          return posts.length ? { status: 'ok', source: 'r/gnoland/blog (on-chain)', data: posts, updatedAt: Date.now() } : { status: 'no_data', source: 'r/gnoland/blog', updatedAt: Date.now() }
        }).catch((e) => ({ status: 'no_data', source: 'r/gnoland/blog', error: e.message, updatedAt: Date.now() })),
        M.gnoReleases(fetcher),
      ])
      // 공식 X 글: 관리자가 고른 글, 없으면 기본 글. 글마다 6시간 캐시, 못 읽으면 링크 카드로 보여 준다.
      const picked = await db.getSetting('featured_tweets', [])
      const xTimeline = M.xNewestFirst(picked.length ? picked : M.X_DEFAULT_POSTS).slice(0, 3)
      const xPosts = await Promise.all(xTimeline.map((u) => cached('x:' + u, 6 * 3600_000, async () => {
        const r = await M.xPost(fetcher, u)
        if (r.status !== 'ok') throw Object.assign(new Error(r.error || 'no_data'), { soft: r })
        return r
      }).catch((e) => e.soft || { status: 'no_data', source: 'X oEmbed', url: u, error: e.message, updatedAt: Date.now() })))
      return { price, exchanges, korea, gnoswap, block, blog, releases, links: OFFICIAL_LINKS, linksSource: LINKS_SOURCE, xTimeline, xPosts, generatedAt: Date.now() }
    })
    send(res, 200, data, { 'cache-control': 'public, max-age=60' })
  })

  // 홈 그래프: GNOT 가격 / GnoSwap TVL / 메인넷 최근 블록. 모두 읽기 전용, 못 받으면 no_data.
  on('GET', '/api/chart/:kind', async (req, res, p) => {
    const asked = Number(new URL(req.url, 'http://local').searchParams.get('days'))
    const days = [7, 30, 90].includes(asked) ? asked : 30
    let data
    if (p.kind === 'price') data = await cached(`chart:price:${days}`, 600_000, () => M.gnotPriceHistory(fetcher, days))
    else if (p.kind === 'tvl') data = await cached(`chart:tvl:${days}`, 600_000, () => M.gnoswapTvlHistory(fetcher, days))
    else if (p.kind === 'block') {
      data = await cached('chart:block', 30_000, () => G.recentBlocks(config.mainnet.rpc, fetcher)
        .then((d) => ({ status: 'ok', source: 'gno.land RPC', data: { ...d, unit: 'txs' }, updatedAt: Date.now() }))
        .catch((e) => ({ status: 'no_data', source: 'gno.land RPC', error: String(e.message).slice(0, 120), updatedAt: Date.now() })))
    } else return err(res, 404, '없는 그래프입니다')
    send(res, 200, data, { 'cache-control': 'public, max-age=60' })
  })

  // 회원가입: 아이디 + 비밀번호, 복구 코드는 이때 한 번만 보여 준다
  on('POST', '/api/auth/signup', async (req, res) => {
    const b = await body(req)
    const username = String(b.username || '').trim()
    if (!A.USER_RE.test(username)) return err(res, 400, '아이디는 영문·숫자·밑줄 4~20자입니다')
    if (String(b.password || '').length < 8) return err(res, 400, '비밀번호는 8자 이상이어야 합니다')
    const nc = A.checkNickname(b.nickname)
    if (nc.error) return err(res, 400, nc.error)
    const tg = String(b.telegram || '').trim().replace(/^@/, '')
    if (tg && !A.TG_RE.test(tg)) return err(res, 400, '텔레그램 아이디 형식이 아닙니다')
    if (await db.get('SELECT id FROM users WHERE username=?', username)) return err(res, 409, '이미 있는 아이디입니다')
    if (await db.get('SELECT id FROM users WHERE lower(nickname)=lower(?)', nc.nick)) return err(res, 409, '이미 사용 중인 닉네임입니다')
    const recovery = A.newRecoveryCode()
    const role = adminUsers.includes(username.toLowerCase()) ? 'admin' : 'member'
    const r = await db.run('INSERT INTO users (username, pass_hash, nickname, telegram, recovery_hash, role, created_at) VALUES (?,?,?,?,?,?,?)',
      username, A.hashPassword(b.password), nc.nick, tg || null, A.recoveryHash(recovery), role, Date.now())
    await db.log('signup', username, '회원가입')
    const u = await db.get('SELECT * FROM users WHERE id=?', Number(r.lastInsertRowid))
    send(res, 200, { token: A.signToken(u.id, secret), user: publicUser(u), recovery_code: recovery })
  })

  on('POST', '/api/auth/login', async (req, res) => {
    const b = await body(req)
    const key = 'login:' + String(b.username || '').toLowerCase()
    if (await lock.blocked(key)) return err(res, 429, '비밀번호를 여러 번 틀렸습니다. 10분 후 다시 시도하세요')
    const u = await db.get('SELECT * FROM users WHERE username=?', String(b.username || ''))
    if (!u || u.status !== 'active' || !A.verifyPassword(b.password, u.pass_hash)) {
      await lock.note(key)
      return err(res, 401, '아이디 또는 비밀번호가 맞지 않습니다')
    }
    await lock.clear(key)
    if (adminUsers.includes(u.username.toLowerCase()) && u.role !== 'admin') await db.run("UPDATE users SET role='admin' WHERE id=?", u.id)
    send(res, 200, { token: A.signToken(u.id, secret), user: publicUser(await db.get('SELECT * FROM users WHERE id=?', u.id)) })
  })

  on('POST', '/api/auth/recover', async (req, res) => {
    const b = await body(req)
    const key = 'recover:' + String(b.username || '').toLowerCase()
    if (await lock.blocked(key, 5)) return err(res, 429, '복구 시도가 너무 많습니다. 10분 후 다시 시도하세요')
    const u = await db.get('SELECT * FROM users WHERE username=?', String(b.username || ''))
    if (!u || !u.recovery_hash || u.recovery_hash !== A.recoveryHash(b.code)) {
      await lock.note(key)
      return err(res, 401, '아이디 또는 복구 코드가 맞지 않습니다')
    }
    if (String(b.newPassword || '').length < 8) return err(res, 400, '새 비밀번호는 8자 이상이어야 합니다')
    const recovery = A.newRecoveryCode()
    await db.run('UPDATE users SET pass_hash=?, recovery_hash=? WHERE id=?', A.hashPassword(b.newPassword), A.recoveryHash(recovery), u.id)
    await db.log('recover', u.username, '복구 코드로 비밀번호 재설정')
    send(res, 200, { ok: true, recovery_code: recovery })
  })

  on('GET', '/api/me', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    send(res, 200, { user: publicUser(u) })
  })

  on('PATCH', '/api/me', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    const b = await body(req)
    const nc = A.checkNickname(b.nickname ?? u.nickname)
    if (nc.error) return err(res, 400, nc.error)
    if (await db.get('SELECT id FROM users WHERE lower(nickname)=lower(?) AND id<>?', nc.nick, u.id)) return err(res, 409, '이미 사용 중인 닉네임입니다')
    const tg = String(b.telegram ?? u.telegram ?? '').trim().replace(/^@/, '')
    if (tg && !A.TG_RE.test(tg)) return err(res, 400, '텔레그램 아이디 형식이 아닙니다')
    await db.run('UPDATE users SET nickname=?, telegram=? WHERE id=?', nc.nick, tg || null, u.id)
    send(res, 200, { user: publicUser(await db.get('SELECT * FROM users WHERE id=?', u.id)) })
  })

  // 지갑 연결 1단계: 1회용 문구 발급 → 사용자가 Adena 로 members.Register(닉네임, 문구) 서명
  on('POST', '/api/wallet/nonce', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    const nonce = A.newWalletNonce()
    await db.run('UPDATE users SET wallet_nonce=? WHERE id=?', nonce, u.id)
    send(res, 200, { nonce, realm: realms?.members || null, func: 'Register', args: [u.nickname, nonce] })
  })

  // 지갑 연결 2단계: 체인에서 그 주소가 남긴 문구가 우리가 준 문구와 같은지 확인
  on('POST', '/api/wallet/verify', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    const b = await body(req)
    const addr = String(b.address || '').trim()
    if (!A.GNO_ADDR_RE.test(addr)) return err(res, 400, 'gno 주소 형식(g1로 시작)이 아닙니다')
    const row = await db.get('SELECT wallet_nonce FROM users WHERE id=?', u.id)
    if (!row?.wallet_nonce) return err(res, 400, '먼저 인증 문구를 발급받으세요')
    const [onchain] = await qe('members', `NonceOf(${G.q(addr)})`)
    if (onchain !== row.wallet_nonce) return err(res, 409, '체인에서 아직 등록이 확인되지 않았습니다. 트랜잭션이 끝났는지 잠시 후 다시 확인해 주세요')
    const other = await db.get('SELECT id FROM users WHERE wallet=? AND id<>?', addr, u.id)
    if (other) return err(res, 409, '이미 다른 계정에 연결된 지갑입니다')
    await db.run('UPDATE users SET wallet=?, wallet_nonce=NULL WHERE id=?', addr, u.id)
    await db.log('wallet', u.username, `지갑 연결 ${addr}`)
    send(res, 200, { user: publicUser(await db.get('SELECT * FROM users WHERE id=?', u.id)) })
  })

  // 내 온체인 기록 (출석 스트릭, 밋업 배지) — 렐름에서 직접 읽음
  on('GET', '/api/onchain/me', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    if (!u.wallet) return send(res, 200, { wallet: null })
    const a = G.q(u.wallet)
    const [[streak, best, total], [badges], [member]] = await Promise.all([
      qe('quest', `StreakOf(${a})`), qe('meetup', `BadgesOf(${a})`), qe('members', `IsMember(${a})`),
    ])
    send(res, 200, { wallet: u.wallet, member, streak, best, total, badges: badges ? String(badges).split(',') : [] })
  })

  // 출석판: 최근 14일(한국 시간) 도장과 오늘 출석 인원. 렐름의 CheckInsBetween 을 하루씩 읽는다.
  on('GET', '/api/onchain/board', async (req, res) => {
    const u = await userOf(req)
    if (!u) return err(res, 401, '로그인이 필요합니다')
    if (!u.wallet) return send(res, 200, { wallet: null })
    const fresh = new URL(req.url, 'http://local').searchParams.get('fresh') === '1'
    const a = G.q(u.wallet)
    const board = await cached(`board:${u.wallet}`, fresh ? 10_000 : 60_000, async () => {
      const [[today]] = await Promise.all([qe('quest', 'Today()')])
      const days = Array.from({ length: 14 }, (_, i) => today - 13 + i)
      const [marks, [countToday]] = await Promise.all([
        Promise.all(days.map((d) => qe('quest', `CheckInsBetween(${a}, ${d}, ${d})`).then(([n]) => Number(n) > 0))),
        qe('quest', `CountOn(${today})`),
      ])
      return { today, days: days.map((d, i) => ({ day: d, on: marks[i] })), countToday: Number(countToday) || 0 }
    })
    send(res, 200, { wallet: u.wallet, ...board })
  })

  on('GET', '/api/contests/:id/leaderboard', async (req, res, p) => {
    const id = Number(p.id)
    const rows = await db.all(`SELECT s.address, s.score, s.detail, s.flags, s.updated_at, u.nickname FROM contest_scores s LEFT JOIN users u ON u.wallet=s.address WHERE s.contest_id=?`, id)
    const ranked = S.rank(rows.map((r) => ({ ...r, detail: JSON.parse(r.detail), flags: r.flags ? r.flags.split('|') : [] })))
    const meta = await db.getSetting(`contest_meta_${id}`, null)
    send(res, 200, { contestId: id, rows: ranked.map(({ flags, ...r }) => r), meta, indexer: hasIndexer ? 'on' : 'off', note: hasIndexer ? null : '인덱서 미연결: 출석 점수만 반영됩니다' })
  })

  // 렐름 Render 페이지 (온체인 화면 그대로) — 대회 목록·결과, 출석 순위, 밋업 목록을 화면에 보여 줄 때 사용
  on('GET', '/api/realm/:name', async (req, res, p) => {
    if (!['members', 'quest', 'contest', 'meetup'].includes(p.name)) return err(res, 404, '없는 렐름입니다')
    if (!realms) return send(res, 200, { deployed: false, markdown: '' })
    const sub = new URL(req.url, 'http://local').searchParams.get('path') || ''
    if (!/^[A-Za-z0-9/_\-]{0,80}$/.test(sub)) return err(res, 400, '잘못된 경로입니다')
    const md = await cached(`render:${p.name}:${sub}`, 30_000, () => G.qrender(rpc, realms[p.name], sub, rpcFetch))
    send(res, 200, { deployed: true, pkg: realms[p.name], path: sub, markdown: md, webUrl: `${config.activity.web}${realms[p.name].replace(/^gno\.land/, '')}${sub ? ':' + sub : ''}` })
  })

  // ---------- 관리자 ----------
  const admin = (handler) => async (req, res, p) => {
    const u = await userOf(req)
    if (!isAdmin(u)) return err(res, 403, '관리자 권한이 필요합니다')
    return handler(req, res, p, u)
  }

  on('GET', '/api/admin/status', admin(async (req, res) => {
    const dash = await db.get("SELECT value, updated_at FROM cache WHERE key='dashboard'")
    const d = dash ? JSON.parse(dash.value) : null
    const st = (x) => (x ? x.status : 'unknown')
    send(res, 200, {
      realms: realms ? { status: 'ok', ...realms } : { status: 'not_connected', note: 'GNO_NAMESPACE 미설정 (배포 전)' },
      indexer: hasIndexer ? { status: 'configured', url: indexerUrl } : { status: 'not_connected' },
      cexVolumeContest: { status: 'not_connected', note: '거래소 공식 제휴 API 확보 전까지 꺼 둠' },
      sources: d ? { price: st(d.price), gnoswap: st(d.gnoswap), block: st(d.block), blog: st(d.blog), exchanges: d.exchanges.map((x) => `${x.exchange}:${x.status}`) } : 'dashboard not loaded yet',
      db: db.kind === 'turso' ? 'Turso (외부 DB)' : 'SQLite 파일 (이 컴퓨터)',
      dbTables: await db.tables(),
      secrets: ['APP_SECRET', 'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN'].map((k) => ({ name: k, set: !!process.env[k] })),
    })
  }))

  on('GET', '/api/admin/users', admin(async (req, res) => {
    send(res, 200, { users: await db.all('SELECT id, username, nickname, telegram, wallet, role, status, created_at FROM users ORDER BY id DESC LIMIT 500') })
  }))

  on('POST', '/api/admin/users/:id/status', admin(async (req, res, p, me) => {
    const b = await body(req)
    if (!['active', 'suspended'].includes(b.status)) return err(res, 400, 'status 는 active 또는 suspended')
    if (Number(p.id) === me.id) return err(res, 400, '본인 계정은 바꿀 수 없습니다')
    await db.run('UPDATE users SET status=? WHERE id=?', b.status, Number(p.id))
    await db.log('admin', me.username, `회원 ${p.id} 상태 → ${b.status}`)
    send(res, 200, { ok: true })
  }))

  // 대회 점수 다시 계산: 참가자 목록·출석일은 렐름에서, 활동일·realm 수는 (켜져 있으면) 인덱서에서
  on('POST', '/api/admin/contests/:id/rescore', admin(async (req, res, p, me) => {
    const id = Number(p.id)
    const b = await body(req)
    const startsAt = Number(b.startsAt)
    const endsAt = Number(b.endsAt)
    if (!(startsAt > 0 && endsAt > startsAt)) return err(res, 400, 'startsAt, endsAt (unix 초) 를 넣어 주세요 — 렐름 Create 때 쓴 값과 같아야 합니다')
    const addrs = []
    for (let off = 0; off < 5000; off += 200) {
      const [page] = await qe('contest', `ParticipantsPage(${id}, ${off}, 200)`)
      if (!page) break
      addrs.push(...String(page).split(','))
      if (String(page).split(',').length < 200) break
    }
    const fromDay = S.kstDay(startsAt)
    const toDay = S.kstDay(endsAt)
    const heightToTime = hasIndexer ? IDX.blockTimeCache(rpc, fetcher) : null
    const results = []
    for (const a of addrs) {
      const [checkInDays] = await qe('quest', `CheckInsBetween(${G.q(a)}, ${fromDay}, ${toDay})`)
      let txs = []
      let idxError = null
      if (hasIndexer) {
        try { txs = await IDX.txsOf(indexerUrl, a, { fromSec: startsAt, toSec: endsAt, heightToTime, fetcher }) } catch (e) { idxError = e.message }
      }
      const s = S.scoreAddress({ checkInDays: Number(checkInDays) || 0, txs })
      if (idxError) s.flags.push('인덱서 조회 실패 — 출석 점수만 반영')
      await db.run(`INSERT INTO contest_scores (contest_id, address, score, detail, flags, updated_at) VALUES (?,?,?,?,?,?)
        ON CONFLICT(contest_id, address) DO UPDATE SET score=excluded.score, detail=excluded.detail, flags=excluded.flags, updated_at=excluded.updated_at`,
        id, a, s.score, JSON.stringify(s.detail), s.flags.join('|'), Date.now())
      results.push({ address: a, ...s })
    }
    await db.run(`DELETE FROM contest_scores WHERE contest_id=? AND address NOT IN (${addrs.map(() => '?').join(',') || "''"})`, id, ...addrs)
    await db.setSetting(`contest_meta_${id}`, { startsAt, endsAt, rescoredAt: Date.now(), indexer: hasIndexer })
    await db.log('admin', me.username, `대회 ${id} 점수 재계산 (${addrs.length}명)`)
    send(res, 200, { count: results.length, rows: S.rank(results) })
  }))

  // 결과 확정용: PublishResult 에 넣을 문자열과 서명 안내. 서명은 관리자가 직접 지갑에서 한다.
  on('POST', '/api/admin/contests/:id/publish-arg', admin(async (req, res, p) => {
    const id = Number(p.id)
    const b = await body(req)
    const excluded = new Set((b.exclude || []).map(String))
    const rows = await db.all('SELECT address, score FROM contest_scores WHERE contest_id=?', id)
    const arg = S.rankingArg(rows, excluded)
    send(res, 200, {
      ranking: arg,
      steps: [
        `1) 부정 참가자는 먼저 contest.Exclude(${id}, "<주소>", "<사유>") 로 온체인 제외`,
        `2) contest.SetStatus(${id}, "ended")`,
        `3) contest.PublishResult(${id}, "<아래 ranking 값>") — Adena 또는 gnokey 로 관리자 본인이 서명`,
      ],
      realm: realms?.contest || null,
    })
  }))

  // 밋업 1회용 코드 만들기: 코드는 이 응답에서 한 번만 보여 주고 저장하지 않는다. 해시만 렐름에 올린다.
  on('POST', '/api/admin/meetup-codes', admin(async (req, res) => {
    const b = await body(req)
    const n = Math.min(Math.max(Number(b.count) || 0, 1), 200)
    const codes = Array.from({ length: n }, () => 'FC-' + crypto.randomBytes(4).toString('hex').toUpperCase())
    const hash = (c) => crypto.createHash('sha256').update(c.trim().toUpperCase()).digest('hex')
    send(res, 200, { codes, hashes: codes.map(hash).join(','), note: '코드는 저장되지 않습니다. 지금 인쇄하거나 QR로 만들어 두세요.' })
  }))

  on('POST', '/api/admin/featured-tweets', admin(async (req, res, p, me) => {
    const b = await body(req)
    const list = (Array.isArray(b.urls) ? b.urls : []).map((u) => String(u).trim().replace(/\?.*$/, '')).filter((u) => M.X_POST_RE.test(u)).slice(0, 10)
    await db.setSetting('featured_tweets', list)
    await db.run("DELETE FROM cache WHERE key='dashboard'")
    mem.delete('dashboard')
    await db.log('admin', me.username, `주요 트윗 ${list.length}개 저장`)
    send(res, 200, { urls: list })
  }))

  // ---------- 정적 파일 ----------
  const PUB = path.join(__dirname, 'public')
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' }
  function serveStatic(req, res, url) {
    let p = decodeURIComponent(url.pathname)
    if (p === '/' || p.startsWith('/admin')) p = '/index.html'
    const file = path.join(PUB, path.normalize(p).replace(/^(\.\.[/\\])+/, ''))
    if (!file.startsWith(PUB)) return err(res, 404, 'not found')
    fs.readFile(file, (e, data) => {
      if (e) {
        fs.readFile(path.join(PUB, 'index.html'), (e2, html) => {
          if (e2) return err(res, 404, 'not found')
          res.writeHead(200, { 'content-type': TYPES['.html'] })
          res.end(html)
        })
        return
      }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'public, max-age=300' })
      res.end(data)
    })
  }

  return async function handle(req, res) {
    res.setHeader('x-content-type-options', 'nosniff')
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin')
    res.setHeader('x-frame-options', 'DENY')
    res.setHeader('content-security-policy', "default-src 'self'; img-src 'self' data: https:; connect-src 'self'; frame-src https://platform.twitter.com https://syndication.twitter.com; script-src 'self' https://platform.twitter.com https://cdn.syndication.twimg.com; style-src 'self' 'unsafe-inline'")
    const url = new URL(req.url, 'http://local')
    try {
      if (url.pathname.startsWith('/api/')) {
        for (const r of routes) {
          if (r.method !== req.method) continue
          const m = url.pathname.match(r.re)
          if (m) return await r.handler(req, res, m.groups || {})
        }
        return err(res, 404, '없는 주소입니다')
      }
      return serveStatic(req, res, url)
    } catch (e) {
      // 오류 메시지에 키·내부 정보가 섞이지 않도록 짧게만 돌려준다
      const status = e.status || 500
      if (status >= 500) console.error('[error]', req.method, url.pathname, e.message)
      return err(res, status, status >= 500 ? (e.message?.includes('렐름') ? e.message : '잠시 후 다시 시도해 주세요') : e.message)
    }
  }
}

if (require.main === module) {
  const db = DB.open({ file: config.dbPath })
  const app = createApp({ db })
  http.createServer(app).listen(config.port, () => console.log(`Realm Square listening on :${config.port}`))
}

module.exports = { createApp }
