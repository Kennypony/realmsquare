// Realm Square 화면 (의존성 없음). 지갑 서명은 사용자의 Adena 확장 프로그램이 하고, 이 사이트는 키를 다루지 않는다.
'use strict'

// 브라우저 저장소가 막혀 있어도(사생활 보호 모드 등) 화면이 멈추지 않게
const store = {
  get(k) { try { return localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} },
  del(k) { try { localStorage.removeItem(k) } catch {} },
}

// ---------- 글자 (한국어 / English) ----------
const T = {
  ko: {
    tab_home: '홈', tab_guide: '지갑 연결', tab_quest: '출석', tab_contest: '대회', tab_meetup: '밋업', tab_me: '내 정보', tab_admin: '관리자',
    not_deployed: '렐름 배포 전입니다. 온체인 기능(출석·대회·밋업)은 배포 후에 켜집니다.',
    footer: 'Realm Square는 그노랜드 팀과 관계없는 팬 프로젝트입니다. 지갑의 개인키·시드 문구는 절대 묻지 않습니다.',
    price: 'GNOT 가격', change: '24시간', no_data: '데이터 없음', check_needed: '확인 필요', source: '출처', updated: '갱신',
    exchanges: '해외 거래소 시세', korea: '국내 거래소', listed: '상장', not_listed: '미상장', tvl: 'GnoSwap TVL', block: '메인넷 블록 높이',
    blog: '공식 블로그 (온체인)', links: '공식 링크', x: '공식 X 소식', x_more: 'X에서 보기',
    guide_title: 'Adena 지갑 연결 가이드 (5단계)',
    mobile: 'Adena 모바일 앱은 아직 출시 전입니다. PC의 Chrome 또는 Firefox에서 연결해 주세요.',
    g1: 'PC의 Chrome 또는 Firefox에 Adena 확장 프로그램을 설치합니다. 반드시 공식 사이트에서 받으세요.',
    g2: 'Adena 안에서 지갑을 만듭니다. 시드 문구는 종이에 적어 혼자 보관하세요. 이 사이트와 운영진은 시드 문구·개인키를 절대 묻지 않습니다.',
    g3: '네트워크를 테스트넷으로 바꾸고 Faucet에서 테스트용 GNOT를 받습니다. 테스트 GNOT는 실제 가치가 없습니다.',
    g4: '아래 버튼으로 지갑을 이 사이트에 연결합니다.',
    g5: '로그인한 뒤 회원 등록 서명을 합니다. 닉네임과 1회용 문구가 온체인에 기록되고, 서버가 그 기록을 확인해 계정과 지갑을 묶습니다.',
    connect: '지갑 연결', connected: '연결됨', register: '회원 등록 서명', verify: '등록 확인',
    need_login: '먼저 내 정보 탭에서 로그인해 주세요.', need_adena: 'Adena 확장 프로그램을 찾지 못했습니다.',
    checkin: '오늘 출석하기', streak: '연속 출석', best: '최고 기록', total: '누적 출석', days: '일',
    contest_title: '커뮤니티 대회', reward_tbd: '커뮤니티 이벤트 보상: 미정', contest_id: '대회 번호', join: '참가', leave: '참가 취소', leaderboard: '순위표 (집계)',
    score_rule: '점수: 출석일×10 + 활동일×5 + 사용한 realm 수×5(최대 20) + 순거래량 보조점(하루 최대 10점). 거래량만으로 순위를 정하지 않습니다.',
    meetup_title: '밋업 출석 배지', event_id: '행사 번호', code: '현장 코드', attend: '출석 배지 받기', fan_meetup: '공식 행사가 아닌 팬 모임입니다.',
    login: '로그인', signup: '회원가입', recover: '복구 코드로 비밀번호 재설정', logout: '로그아웃',
    username: '아이디 (영문·숫자 4~20자)', password: '비밀번호 (8자 이상)', nickname: '닉네임', telegram: '텔레그램 아이디 (선택)', recovery: '복구 코드', new_password: '새 비밀번호',
    recovery_once: '복구 코드는 지금 한 번만 보여 드립니다. 비밀번호를 잊었을 때 필요하니 꼭 적어 두세요.',
    wallet: '지갑', none: '없음', save: '저장', done: '완료되었습니다', tx_sent: '트랜잭션이 기록되었습니다',
    onchain_page: '온체인 화면 열기',
    hero_sub: '출석 도장 찍고, 대회에 나가고, 밋업에서 배지를 받는 곳.', hero_sign: '지갑 서명은 언제나 내 Adena 에서 직접 합니다.',
    hero_cta: '지갑 연결하고 시작하기', go_quest: '오늘 출석하기', go_contest: '대회 보러 가기',
    quest_sub: '매일 한 번, 광장 게시판에 도장을 찍어요', contest_sub: '광장 무대에서 열리는 커뮤니티 대회', meetup_sub: '팬 모임에 오면 받는 출석 배지',
    guide_sub: '처음이라면 여기부터 천천히', me_sub: '내 계정과 받은 배지', admin_sub: '관리자 도구',
    my_badges: '내가 받은 배지', no_badges: '아직 받은 배지가 없어요. 밋업 현장 코드로 첫 배지를 받아 보세요!', badge_hint: '밋업에 참석해 현장 코드를 입력하면 이 배지가 지갑 주소에 기록됩니다.',
    need_wallet: '지갑을 연결하고 회원 등록을 하면 여기에 표시됩니다.', event_no: '행사',
    footer_fan: '렐름 스퀘어는 비공식 팬 커뮤니티입니다.',
    market: '그노랜드 한눈에 보기', tap_chart: '눌러서 그래프 보기', chart_price: 'GNOT 가격 추이', chart_tvl: 'GnoSwap TVL 추이', chart_block: '메인넷 최근 20블록 · 블록마다 거래 수',
    avg_block: '평균 블록 시간', sec: '초', d: '일', high: '최고', low: '최저', period_change: '기간 변화', block_txs: '거래',
    ex_avg: '평균가', ex_spread: '거래소 간 차이', volume: '24시간 거래대금', live: '실시간',
    news: '그노랜드 소식', blog_short: '공식 블로그 (온체인)', releases: '개발 릴리스 (GitHub)', read: '읽기',
    x_title: '공식 X 최신 글', x_open: 'X에서 이 글 보기', x_noload: '글 내용을 불러오지 못했어요. 아래 버튼으로 X에서 바로 보실 수 있어요.', x_latest: '최신 글',
    channels: '공식 채널', ecosystem: '생태계', channels_src: '공식 채널 주소는 gno.land 공식 링크 페이지에 실린 것만 모았습니다.',
    ch_web: '공식 웹사이트', ch_x: '새 소식', ch_discord: '커뮤니티 채팅', ch_youtube: '영상', ch_github: '소스 코드', ch_docs: '개발 문서', ch_blog: '온체인 블로그', ch_play: '온라인 코드 편집기', ch_scan: '블록 탐색기', ch_adena: '지갑', ch_gnoswap: '탈중앙 거래소',
    board_title: '나의 출석판 · 최근 2주', board_count: '오늘 출석', people: '명', board_need: '지갑을 연결하고 회원 등록을 하면 여기에 출석 도장이 찍혀요.', checked_today: '오늘 출석 완료',
    coming_title: 'To be continued…', coming_sub: '커뮤니티 대회는 지금 준비하고 있어요. 첫 대회가 열리면 이곳에서 바로 알려 드릴게요.', coming_hint: '대회 점수에는 출석일이 들어가니, 그동안 매일 출석 도장을 모아 두세요.',
  },
  en: {
    tab_home: 'Home', tab_guide: 'Wallet', tab_quest: 'Check-in', tab_contest: 'Contests', tab_meetup: 'Meetups', tab_me: 'My account', tab_admin: 'Admin',
    not_deployed: 'Realms are not deployed yet. On-chain features turn on after deployment.',
    footer: 'Realm Square is a fan project, not affiliated with the gno.land team. We never ask for your private key or seed phrase.',
    price: 'GNOT price', change: '24h', no_data: 'No data', check_needed: 'Needs check', source: 'Source', updated: 'Updated',
    exchanges: 'Global exchanges', korea: 'Korean exchanges', listed: 'Listed', not_listed: 'Not listed', tvl: 'GnoSwap TVL', block: 'Mainnet block height',
    blog: 'Official blog (on-chain)', links: 'Official links', x: 'Official X updates', x_more: 'Open on X',
    guide_title: 'Adena wallet guide (5 steps)',
    mobile: 'The Adena mobile app is not released yet. Please connect from Chrome or Firefox on a PC.',
    g1: 'Install the Adena extension in Chrome or Firefox on a PC. Only download it from the official site.',
    g2: 'Create a wallet inside Adena. Write the seed phrase on paper and keep it private. This site and its admins will never ask for it.',
    g3: 'Switch to the testnet and get test GNOT from the faucet. Test GNOT has no real value.',
    g4: 'Connect your wallet to this site with the button below.',
    g5: 'After logging in, sign the member registration. Your nickname and a one-time code go on-chain, and the server checks it to link your account and wallet.',
    connect: 'Connect wallet', connected: 'Connected', register: 'Sign registration', verify: 'Verify registration',
    need_login: 'Please log in on the My account tab first.', need_adena: 'Adena extension not found.',
    checkin: 'Check in today', streak: 'Streak', best: 'Best', total: 'Total', days: 'd',
    contest_title: 'Community contests', reward_tbd: 'Community event reward: TBD', contest_id: 'Contest #', join: 'Join', leave: 'Leave', leaderboard: 'Leaderboard (computed)',
    score_rule: 'Score: check-in days×10 + active days×5 + realms used×5 (max 20) + capped net-volume bonus (max 10/day). Volume alone never decides the ranking.',
    meetup_title: 'Meetup badges', event_id: 'Event #', code: 'Venue code', attend: 'Claim badge', fan_meetup: 'This is a fan meetup, not an official event.',
    login: 'Log in', signup: 'Sign up', recover: 'Reset password with recovery code', logout: 'Log out',
    username: 'Username (4–20 letters/digits)', password: 'Password (8+ chars)', nickname: 'Nickname', telegram: 'Telegram handle (optional)', recovery: 'Recovery code', new_password: 'New password',
    recovery_once: 'This recovery code is shown only once. Write it down; you need it if you forget your password.',
    wallet: 'Wallet', none: 'None', save: 'Save', done: 'Done', tx_sent: 'Transaction recorded',
    onchain_page: 'Open on-chain page',
    hero_sub: 'Check in, join contests and collect meetup badges.', hero_sign: 'Every signature happens in your own Adena wallet.',
    hero_cta: 'Connect a wallet to start', go_quest: 'Check in today', go_contest: 'See contests',
    quest_sub: 'Stamp the square notice board once a day', contest_sub: 'Community contests on the town stage', meetup_sub: 'Attendance badges from fan meetups',
    guide_sub: 'New here? Start step by step', me_sub: 'Your account and badges', admin_sub: 'Admin tools',
    my_badges: 'My badges', no_badges: 'No badges yet. Enter a venue code at a meetup to get your first one!', badge_hint: 'Attend a meetup and enter the venue code to record this badge on your wallet address.',
    need_wallet: 'Shown here after you connect a wallet and register.', event_no: 'Event',
    footer_fan: 'Realm Square is an unofficial fan community.',
    market: 'gno.land at a glance', tap_chart: 'Tap for chart', chart_price: 'GNOT price', chart_tvl: 'GnoSwap TVL', chart_block: 'Mainnet · last 20 blocks · txs per block',
    avg_block: 'Avg block time', sec: 's', d: 'D', high: 'High', low: 'Low', period_change: 'Change', block_txs: 'txs',
    ex_avg: 'Average', ex_spread: 'Spread', volume: '24h volume', live: 'Live',
    news: 'gno.land news', blog_short: 'Official blog (on-chain)', releases: 'Releases (GitHub)', read: 'Read',
    x_title: 'Latest from official X', x_open: 'Open this post on X', x_noload: 'Could not load the post text. Use the button to open it on X.', x_latest: 'Latest',
    channels: 'Official channels', ecosystem: 'Ecosystem', channels_src: 'Official channel addresses come only from the gno.land official links page.',
    ch_web: 'Official website', ch_x: 'Updates', ch_discord: 'Community chat', ch_youtube: 'Videos', ch_github: 'Source code', ch_docs: 'Developer docs', ch_blog: 'On-chain blog', ch_play: 'Online editor', ch_scan: 'Block explorer', ch_adena: 'Wallet', ch_gnoswap: 'DEX',
    board_title: 'My check-in board · last 2 weeks', board_count: 'Checked in today', people: '', board_need: 'Connect a wallet and register to collect stamps here.', checked_today: 'Checked in today',
    coming_title: 'To be continued…', coming_sub: 'Community contests are being prepared. We will announce the first one right here.', coming_hint: 'Check-in days count toward contest scores, so keep collecting stamps.',
  },
}
let lang = store.get('rs_lang') || 'ko'
const t = (k) => T[lang][k] ?? T.ko[k] ?? k

// ---------- 공통 ----------
let cfg = null
let me = null
let token = store.get('rs_token') || ''
let walletAddr = null
const $ = (s) => document.querySelector(s)

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'class') e.className = v
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)))
  return e
}
const card = (title, ...kids) => el('div', { class: 'card' }, title ? el('h3', {}, title) : null, ...kids)
const msg = (text, cls = 'muted') => el('p', { class: cls }, text)
// 빈 화면·안내: 랜턴 친구 그림과 함께
const empty = (text, cls = 'muted') => el('div', { class: 'empty' }, el('img', { src: 'img/mascot-lantern.webp', alt: '', width: '76', height: '107', loading: 'lazy' }), el('p', { class: cls }, text))
const goTab = (tab) => { current = tab; location.hash = tab; render() }
// 탭 위 그림 (그림이 없으면 무늬 배경)
function scene(icon, title, sub, img) {
  const head = el('div', { class: 'scene-title' }, el('img', { src: `img/icon-${icon}.webp`, alt: '', width: '52', height: '52' }), el('h2', {}, title, el('small', {}, sub)))
  if (!img) return el('div', { class: 'scene plain' }, head)
  return el('div', { class: 'scene' },
    el('img', { class: 'bg', src: `img/${img}.webp`, srcset: `img/${img}-sm.webp 820w, img/${img}.webp 1400w`, sizes: '(max-width: 1020px) 100vw, 980px', alt: '' }), head)
}
const badgeImg = (label) => el('div', { class: 'badge' }, el('img', { src: 'img/meetup-badge.webp', alt: '', width: '84', height: '84', loading: 'lazy' }), label)
async function myBadges() {
  if (!me?.wallet) return card(t('my_badges'), empty(me ? t('need_wallet') : t('need_login')))
  try {
    const s = await apiCached('/api/onchain/me')
    const ids = (s.badges || []).filter(Boolean)
    return card(t('my_badges'), ids.length ? el('div', { class: 'badges' }, ids.map((id) => badgeImg(`${t('event_no')} #${id}`))) : empty(t('no_badges')))
  } catch (e) { return card(t('my_badges'), empty(t('no_data') + ': ' + e.message, 'warn')) }
}
const ago = (ms) => (ms ? new Date(ms).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US') : '')
const num = (n, d = 4) => (typeof n === 'number' && isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d }) : t('no_data'))
const usd = (n) => (typeof n === 'number' && isFinite(n) ? '$' + num(n, n < 1 ? 5 : 2) : t('no_data'))

// 같은 화면을 다시 열 때 기다리지 않도록 읽기 결과를 잠깐(기본 60초) 기억한다
const apiMemo = new Map()
function apiCached(path, ttl = 60_000) {
  const m = apiMemo.get(path)
  if (m && Date.now() - m.at < ttl) return m.p
  const p = api(path).catch((e) => { apiMemo.delete(path); throw e })
  apiMemo.set(path, { p, at: Date.now() })
  return p
}
const forgetApi = (prefix) => { for (const k of apiMemo.keys()) if (k.startsWith(prefix)) apiMemo.delete(k) }
// 느린 부분은 자리만 먼저 그려 두고, 다 읽히면 그 자리를 채운다
function lazy(make, h = 160) {
  const slot = el('div', { class: 'lazy', style: `min-height:${h}px` }, el('div', { class: 'chart-loading', style: `height:${h}px` }))
  Promise.resolve().then(make).then((node) => slot.replaceWith(...[].concat(node || []))).catch((e) => slot.replaceWith(card(null, empty(t('no_data') + ': ' + e.message, 'warn'))))
  return slot
}

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined })
  const j = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(j.error || 'HTTP ' + res.status)
  return j
}

// 안전한 마크다운 미리보기 (렐름 Render 결과). 먼저 모두 이스케이프한 뒤 제목·표·목록·링크·굵게만 다시 만든다.
function md(text) {
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const inline = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(:[^\s)]*\)/g, '$1') // 렐름 안쪽 링크(:u/...)는 글자만 남김
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(((?:https:\/\/|\/)[^\s)&]+)\)/g, (m, label, url) => {
      const href = url.startsWith('/') ? (cfg?.web || '') + url : url
      return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
    })
  const out = []
  let table = null
  for (const line of String(text || '').split('\n')) {
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue
      if (!table) { table = []; out.push(table) }
      table.push(cells)
      continue
    }
    table = null
    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`)
    else if (/^>\s?/.test(line)) out.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`)
    else if (/^-{3,}\s*$/.test(line)) out.push('<hr>')
    else if (/^\s*\d+\.\s+/.test(line)) out.push(`<li>${inline(line.replace(/^\s*\d+\.\s+/, ''))}</li>`)
    else if (/^\s*[-*]\s+/.test(line)) out.push(`<li>${inline(line.replace(/^\s*[-*]\s+/, ''))}</li>`)
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`)
  }
  const html = out.map((b) => (Array.isArray(b) ? '<table>' + b.map((r, i) => '<tr>' + r.map((c) => (i ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join('') + '</tr>').join('') + '</table>' : b)).join('')
  const box = el('div', { class: 'md' })
  box.innerHTML = html
  return box
}

// 이미 배포된 렐름 화면 첫머리의 예전 안내 두 줄은 사이트에서는 빼고 보여 준다 (온체인 원문은 그대로)
const stripDisclaimer = (m) => String(m || '').split('\n').filter((l) => !/^>\s*(비공식 팬 커뮤니티 · 투자 조언|Unofficial fan community · Not investment advice)/.test(l)).join('\n')

async function realmCard(name, path = '') {
  const box = card(null, msg('…'))
  try {
    const r = await apiCached(`/api/realm/${name}?path=${encodeURIComponent(path)}`)
    box.replaceChildren()
    if (!r.deployed) { box.append(empty(t('not_deployed'), 'warn')); return box }
    box.append(md(stripDisclaimer(r.markdown)), r.webUrl ? el('a', { href: r.webUrl, target: '_blank', rel: 'noopener' }, t('onchain_page') + ' ↗') : '')
  } catch (e) { box.replaceChildren(empty(t('no_data') + ': ' + e.message, 'warn')) }
  return box
}

// ---------- Adena ----------
const isMobile = () => /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
const adena = () => window.adena

async function connectWallet() {
  if (isMobile()) throw new Error(t('mobile'))
  const a = adena()
  if (!a) throw new Error(t('need_adena'))
  await a.AddEstablish('Realm Square')
  const acc = await a.GetAccount()
  if (acc?.status !== 'success') throw new Error(acc?.message || 'Adena GetAccount failed')
  if (acc.data.chainId !== cfg.chainId && a.SwitchNetwork) {
    const sw = await a.SwitchNetwork(cfg.chainId)
    if (sw?.status && sw.status !== 'success') throw new Error(`${cfg.chainId}: ${sw.message || 'switch failed'}`)
  }
  walletAddr = acc.data.address
  return walletAddr
}

// 렐름 함수 호출 (MsgCall). 서명 창은 Adena 가 띄우고, 사용자가 직접 승인한다.
async function callRealm(pkgKey, func, args) {
  if (!cfg.deployed) throw new Error(t('not_deployed'))
  const addr = walletAddr || (await connectWallet())
  const res = await adena().DoContract({
    messages: [{ type: '/vm.m_call', value: { caller: addr, send: '', pkg_path: cfg.realms[pkgKey], func, args: args.map(String) } }],
    gasFee: 1000000,
    gasWanted: 10000000,
  })
  if (res?.status !== 'success') throw new Error(res?.message || res?.data?.message || 'transaction failed')
  return res
}

function actionButton(label, fn, cls = 'primary') {
  const out = el('span', { class: 'muted' })
  const b = el('button', {
    class: cls,
    async onclick() {
      b.disabled = true
      out.textContent = '…'
      out.className = 'muted'
      try { out.textContent = (await fn()) || t('done'); out.className = 'ok' } catch (e) { out.textContent = e.message; out.className = 'bad' }
      b.disabled = false
    },
  }, label)
  return el('span', { class: 'row' }, b, out)
}

// ---------- 홈 부품: 그래프·거래소·소식·X·공식 채널 ----------
const CONTEST_OPEN = false // 대회를 열 때 true 로 바꾸면 예전 대회 화면이 다시 나온다
const SVGNS = 'http://www.w3.org/2000/svg'
function sv(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(SVGNS, tag)
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v)
  for (const c of kids.flat()) if (c != null) e.append(c instanceof Node ? c : document.createTextNode(String(c)))
  return e
}
const loc = () => (lang === 'ko' ? 'ko-KR' : 'en-US')
function fmtVal(v, unit) {
  if (typeof v !== 'number' || !isFinite(v)) return t('no_data')
  if (unit !== 'usd') return num(v, 0)
  if (Math.abs(v) >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M'
  if (Math.abs(v) >= 1e4) return '$' + (v / 1e3).toFixed(1) + 'K'
  return usd(v)
}
const fmtDay = (ms) => new Date(ms).toLocaleDateString(loc(), { month: 'short', day: 'numeric' })
const fmtTime = (ms) => new Date(ms).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })
function changeChip(c) {
  if (typeof c !== 'number' || !isFinite(c)) return null
  return el('span', { class: 'chip ' + (c >= 0 ? 'up' : 'down') }, `${c >= 0 ? '▲' : '▼'} ${Math.abs(c).toFixed(2)}%`)
}

// 의존성 없는 SVG 그래프. 선(가격·TVL) 또는 막대(블록별 거래 수), 마우스·손가락을 대면 값이 보인다.
let chartSeq = 0
function drawChart(points, { unit = 'usd', bars = false, time = false } = {}) {
  const W = 640, H = 250, L = 58, R = 14, T = 16, B = 30
  const n = points.length
  const vals = points.map((p) => p.v)
  let lo = bars ? 0 : Math.min(...vals), hi = Math.max(...vals)
  if (hi === lo) { hi += hi ? Math.abs(hi) * 0.05 : 1; lo = bars ? 0 : lo - (hi - lo) }
  const pad = bars ? 0 : (hi - lo) * 0.08
  lo -= pad; hi += pad
  const iw = W - L - R, ih = H - T - B
  const bw = iw / n
  const x = (i) => (bars ? L + bw * (i + 0.5) : L + (n === 1 ? iw / 2 : (i * iw) / (n - 1)))
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * ih
  const id = 'g' + ++chartSeq
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', preserveAspectRatio: 'none' })
  svg.append(sv('defs', {},
    sv('linearGradient', { id, x1: '0', y1: '0', x2: '0', y2: '1' },
      sv('stop', { offset: '0%', 'stop-color': '#f2cf7a', 'stop-opacity': '.45' }), sv('stop', { offset: '100%', 'stop-color': '#f2cf7a', 'stop-opacity': '0' }))))
  for (let k = 0; k <= 4; k++) {
    const v = lo + ((hi - lo) * k) / 4
    svg.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-line' }), sv('text', { x: L - 8, y: y(v) + 4, class: 'axis', 'text-anchor': 'end' }, fmtVal(v, unit)))
  }
  const lab = (i) => (time ? fmtTime(points[i].t) : fmtDay(points[i].t))
  for (const i of [...new Set([0, Math.floor((n - 1) / 2), n - 1])]) svg.append(sv('text', { x: x(i), y: H - 8, class: 'axis', 'text-anchor': i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle' }, lab(i)))
  if (bars) {
    points.forEach((p, i) => svg.append(sv('rect', { x: x(i) - bw * 0.34, width: bw * 0.68, y: y(p.v), height: Math.max(1.5, T + ih - y(p.v)), rx: 3, class: 'bar' })))
  } else {
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('')
    svg.append(sv('path', { d: `${line}L${x(n - 1).toFixed(1)},${T + ih}L${x(0).toFixed(1)},${T + ih}Z`, fill: `url(#${id})` }), sv('path', { d: line, class: 'line' }))
    svg.append(sv('circle', { cx: x(n - 1), cy: y(points[n - 1].v), r: 4.5, class: 'dot-last' }))
  }
  const cross = sv('line', { y1: T, y2: T + ih, class: 'cross', visibility: 'hidden' })
  const dot = sv('circle', { r: 5, class: 'dot', visibility: 'hidden' })
  svg.append(cross, dot)
  const tip = el('div', { class: 'tip', hidden: true })
  const wrap = el('div', { class: 'chart-wrap' }, svg, tip)
  const move = (ev) => {
    const r = svg.getBoundingClientRect()
    const px = ((ev.clientX - r.left) / r.width) * W
    const i = Math.max(0, Math.min(n - 1, bars ? Math.floor((px - L) / bw) : Math.round(((px - L) / iw) * (n - 1))))
    const p = points[i]
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible')
    dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(p.v)); dot.setAttribute('visibility', bars ? 'hidden' : 'visible')
    tip.hidden = false
    tip.textContent = `${time ? fmtTime(p.t) : fmtDay(p.t)} · ${bars ? `#${num(p.h, 0)} · ${p.v} ${t('block_txs')}` : fmtVal(p.v, unit)}`
    const left = (x(i) / W) * r.width
    tip.style.left = Math.max(4, Math.min(r.width - tip.offsetWidth - 4, left - tip.offsetWidth / 2)) + 'px'
  }
  svg.addEventListener('pointermove', move)
  svg.addEventListener('pointerdown', move)
  svg.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden') })
  return wrap
}

const chartCache = {}
function marketSection(d) {
  let kind = 'price', days = 30
  const panel = el('div', { class: 'chart-panel' })
  const p = d.price, tv = d.gnoswap, bk = d.block
  const defs = {
    price: { label: t('price'), title: t('chart_price'), value: p.status === 'ok' ? usd(p.data.usd) : t('no_data'), sub: p.status === 'ok' ? changeChip(p.data.change24h) : null, src: p },
    tvl: { label: t('tvl'), title: t('chart_tvl'), value: tv.status === 'ok' ? fmtVal(tv.data.tvlUsd, 'usd') : t('no_data'), src: tv },
    block: { label: t('block'), title: t('chart_block'), value: bk.status === 'ok' ? num(bk.data.height, 0) : t('no_data'), src: bk },
  }
  const btns = Object.entries(defs).map(([k, x]) => el('button', { class: 'stat-card', 'data-kind': k, onclick: () => { kind = k; load() } },
    el('span', { class: 'stat-label' }, x.label),
    el('span', { class: 'big' }, x.value),
    el('span', { class: 'stat-sub' }, x.sub || el('span', { class: 'muted' }, `${t('source')}: ${x.src.source}`)),
    el('span', { class: 'stat-hint' }, t('tap_chart') + ' ▸')))
  async function load() {
    btns.forEach((b) => { const on = b.dataset.kind === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)) })
    const x = defs[kind]
    const ranges = kind === 'block' ? null : el('div', { class: 'seg' }, [7, 30, 90].map((n) => el('button', { class: n === days ? 'on' : '', onclick: () => { days = n; load() } }, `${n}${t('d')}`)))
    const head = el('div', { class: 'chart-head' }, el('h3', {}, x.title), ranges)
    const body = el('div', { class: 'chart-body' }, el('div', { class: 'chart-loading' }))
    panel.replaceChildren(head, body)
    const key = kind === 'block' ? 'block' : `${kind}:${days}`
    try {
      const r = chartCache[key] || (chartCache[key] = await api(`/api/chart/${kind}${kind === 'block' ? '' : '?days=' + days}`))
      if (r.status !== 'ok') { delete chartCache[key]; body.replaceChildren(empty(`${t('no_data')} · ${t('source')}: ${r.source}`, 'warn')); return }
      const pts = r.data.points
      const first = pts[0].v, last = pts[pts.length - 1].v
      const facts = kind === 'block'
        ? [el('span', { class: 'pill' }, `${t('avg_block')} ${r.data.avgBlockSec}${t('sec')}`), el('span', { class: 'pill' }, `#${num(r.data.height, 0)}`)]
        : [el('span', { class: 'pill' }, t('period_change') + ' '), changeChip(first ? ((last - first) / first) * 100 : null),
          el('span', { class: 'pill' }, `${t('high')} ${fmtVal(Math.max(...pts.map((q) => q.v)), 'usd')}`), el('span', { class: 'pill' }, `${t('low')} ${fmtVal(Math.min(...pts.map((q) => q.v)), 'usd')}`)]
      body.replaceChildren(el('div', { class: 'row chart-facts' }, facts), drawChart(pts, { unit: kind === 'block' ? 'txs' : 'usd', bars: kind === 'block', time: kind === 'block' }),
        msg(`${t('source')}: ${r.source} · ${t('updated')}: ${ago(r.updatedAt)}`))
    } catch (e) { body.replaceChildren(empty(t('no_data') + ': ' + e.message, 'warn')) }
  }
  load()
  return el('section', { class: 'market' }, el('h2', { class: 'sec-title' }, t('market')), el('div', { class: 'stat-row' }, btns), panel)
}

function exchangeSection(d) {
  const ok = d.exchanges.filter((x) => x.status === 'ok' && isFinite(x.data.price))
  const avg = ok.length ? ok.reduce((s, x) => s + x.data.price, 0) / ok.length : null
  const spread = ok.length > 1 ? ((Math.max(...ok.map((x) => x.data.price)) - Math.min(...ok.map((x) => x.data.price))) / avg) * 100 : null
  const tiles = d.exchanges.map((x) => el('div', { class: 'ex-tile' + (x.status === 'ok' ? '' : ' off') },
    el('div', { class: 'ex-head' }, el('span', { class: 'ex-mono' }, x.exchange.slice(0, 1)), el('div', {}, el('b', {}, x.exchange), el('small', {}, x.pair)),
      x.status === 'ok' ? el('span', { class: 'live' }, t('live')) : null),
    x.status === 'ok'
      ? [el('div', { class: 'ex-price' }, usd(x.data.price)), el('div', { class: 'row' }, changeChip(x.data.change24h), el('span', { class: 'muted' }, `${t('volume')} ${fmtVal(x.data.volumeQuote, 'usd')}`))]
      : el('div', { class: 'muted' }, t('no_data'))))
  const kr = d.korea.map((k) => el('span', { class: 'pill' }, `${k.exchange} · ${k.status === 'listed' ? t('listed') : k.status === 'not_listed' ? t('not_listed') : t('check_needed')}`))
  return el('section', { class: 'card exchanges' },
    el('div', { class: 'sec-head' }, el('h3', {}, t('exchanges')),
      el('div', { class: 'row' }, avg != null ? el('span', { class: 'pill gold' }, `${t('ex_avg')} ${usd(avg)}`) : null, spread != null ? el('span', { class: 'pill' }, `${t('ex_spread')} ${spread.toFixed(2)}%`) : null)),
    el('div', { class: 'ex-grid' }, tiles),
    el('div', { class: 'row kr-row' }, el('span', { class: 'muted' }, t('korea')), kr),
    msg(`${t('updated')}: ${ago(d.generatedAt)}`))
}

function newsSection(d) {
  const blog = d.blog.status === 'ok'
    ? el('ol', { class: 'news-list' }, d.blog.data.slice(0, 6).map((b, i) => el('li', {}, el('a', { href: b.url, target: '_blank', rel: 'noopener' },
      el('span', { class: 'news-no' }, String(i + 1).padStart(2, '0')), el('span', { class: 'news-title' }, b.title), el('span', { class: 'news-go' }, t('read') + ' ↗')))))
    : empty(t('no_data'), 'warn')
  const rel = d.releases?.status === 'ok'
    ? el('ol', { class: 'news-list' }, d.releases.data.map((r) => el('li', {}, el('a', { href: r.url, target: '_blank', rel: 'noopener' },
      el('span', { class: 'news-tag' }, 'RELEASE'), el('span', { class: 'news-title' }, r.title), el('span', { class: 'news-go' }, r.date ? fmtDay(r.date) : '↗')))))
    : empty(t('no_data'), 'warn')
  return el('section', { class: 'news' }, el('h2', { class: 'sec-title' }, t('news')),
    el('div', { class: 'grid two' },
      card(t('blog_short'), el('span', { class: 'badge-onchain' }, 'ON-CHAIN · r/gnoland/blog'), blog, msg(`${t('source')}: ${d.blog.source} · ${t('updated')}: ${ago(d.blog.updatedAt)}`)),
      card(t('releases'), rel, d.releases ? msg(`${t('source')}: ${d.releases.source} · ${t('updated')}: ${ago(d.releases.updatedAt)}`) : null)))
}

// 공식 X: 서버가 X 공식 oEmbed 로 읽은 글을 카드로 먼저 보여 주고(빈 칸이 생기지 않게),
// X 위젯이 뜨면 그 자리에 진짜 게시물을 띄운다. X 페이지를 긁어 오지 않는다.
let twttrWait = null
function whenTwttr() {
  if (twttrWait) return twttrWait
  twttrWait = new Promise((resolve, reject) => {
    if (window.twttr?.widgets) return resolve(window.twttr)
    const sc = document.createElement('script')
    sc.id = 'x-wjs'; sc.async = true; sc.src = 'https://platform.twitter.com/widgets.js'; sc.charset = 'utf-8'
    sc.onload = () => (window.twttr?.ready ? window.twttr.ready(resolve) : reject(new Error('no twttr')))
    sc.onerror = () => reject(new Error('widgets.js blocked'))
    document.head.append(sc)
    setTimeout(() => reject(new Error('timeout')), 10000)
  })
  return twttrWait
}
function xSection(d) {
  const posts = (d.xPosts?.length ? d.xPosts : (d.xTimeline || []).map((url) => ({ url, status: 'no_data' }))).slice(0, 3)
  const item = (p, i) => {
    const ok = p.status === 'ok' && p.data?.text
    const id = (String(p.url).match(/\/status\/(\d+)/) || [])[1]
    const fb = el('a', { class: 'x-post', href: p.url, target: '_blank', rel: 'noopener' },
      el('div', { class: 'x-post-head' }, el('span', { class: 'x-avatar' }, 'X'),
        el('div', { class: 'x-who' }, el('b', {}, ok ? p.data.author : 'gno.land'), el('small', {}, '@_gnoland')),
        i === 0 ? el('span', { class: 'pill gold' }, t('x_latest')) : null),
      el('p', { class: 'x-text' + (ok ? '' : ' muted') }, ok ? p.data.text : t('x_noload')),
      el('div', { class: 'x-foot' }, el('span', { class: 'muted' }, ok ? p.data.date : ''), el('span', { class: 'news-go' }, t('x_open') + ' ↗')))
    const host = el('div', { class: 'x-live' })
    const slot = el('div', { class: 'x-slot' }, fb, host)
    if (id) {
      whenTwttr().then((tw) => tw.widgets.createTweet(id, host, { theme: 'dark', dnt: true, lang, conversation: 'none', align: 'center' }))
        .then((node) => { if (node) { fb.remove(); host.classList.add('on') } else host.remove() })
        .catch(() => host.remove())
    }
    return slot
  }
  return card(t('x_title'),
    posts.length ? el('div', { class: 'x-list' }, posts.map(item)) : null,
    el('a', { class: 'btn-link', href: 'https://x.com/_gnoland', target: '_blank', rel: 'noopener' }, `@_gnoland · ${t('x_more')} ↗`))
}

const GLYPH = { web: 'G', x: 'X', discord: 'D', youtube: '▶', github: '{ }', docs: '≡', blog: '✎', play: '▷', scan: '⌕', adena: 'A', gnoswap: '⇄' }
function channelsSection(d) {
  const links = d?.links || []
  const tile = (l) => el('a', { class: 'ch-tile', 'data-key': l.key, href: l.url, target: '_blank', rel: 'noopener' },
    el('span', { class: 'ch-icon' }, GLYPH[l.key] || '•'), el('span', { class: 'ch-text' }, el('b', {}, l.label), el('small', {}, t('ch_' + l.key))), el('span', { class: 'ch-go' }, '↗'))
  return el('section', { class: 'channels' },
    el('h2', { class: 'sec-title' }, t('channels')),
    links.length ? el('div', { class: 'ch-grid' }, links.filter((l) => l.kind === 'official').map(tile)) : empty(t('no_data'), 'warn'),
    links.some((l) => l.kind === 'ecosystem') ? [el('h4', { class: 'sub-title' }, t('ecosystem')), el('div', { class: 'ch-grid' }, links.filter((l) => l.kind === 'ecosystem').map(tile))] : null,
    d?.linksSource ? el('p', { class: 'muted' }, t('channels_src') + ' ', el('a', { href: d.linksSource, target: '_blank', rel: 'noopener' }, 'r/gnoland/pages:p/links ↗')) : null)
}

// ---------- 출석판 ----------
const kstToday = () => Math.floor((Date.now() / 1000 + 9 * 3600) / 86400)
async function checkinBoard(fresh = false) {
  const wrap = el('section', { class: 'board' })
  let data = null, stats = null, note = null
  if (me?.wallet) {
    try {
      if (fresh) forgetApi('/api/onchain/')
      const [b, s] = await Promise.all([apiCached('/api/onchain/board' + (fresh ? '?fresh=1' : '')), apiCached('/api/onchain/me')])
      data = b; stats = s
    } catch (e) { note = msg(`${t('check_needed')}: ${e.message}`, 'warn') }
  } else note = msg(me ? t('board_need') : t('need_login'), 'warn')
  const today = data?.today ?? kstToday()
  const days = data?.days || Array.from({ length: 14 }, (_, i) => ({ day: today - 13 + i, on: false }))
  const dows = lang === 'ko' ? ['일', '월', '화', '수', '목', '금', '토'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const cells = days.map((x) => {
    const dt = new Date(x.day * 86400000)
    return el('div', { class: 'cell' + (x.on ? ' on' : '') + (x.day === today ? ' today' : '') },
      el('span', { class: 'dow' }, dows[dt.getUTCDay()]), el('span', { class: 'date' }, `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}`),
      x.on ? el('span', { class: 'stamp' }, el('img', { src: 'img/mascot-lantern.webp', alt: '', width: '30', height: '42' })) : null)
  })
  const doneToday = days.find((x) => x.day === today)?.on
  const statBox = (label, v, cls = '') => el('div', { class: 'b-stat ' + cls }, el('span', {}, label), el('b', {}, `${v ?? 0}${t('days')}`))
  const btn = doneToday
    ? el('button', { class: 'primary big-btn', disabled: true }, '✓ ' + t('checked_today'))
    : actionButton(t('checkin'), async () => {
      await callRealm('quest', 'CheckIn', [])
      setTimeout(async () => wrap.replaceWith(await checkinBoard(true)), 2500)
      return t('tx_sent')
    }, 'primary big-btn')
  wrap.append(
    el('div', { class: 'board-head' }, el('h3', {}, t('board_title')), data ? el('span', { class: 'pill gold' }, `${t('board_count')} ${data.countToday}${t('people')}`) : null),
    el('div', { class: 'b-stats' }, statBox(t('streak'), stats?.streak, 'hot'), statBox(t('best'), stats?.best), statBox(t('total'), stats?.total)),
    el('div', { class: 'cells' }, cells),
    ...(note ? [note] : []),
    el('div', { class: 'board-foot' }, btn))
  return wrap
}

// ---------- 화면 ----------
const views = {
  async home() {
    const hero = el('section', { class: 'hero' },
      el('img', { class: 'bg', src: 'img/hero-square.webp', srcset: 'img/hero-square-sm.webp 820w, img/hero-square.webp 1600w', sizes: '(max-width: 1020px) 100vw, 980px', alt: '' }),
      el('div', { class: 'hero-body' },
        el('h1', {}, 'Realm Square', el('span', { class: 'ko' }, '렐름 스퀘어')),
        el('p', {}, t('hero_sub'), el('br'), el('span', { class: 'hero-sign' }, t('hero_sign'))),
        el('div', { class: 'row' },
          el('button', { class: 'primary', onclick: () => goTab('guide') }, t('hero_cta')),
          el('button', { onclick: () => goTab('quest') }, t('go_quest')),
          el('button', { onclick: () => goTab('contest') }, t('go_contest')))))
    // 큰 그림은 바로 보여 주고, 시세·소식은 읽히는 대로 채운다
    const rest = lazy(async () => {
      let d
      try { d = await apiCached('/api/dashboard') } catch (e) { return [card(t('price'), empty(t('no_data') + ': ' + e.message, 'warn')), channelsSection(null)] }
      return [marketSection(d), exchangeSection(d), newsSection(d), xSection(d), channelsSection(d), lazy(() => realmCard('members'), 120)]
    }, 520)
    return [hero, rest]
  },

  async guide() {
    const steps = el('ol', { class: 'steps' },
      el('li', {}, t('g1'), ' ', el('a', { href: 'https://adena.app', target: '_blank', rel: 'noopener' }, 'adena.app ↗')),
      el('li', {}, t('g2')),
      el('li', {}, t('g3'), ' ', el('span', { class: 'mono' }, `chain: ${cfg.chainId}`), ' · ', el('a', { href: 'https://faucet.gno.land', target: '_blank', rel: 'noopener' }, 'Faucet ↗')),
      el('li', {}, t('g4'), el('div', {}, actionButton(t('connect'), async () => `${t('connected')}: ${await connectWallet()}`))),
      el('li', {}, t('g5'), el('div', {}, me ? registerFlow() : msg(t('need_login'), 'warn'))),
    )
    return [scene('wallet', t('tab_guide'), t('guide_sub')), card(t('guide_title'), isMobile() ? msg(t('mobile'), 'warn') : null, steps)]
  },

  async quest() {
    return [scene('calendar', t('tab_quest'), t('quest_sub'), 'checkin-board'), lazy(() => checkinBoard(), 380), lazy(() => realmCard('quest'), 140)]
  },

  async _contestLive() {
    const idIn = el('input', { type: 'number', min: '1', value: '1' })
    const board = el('div')
    async function loadBoard() {
      board.replaceChildren(msg('…'))
      try {
        const r = await api(`/api/contests/${Number(idIn.value)}/leaderboard`)
        board.replaceChildren(r.note ? msg(r.note, 'warn') : '', r.rows.length ? el('table', {}, el('tr', {}, el('th', {}, '#'), el('th', {}, t('nickname')), el('th', {}, t('wallet')), el('th', {}, 'Score')),
          r.rows.map((x) => el('tr', {}, el('td', {}, x.rank), el('td', {}, x.nickname || '-'), el('td', { class: 'mono' }, x.address.slice(0, 10) + '…'), el('td', {}, x.score)))) : empty(t('no_data')),
        r.meta ? msg(`${t('updated')}: ${ago(r.meta.rescoredAt)}`) : '')
        board.append(await realmCard('contest', `c/${Number(idIn.value)}`))
      } catch (e) { board.replaceChildren(msg(e.message, 'warn')) }
    }
    return [
      scene('trophy', t('tab_contest'), t('contest_sub'), 'contest-stage'),
      card(t('contest_title'), msg(t('reward_tbd'), 'warn'), msg(t('score_rule'))),
      await realmCard('contest'),
      card(null, el('label', {}, t('contest_id')), idIn,
        el('div', { class: 'row' },
          actionButton(t('join'), async () => { await callRealm('contest', 'Join', [Number(idIn.value)]); return t('tx_sent') }),
          actionButton(t('leave'), async () => { await callRealm('contest', 'Leave', [Number(idIn.value)]); return t('tx_sent') }, ''),
          el('button', { onclick: loadBoard }, t('leaderboard')))),
      board,
    ]
  },

  async contest() {
    if (CONTEST_OPEN) return views._contestLive()
    return [
      scene('trophy', t('tab_contest'), t('contest_sub'), 'contest-stage'),
      el('section', { class: 'coming' },
        el('img', { src: 'img/mascot-lantern.webp', alt: '', width: '150', height: '212' }),
        el('div', {},
          el('span', { class: 'hero-kicker' }, 'COMING SOON'),
          el('h2', {}, t('coming_title')),
          el('p', {}, t('coming_sub')),
          el('p', { class: 'muted' }, t('coming_hint')),
          el('button', { class: 'primary', onclick: () => goTab('quest') }, t('go_quest')))),
    ]
  },

  async meetup() {
    const idIn = el('input', { type: 'number', min: '1', value: '1' })
    const codeIn = el('input', { autocomplete: 'off', placeholder: 'FC-XXXXXXXX' })
    return [
      scene('people', t('tab_meetup'), t('meetup_sub')),
      card(t('meetup_title'), el('div', { class: 'badge-hero' }, el('img', { src: 'img/meetup-badge.webp', alt: '', width: '110', height: '110' }), el('div', {}, msg(t('badge_hint')), msg(t('fan_meetup'), 'warn'))), el('label', {}, t('event_id')), idIn, el('label', {}, t('code')), codeIn,
        actionButton(t('attend'), async () => { await callRealm('meetup', 'Attend', [Number(idIn.value), codeIn.value.trim()]); codeIn.value = ''; forgetApi('/api/onchain/'); forgetApi('/api/realm/meetup'); return t('tx_sent') })),
      lazy(() => myBadges(), 140),
      lazy(() => realmCard('meetup'), 140),
    ]
  },

  async me() {
    if (!me) return [scene('profile', t('tab_me'), t('me_sub')), ...authForms()]
    const nick = el('input', { value: me.nickname })
    const tg = el('input', { value: me.telegram || '' })
    return [scene('profile', t('tab_me'), t('me_sub')), card(me.username,
      el('p', {}, `${t('wallet')}: `, el('span', { class: 'mono' }, me.wallet || t('none'))),
      el('label', {}, t('nickname')), nick, el('label', {}, t('telegram')), tg,
      el('div', { class: 'row' },
        actionButton(t('save'), async () => { me = (await api('/api/me', { method: 'PATCH', body: { nickname: nick.value, telegram: tg.value } })).user }),
        el('button', { onclick() { token = ''; me = null; store.del('rs_token'); render() } }, t('logout'))),
      msg('※ 렐름의 닉네임은 members.UpdateProfile 로 따로 바꿉니다 · On-chain nickname changes via members.UpdateProfile')), lazy(() => myBadges(), 140)]
  },

  async admin() {
    if (me?.role !== 'admin') return [msg('403', 'bad')]
    const v = [scene('gear', t('tab_admin'), t('admin_sub'))]
    try {
      const s = await api('/api/admin/status')
      const row = (k, x) => [el('dt', {}, k), el('dd', {}, el('pre', { class: 'kv-val' }, typeof x === 'string' ? x : JSON.stringify(x, null, 2)))]
      v.push(card('상태판', el('dl', { class: 'kv' }, row('렐름', s.realms), row('인덱서', s.indexer), row('거래소 거래량 대회', s.cexVolumeContest), row('외부 데이터', s.sources), row('DB 테이블', s.dbTables.join(', ')), row('Secret', s.secrets.map((x) => `${x.name}: ${x.set ? '설정됨' : '없음'}`).join('\n')))))
    } catch (e) { v.push(msg(e.message, 'bad')) }

    const cid = el('input', { type: 'number', value: '1' })
    const st = el('input', { placeholder: 'startsAt (unix 초)' })
    const en = el('input', { placeholder: 'endsAt (unix 초)' })
    const ex = el('input', { placeholder: '제외할 주소 (쉼표로 구분)' })
    const outPre = el('pre', { class: 'mono' })
    v.push(card('대회 점수 집계와 결과 문자열',
      msg('참가자와 출석일은 렐름에서 읽습니다. 결과 확정(PublishResult)과 보상 송금은 관리자가 직접 지갑으로 합니다. 서버는 송금하지 않습니다.'),
      el('label', {}, '대회 번호'), cid, st, en,
      actionButton('점수 다시 계산', async () => { const r = await api(`/api/admin/contests/${Number(cid.value)}/rescore`, { method: 'POST', body: { startsAt: Number(st.value), endsAt: Number(en.value) } }); return `${r.count}명 계산됨` }),
      ex,
      actionButton('결과 문자열 만들기', async () => {
        const r = await api(`/api/admin/contests/${Number(cid.value)}/publish-arg`, { method: 'POST', body: { exclude: ex.value.split(',').map((s) => s.trim()).filter(Boolean) } })
        outPre.textContent = r.steps.join('\n') + '\n\nranking:\n' + r.ranking
      }, ''),
      outPre))

    const n = el('input', { type: 'number', value: '30' })
    const codesPre = el('pre', { class: 'mono' })
    v.push(card('밋업 1회용 코드 만들기',
      msg('코드는 한 번만 보여 주고 저장하지 않습니다. 아래 해시 목록을 meetup.CreateEvent 의 마지막 인자로 넣어 직접 서명하세요.'),
      n, actionButton('코드 만들기', async () => { const r = await api('/api/admin/meetup-codes', { method: 'POST', body: { count: Number(n.value) } }); codesPre.textContent = `코드:\n${r.codes.join('\n')}\n\n해시 (CreateEvent 인자):\n${r.hashes}` }, ''),
      codesPre))

    const tw = el('textarea', { rows: '3', placeholder: 'https://x.com/_gnoland/status/...' })
    apiCached('/api/dashboard').then((d) => { if (!tw.value) tw.value = (d.xTimeline || []).join('\n') }).catch(() => {})
    v.push(card('홈에 보여 줄 공식 X 글 (최신순으로 최대 3개 표시)',
      msg('X 글 주소를 한 줄에 하나씩 넣으세요. X 공식 oEmbed 로 글 내용을 읽어 카드로 보여 주고, 위젯이 뜨면 진짜 게시물로 바뀝니다. 비우고 저장하면 기본 글로 돌아갑니다.'), tw,
      actionButton('저장', async () => { const r = await api('/api/admin/featured-tweets', { method: 'POST', body: { urls: tw.value.split(/\s+/).filter(Boolean) } }); forgetApi('/api/dashboard'); return `${r.urls.length}개 저장` }, '')))

    try {
      const { users } = await api('/api/admin/users')
      v.push(card(`회원 ${users.length}명`, el('table', {}, el('tr', {}, el('th', {}, 'ID'), el('th', {}, '아이디'), el('th', {}, '닉네임'), el('th', {}, '지갑'), el('th', {}, '상태'), el('th', {})),
        users.map((u) => el('tr', {}, el('td', {}, u.id), el('td', {}, u.username), el('td', {}, u.nickname), el('td', { class: 'mono' }, u.wallet ? u.wallet.slice(0, 10) + '…' : '-'), el('td', {}, u.status),
          el('td', {}, u.id === me.id ? '' : actionButton(u.status === 'active' ? '정지' : '해제', async () => { await api(`/api/admin/users/${u.id}/status`, { method: 'POST', body: { status: u.status === 'active' ? 'suspended' : 'active' } }) }, '')))))))
    } catch (e) { v.push(msg(e.message, 'bad')) }
    return v
  },
}

function registerFlow() {
  // 서명 → 확인 두 버튼을 한 줄에, 결과는 그 아래 한 줄에 보여 준다
  const out = el('p', { class: 'muted flow-out' })
  const run = (b, fn) => async () => {
    b.disabled = true; out.className = 'muted flow-out'; out.textContent = '…'
    try { out.textContent = await fn(); out.className = 'ok flow-out' } catch (e) { out.textContent = e.message; out.className = 'bad flow-out' }
    b.disabled = false
  }
  const sign = el('button', { class: 'primary' }, t('register'))
  const check = el('button', {}, t('verify'))
  sign.onclick = run(sign, async () => {
    const n = await api('/api/wallet/nonce', { method: 'POST' })
    await callRealm('members', 'Register', n.args)
    return t('tx_sent') + ' → ' + t('verify')
  })
  check.onclick = run(check, async () => {
    const addr = walletAddr || (await connectWallet())
    me = (await api('/api/wallet/verify', { method: 'POST', body: { address: addr } })).user
    forgetApi('/api/onchain/')
    return `${t('connected')}: ${me.wallet}`
  })
  return el('div', { class: 'flow' }, el('div', { class: 'btn-row' }, sign, el('span', { class: 'flow-arrow', 'aria-hidden': 'true' }, '→'), check), out)
}

function authForms() {
  const f = (ph, type = 'text') => el('input', { placeholder: ph, type, autocomplete: type === 'password' ? 'current-password' : 'off' })
  const lu = f(t('username')), lp = f(t('password'), 'password')
  const su = f(t('username')), sp = f(t('password'), 'password'), sn = f(t('nickname')), st = f(t('telegram'))
  const ru = f(t('username')), rc = f(t('recovery')), rp = f(t('new_password'), 'password')
  const shown = el('div')
  const showCode = (code) => shown.replaceChildren(card(null, msg(t('recovery_once'), 'warn'), el('div', { class: 'big mono' }, code)))
  const done = (r) => { token = r.token; store.set('rs_token', token); me = r.user }
  return [
    shown,
    card(t('login'), lu, lp, actionButton(t('login'), async () => { done(await api('/api/auth/login', { method: 'POST', body: { username: lu.value, password: lp.value } })); render() })),
    card(t('signup'), su, sp, sn, st, actionButton(t('signup'), async () => {
      const r = await api('/api/auth/signup', { method: 'POST', body: { username: su.value, password: sp.value, nickname: sn.value, telegram: st.value } })
      done(r); showCode(r.recovery_code); $('#adminTab').hidden = me.role !== 'admin'
    })),
    card(t('recover'), ru, rc, rp, actionButton(t('recover'), async () => {
      const r = await api('/api/auth/recover', { method: 'POST', body: { username: ru.value, code: rc.value, newPassword: rp.value } })
      showCode(r.recovery_code)
    })),
  ]
}

// ---------- 시작 ----------
let current = (location.hash || '#home').slice(1)
async function render() {
  document.documentElement.lang = lang
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n) })
  $('#lang').textContent = lang === 'ko' ? 'EN' : '한국어'
  $('#adminTab').hidden = me?.role !== 'admin'
  $('#deployNote').hidden = !!cfg?.deployed
  if (!views[current] || current.startsWith('_')) current = 'home'
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === current))
  const view = $('#view')
  view.replaceChildren(msg('…'))
  const parts = await views[current]()
  view.replaceChildren(...[].concat(parts))
}

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => { current = b.dataset.tab; location.hash = current; render() }))
$('.brand').addEventListener('click', (e) => { e.preventDefault(); goTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }) })
$('#lang').addEventListener('click', () => { lang = lang === 'ko' ? 'en' : 'ko'; store.set('rs_lang', lang); render() })
window.addEventListener('hashchange', () => { current = location.hash.slice(1); render() })

;(async () => {
  try { cfg = await api('/api/config') } catch { cfg = { deployed: false, chainId: 'onyx-1' } }
  if (token) { try { me = (await api('/api/me')).user } catch { token = ''; store.del('rs_token') } }
  await render()
  // 다른 탭에서 쓸 자료를 한가할 때 미리 읽어 둔다 (출석·밋업 탭이 바로 뜨게)
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200))
  idle(() => {
    if (!cfg?.deployed) return
    ;['quest', 'meetup'].forEach((n) => apiCached(`/api/realm/${n}?path=`).catch(() => {}))
    if (me?.wallet) { apiCached('/api/onchain/me').catch(() => {}); apiCached('/api/onchain/board').catch(() => {}) }
  })
})()
