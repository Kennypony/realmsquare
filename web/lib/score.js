// 대회 점수 (사용자 답이 오기 전 기본값 — 활동 중심, 거래량은 하루 상한을 둔 보조 지표)
//   출석일 × 10  (우리 quest 렐름 기록 — 누구나 검증 가능)
// + 활동일 × 5   (인덱서: 거래가 성공한 날짜 수, KST)
// + 서로 다른 realm 사용 수 × 5 (최대 20개)
// + 순거래량: 하루 순거래량(USD) 0.1점/$, 하루 최대 10점 — 같은 풀에서 사고팔기는 상쇄됨
// 거래량만으로 순위를 매기지 않는다.
const DEFAULT_RULE = { checkIn: 10, activeDay: 5, realm: 5, realmMax: 20, volPerUsd: 0.1, volDailyCap: 10, flagTxPerDay: 100 }

const kstDay = (unixSec) => Math.floor((unixSec + 9 * 3600) / 86400)

// txs: [{ time (unix sec), success, pkgPath, swap?: { pool, usdIn, usdOut } }]
function scoreAddress({ checkInDays = 0, txs = [] }, rule = DEFAULT_RULE) {
  const days = new Set()
  const realms = new Set()
  const perDay = new Map() // day -> { count, pools: Map(pool -> net usd) }
  for (const t of txs) {
    if (!t.success) continue
    const d = kstDay(t.time)
    days.add(d)
    if (t.pkgPath) realms.add(t.pkgPath)
    const pd = perDay.get(d) || { count: 0, pools: new Map() }
    pd.count++
    if (t.swap) {
      const net = (pd.pools.get(t.swap.pool) || 0) + (Number(t.swap.usdIn) || 0) - (Number(t.swap.usdOut) || 0)
      pd.pools.set(t.swap.pool, net)
    }
    perDay.set(d, pd)
  }
  let volPts = 0
  let netVolume = 0
  const flags = []
  for (const [, pd] of perDay) {
    let dayNet = 0
    for (const v of pd.pools.values()) dayNet += Math.abs(v)
    netVolume += dayNet
    volPts += Math.min(dayNet * rule.volPerUsd, rule.volDailyCap)
    if (pd.count > rule.flagTxPerDay) flags.push('하루 거래 수가 많음 — 관리자 검토')
  }
  const realmCount = Math.min(realms.size, rule.realmMax)
  const detail = { checkInDays, activeDays: days.size, realms: realmCount, netVolumeUsd: round(netVolume), volumePoints: round(volPts) }
  const score = round(checkInDays * rule.checkIn + days.size * rule.activeDay + realmCount * rule.realm + volPts)
  return { score, detail, flags: [...new Set(flags)] }
}

// 같은 자금원에서 시작한 새 주소가 여러 개면 표시 (fundedBy: address -> funder)
function sameFunderFlags(fundedBy, min = 3) {
  const groups = new Map()
  for (const [addr, f] of Object.entries(fundedBy || {})) {
    if (!f) continue
    groups.set(f, [...(groups.get(f) || []), addr])
  }
  const flagged = {}
  for (const [f, list] of groups) if (list.length >= min) for (const a of list) flagged[a] = `같은 자금원(${f.slice(0, 8)}…)에서 받은 주소 ${list.length}개 — 관리자 검토`
  return flagged
}

function rank(rows) {
  return [...rows].sort((a, b) => b.score - a.score || a.address.localeCompare(b.address)).map((r, i) => ({ ...r, rank: i + 1 }))
}

// 렐름 contest.PublishResult 에 넣을 문자열: "addr:score,addr:score"
function rankingArg(rows, excluded = new Set(), limit = 100) {
  return rank(rows).filter((r) => !excluded.has(r.address)).slice(0, limit).map((r) => `${r.address}:${r.score}`).join(',')
}

const round = (n) => Math.round(n * 100) / 100

module.exports = { DEFAULT_RULE, kstDay, scoreAddress, sameFunderFlags, rank, rankingArg }
