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
    banner: '비공식 팬 커뮤니티 · 투자 조언이 아니며 모든 판단은 본인 책임입니다',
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
    hero_kicker: '그노랜드 한국 팬 광장', hero_sub: '출석 도장 찍고, 대회에 나가고, 밋업에서 배지를 받는 곳. 지갑 서명은 언제나 내 Adena 에서 직접 합니다.',
    hero_cta: '지갑 연결하고 시작하기', go_quest: '오늘 출석하기', go_contest: '대회 보러 가기',
    quest_sub: '매일 한 번, 광장 게시판에 도장을 찍어요', contest_sub: '광장 무대에서 열리는 커뮤니티 대회', meetup_sub: '팬 모임에 오면 받는 출석 배지',
    guide_sub: '처음이라면 여기부터 천천히', me_sub: '내 계정과 받은 배지', admin_sub: '관리자 도구',
    my_badges: '내가 받은 배지', no_badges: '아직 받은 배지가 없어요. 밋업 현장 코드로 첫 배지를 받아 보세요!', badge_hint: '밋업에 참석해 현장 코드를 입력하면 이 배지가 지갑 주소에 기록됩니다.',
    need_wallet: '지갑을 연결하고 회원 등록을 하면 여기에 표시됩니다.', event_no: '행사',
  },
  en: {
    banner: 'Unofficial fan community · Not investment advice · Do your own research',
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
    hero_kicker: 'A fan square for Korean gno.land users', hero_sub: 'Check in, join contests and collect meetup badges. Every signature happens in your own Adena wallet.',
    hero_cta: 'Connect a wallet to start', go_quest: 'Check in today', go_contest: 'See contests',
    quest_sub: 'Stamp the square notice board once a day', contest_sub: 'Community contests on the town stage', meetup_sub: 'Attendance badges from fan meetups',
    guide_sub: 'New here? Start step by step', me_sub: 'Your account and badges', admin_sub: 'Admin tools',
    my_badges: 'My badges', no_badges: 'No badges yet. Enter a venue code at a meetup to get your first one!', badge_hint: 'Attend a meetup and enter the venue code to record this badge on your wallet address.',
    need_wallet: 'Shown here after you connect a wallet and register.', event_no: 'Event',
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
    const s = await api('/api/onchain/me')
    const ids = (s.badges || []).filter(Boolean)
    return card(t('my_badges'), ids.length ? el('div', { class: 'badges' }, ids.map((id) => badgeImg(`${t('event_no')} #${id}`))) : empty(t('no_badges')))
  } catch (e) { return card(t('my_badges'), empty(t('no_data') + ': ' + e.message, 'warn')) }
}
const ago = (ms) => (ms ? new Date(ms).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US') : '')
const num = (n, d = 4) => (typeof n === 'number' && isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d }) : t('no_data'))
const usd = (n) => (typeof n === 'number' && isFinite(n) ? '$' + num(n, n < 1 ? 5 : 2) : t('no_data'))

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

async function realmCard(name, path = '') {
  const box = card(null, msg('…'))
  try {
    const r = await api(`/api/realm/${name}?path=${encodeURIComponent(path)}`)
    box.replaceChildren()
    if (!r.deployed) { box.append(empty(t('not_deployed'), 'warn')); return box }
    box.append(md(r.markdown), r.webUrl ? el('a', { href: r.webUrl, target: '_blank', rel: 'noopener' }, t('onchain_page') + ' ↗') : '')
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

// ---------- 화면 ----------
const views = {
  async home() {
    const hero = el('section', { class: 'hero' },
      el('img', { class: 'bg', src: 'img/hero-square.webp', srcset: 'img/hero-square-sm.webp 820w, img/hero-square.webp 1600w', sizes: '(max-width: 1020px) 100vw, 980px', alt: '' }),
      el('div', { class: 'hero-body' },
        el('span', { class: 'hero-kicker' }, t('hero_kicker')),
        el('h1', {}, 'Realm Square', el('span', { class: 'ko' }, '렐름 스퀘어')),
        el('p', {}, t('hero_sub')),
        el('div', { class: 'row' },
          el('button', { class: 'primary', onclick: () => goTab('guide') }, t('hero_cta')),
          el('button', { onclick: () => goTab('quest') }, t('go_quest')),
          el('button', { onclick: () => goTab('contest') }, t('go_contest')))))
    const v = [hero]
    let d
    try { d = await api('/api/dashboard') } catch (e) { return [hero, card(t('price'), empty(t('no_data') + ': ' + e.message, 'warn'))] }
    const src = (x) => msg(`${t('source')}: ${x.source} · ${t('updated')}: ${ago(x.updatedAt)}`)
    const p = d.price
    v.push(el('div', { class: 'grid stat' },
      card(t('price'), p.status === 'ok' ? el('div', { class: 'big' }, usd(p.data.usd)) : msg(t('no_data'), 'warn'),
        p.status === 'ok' && p.data.change24h != null ? el('div', { class: p.data.change24h >= 0 ? 'ok' : 'bad' }, `${t('change')} ${p.data.change24h.toFixed(2)}%`) : null, src(p)),
      card(t('tvl'), d.gnoswap.status === 'ok' ? el('div', { class: 'big' }, usd(d.gnoswap.data.tvlUsd)) : msg(t('no_data'), 'warn'), src(d.gnoswap)),
      card(t('block'), d.block.status === 'ok' ? el('div', { class: 'big' }, num(d.block.data.height, 0)) : msg(t('no_data'), 'warn'), src(d.block)),
    ))
    const exRows = d.exchanges.map((x) => el('tr', {}, el('td', {}, x.exchange), el('td', {}, x.pair),
      el('td', {}, x.status === 'ok' ? usd(x.data.price) : t('no_data')),
      el('td', {}, x.status === 'ok' && x.data.change24h != null ? x.data.change24h.toFixed(2) + '%' : '-')))
    const exHead = el('tr', {}, el('th', {}, 'Exchange'), el('th', {}, 'Pair'), el('th', {}, 'Price'), el('th', {}, t('change')))
    v.push(card(t('exchanges'), el('table', {}, exHead, exRows), msg(`${t('updated')}: ${ago(d.generatedAt)}`)))
    v.push(card(t('korea'), el('div', { class: 'row' }, d.korea.map((k) => el('span', { class: 'pill' }, `${k.exchange}: ${k.status === 'listed' ? t('listed') : k.status === 'not_listed' ? t('not_listed') : t('check_needed')}`)))))
    v.push(card(t('blog'), d.blog.status === 'ok' ? el('ul', {}, d.blog.data.map((b) => el('li', {}, el('a', { href: b.url, target: '_blank', rel: 'noopener' }, b.title)))) : msg(t('no_data'), 'warn'), src(d.blog)))
    v.push(card(t('x'), d.xTimeline.length ? el('ul', {}, d.xTimeline.map((u) => el('li', {}, el('a', { href: u, target: '_blank', rel: 'noopener' }, u.replace('https://', ''))))) : null,
      el('a', { href: 'https://x.com/_gnoland', target: '_blank', rel: 'noopener' }, `@_gnoland — ${t('x_more')} ↗`)))
    v.push(card(t('links'), el('div', { class: 'row' }, d.links.map(([n, u]) => el('a', { class: 'pill', href: u, target: '_blank', rel: 'noopener' }, n)))))
    v.push(await realmCard('members'))
    return v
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
    const v = [scene('calendar', t('tab_quest'), t('quest_sub'), 'checkin-board')]
    if (me?.wallet) {
      try {
        const s = await api('/api/onchain/me')
        v.push(el('div', { class: 'grid stat' }, card(t('streak'), el('div', { class: 'big' }, `${s.streak ?? 0}${t('days')}`)), card(t('best'), el('div', { class: 'big' }, `${s.best ?? 0}${t('days')}`)), card(t('total'), el('div', { class: 'big' }, `${s.total ?? 0}${t('days')}`))))
      } catch (e) { v.push(msg(e.message, 'warn')) }
    }
    v.push(card(t('tab_quest'), me?.wallet ? null : msg(t('need_wallet')), actionButton(t('checkin'), async () => { await callRealm('quest', 'CheckIn', []); return t('tx_sent') })))
    v.push(await realmCard('quest'))
    return v
  },

  async contest() {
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

  async meetup() {
    const idIn = el('input', { type: 'number', min: '1', value: '1' })
    const codeIn = el('input', { autocomplete: 'off', placeholder: 'FC-XXXXXXXX' })
    return [
      scene('people', t('tab_meetup'), t('meetup_sub')),
      card(t('meetup_title'), el('div', { class: 'badge-hero' }, el('img', { src: 'img/meetup-badge.webp', alt: '', width: '110', height: '110' }), el('div', {}, msg(t('badge_hint')), msg(t('fan_meetup'), 'warn'))), el('label', {}, t('event_id')), idIn, el('label', {}, t('code')), codeIn,
        actionButton(t('attend'), async () => { await callRealm('meetup', 'Attend', [Number(idIn.value), codeIn.value.trim()]); codeIn.value = ''; return t('tx_sent') })),
      await myBadges(),
      await realmCard('meetup'),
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
      msg('※ 렐름의 닉네임은 members.UpdateProfile 로 따로 바꿉니다 · On-chain nickname changes via members.UpdateProfile')), await myBadges()]
  },

  async admin() {
    if (me?.role !== 'admin') return [msg('403', 'bad')]
    const v = [scene('gear', t('tab_admin'), t('admin_sub'))]
    try {
      const s = await api('/api/admin/status')
      const row = (k, x) => el('tr', {}, el('td', {}, k), el('td', {}, typeof x === 'string' ? x : JSON.stringify(x)))
      v.push(card('상태판', el('table', {}, row('렐름', s.realms), row('인덱서', s.indexer), row('거래소 거래량 대회', s.cexVolumeContest), row('외부 데이터', s.sources), row('DB 테이블', s.dbTables.join(', ')), row('Secret', s.secrets.map((x) => `${x.name}: ${x.set ? '설정됨' : '없음'}`).join(', ')))))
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
    v.push(card('홈에 보여 줄 공식 X 글 (수집하지 않고 관리자가 고름)', tw,
      actionButton('저장', async () => { const r = await api('/api/admin/featured-tweets', { method: 'POST', body: { urls: tw.value.split(/\s+/).filter(Boolean) } }); return `${r.urls.length}개 저장` }, '')))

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
  const box = el('div')
  box.append(actionButton(t('register'), async () => {
    const n = await api('/api/wallet/nonce', { method: 'POST' })
    await callRealm('members', 'Register', n.args)
    box.dataset.nonce = n.nonce
    return t('tx_sent') + ' → ' + t('verify')
  }), actionButton(t('verify'), async () => {
    const addr = walletAddr || (await connectWallet())
    me = (await api('/api/wallet/verify', { method: 'POST', body: { address: addr } })).user
    return `${t('connected')}: ${me.wallet}`
  }, ''))
  return box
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
  if (!views[current]) current = 'home'
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === current))
  const view = $('#view')
  view.replaceChildren(msg('…'))
  const parts = await views[current]()
  view.replaceChildren(...[].concat(parts))
}

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => { current = b.dataset.tab; location.hash = current; render() }))
$('#lang').addEventListener('click', () => { lang = lang === 'ko' ? 'en' : 'ko'; store.set('rs_lang', lang); render() })
window.addEventListener('hashchange', () => { current = location.hash.slice(1); render() })

;(async () => {
  try { cfg = await api('/api/config') } catch { cfg = { deployed: false, chainId: 'onyx-1' } }
  if (token) { try { me = (await api('/api/me')).user } catch { token = ''; store.del('rs_token') } }
  render()
})()
