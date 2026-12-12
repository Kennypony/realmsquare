// 그노랜드 대시보드 데이터. 모두 키가 필요 없는 공개 API를 서버에서 호출하고 캐시한다.
// 실패하면 숫자를 지어내지 않고 status 를 'no_data' 로 둔다.
const { getJson } = require('./http')

const ok = (data, source) => ({ status: 'ok', source, data, updatedAt: Date.now() })
const fail = (source, err) => ({ status: 'no_data', source, error: String(err?.message || err).slice(0, 120), updatedAt: Date.now() })

async function gnotPrice(fetcher = getJson) {
  try {
    const [p, c] = await Promise.all([
      fetcher('https://coins.llama.fi/prices/current/coingecko:gno-land'),
      fetcher('https://coins.llama.fi/percentage/coingecko:gno-land').catch(() => null),
    ])
    const coin = p?.coins?.['coingecko:gno-land']
    if (!coin || typeof coin.price !== 'number') throw new Error('price missing')
    const ch = c?.coins?.['coingecko:gno-land']
    return ok({ usd: coin.price, change24h: typeof ch === 'number' ? ch : null, marketCap: null, volume24h: null }, 'DefiLlama')
  } catch (e1) {
    try {
      const j = await fetcher('https://api.coingecko.com/api/v3/simple/price?ids=gno-land&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true')
      const g = j?.['gno-land']
      if (!g || typeof g.usd !== 'number') throw new Error('price missing')
      return ok({ usd: g.usd, change24h: g.usd_24h_change ?? null, marketCap: g.usd_market_cap ?? null, volume24h: g.usd_24h_vol ?? null }, 'CoinGecko')
    } catch (e2) {
      return fail('DefiLlama · CoinGecko', e2)
    }
  }
}

const EXCHANGES = [
  {
    name: 'KuCoin', pair: 'GNOT-USDT',
    url: 'https://api.kucoin.com/api/v1/market/stats?symbol=GNOT-USDT',
    parse: (j) => (j?.data?.last ? { price: Number(j.data.last), change24h: Number(j.data.changeRate) * 100, volumeQuote: Number(j.data.volValue) } : null),
  },
  {
    name: 'MEXC', pair: 'GNOTUSDT',
    url: 'https://api.mexc.com/api/v3/ticker/24hr?symbol=GNOTUSDT',
    parse: (j) => (j?.lastPrice ? { price: Number(j.lastPrice), change24h: Number(j.priceChangePercent) * 100, volumeQuote: Number(j.quoteVolume) } : null),
  },
  {
    name: 'Kraken', pair: 'GNOT/USD',
    url: 'https://api.kraken.com/0/public/Ticker?pair=GNOTUSD',
    parse: (j) => {
      const r = j?.result && Object.values(j.result)[0]
      if (!r?.c) return null
      const last = Number(r.c[0])
      const open = Number(r.o)
      return { price: last, change24h: open ? ((last - open) / open) * 100 : null, volumeQuote: Number(r.v?.[1]) * last }
    },
  },
]

async function exchangeTickers(fetcher = getJson) {
  return Promise.all(EXCHANGES.map(async (x) => {
    try {
      const d = x.parse(await fetcher(x.url))
      if (!d || !Number.isFinite(d.price)) throw new Error('pair not found')
      return { exchange: x.name, pair: x.pair, ...ok(d, x.name) }
    } catch (e) {
      return { exchange: x.name, pair: x.pair, ...fail(x.name, e) }
    }
  }))
}

// 국내 거래소: API가 "없다"고 확인해 줄 때만 '미상장', 조회 실패면 '확인 필요'
async function koreanListings(fetcher = getJson) {
  const out = []
  try {
    const all = await fetcher('https://api.upbit.com/v1/market/all')
    const listed = Array.isArray(all) && all.some((m) => /-GNOT$/.test(m.market))
    out.push({ exchange: 'Upbit', status: listed ? 'listed' : 'not_listed' })
  } catch { out.push({ exchange: 'Upbit', status: 'unknown' }) }
  try {
    const j = await fetcher('https://api.bithumb.com/public/ticker/GNOT_KRW')
    out.push({ exchange: 'Bithumb', status: j?.status === '0000' ? 'listed' : 'not_listed' })
  } catch { out.push({ exchange: 'Bithumb', status: 'unknown' }) }
  return out
}

async function gnoswapTvl(fetcher = getJson) {
  try {
    const v = await fetcher('https://api.llama.fi/tvl/gnoswap')
    if (typeof v !== 'number') throw new Error('tvl missing')
    return ok({ tvlUsd: v }, 'DefiLlama')
  } catch (e) { return fail('DefiLlama', e) }
}

// ---------- 그래프용 이력 (읽기 전용 공개 API) ----------
const toPoints = (arr) => arr.filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v)).sort((a, b) => a.t - b.t)
const DAYS = [7, 30, 90]
const pickDays = (d) => (DAYS.includes(Number(d)) ? Number(d) : 30)

async function gnotPriceHistory(fetcher = getJson, days = 30) {
  days = pickDays(days)
  try {
    const j = await fetcher(`https://coins.llama.fi/chart/coingecko:gno-land?span=${days}&period=1d`)
    const pts = toPoints((j?.coins?.['coingecko:gno-land']?.prices || []).map((p) => ({ t: Number(p.timestamp) * 1000, v: Number(p.price) })))
    if (pts.length < 2) throw new Error('history missing')
    return ok({ points: pts, unit: 'usd', days }, 'DefiLlama')
  } catch (e1) {
    try {
      const j = await fetcher(`https://api.coingecko.com/api/v3/coins/gno-land/market_chart?vs_currency=usd&days=${days}&interval=daily`)
      const pts = toPoints((j?.prices || []).map(([t, v]) => ({ t: Number(t), v: Number(v) })))
      if (pts.length < 2) throw new Error('history missing')
      return ok({ points: pts, unit: 'usd', days }, 'CoinGecko')
    } catch (e2) { return fail('DefiLlama · CoinGecko', e2) }
  }
}

async function gnoswapTvlHistory(fetcher = getJson, days = 30) {
  days = pickDays(days)
  try {
    const j = await fetcher('https://api.llama.fi/protocol/gnoswap')
    const all = toPoints((Array.isArray(j?.tvl) ? j.tvl : []).map((p) => ({ t: Number(p.date) * 1000, v: Number(p.totalLiquidityUSD) })))
    const from = Date.now() - days * 86400_000
    const pts = all.filter((p) => p.t >= from)
    if (pts.length < 2) throw new Error('history missing')
    return ok({ points: pts, unit: 'usd', days }, 'DefiLlama')
  } catch (e) { return fail('DefiLlama', e) }
}

// 공식 저장소 gnolang/gno 의 공개 릴리스 피드 (GitHub 가 제공하는 Atom). 제목·링크·날짜만 읽는다.
const RELEASES_FEED = 'https://github.com/gnolang/gno/releases.atom'
function parseReleases(xml, max = 5) {
  const out = []
  const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim()
  for (const m of String(xml || '').matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1]
    const title = dec(e.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] || '')
    const url = e.match(/<link[^>]*href="([^"]+)"/)?.[1] || ''
    const date = e.match(/<updated>([^<]+)<\/updated>/)?.[1] || ''
    if (!title || !/^https:\/\/github\.com\/gnolang\/gno\/releases\/tag\/[A-Za-z0-9._\-\/]+$/.test(url)) continue
    out.push({ title: title.slice(0, 120), url, date: Date.parse(date) || null })
    if (out.length >= max) break
  }
  return out
}
async function gnoReleases(fetcher = getJson) {
  try {
    const list = parseReleases(await fetcher(RELEASES_FEED, { as: 'text' }))
    if (!list.length) throw new Error('feed empty')
    return ok(list, 'GitHub gnolang/gno releases (Atom)')
  } catch (e) { return fail('GitHub gnolang/gno releases', e) }
}

module.exports = { gnotPrice, exchangeTickers, koreanListings, gnoswapTvl, gnotPriceHistory, gnoswapTvlHistory, parseReleases, gnoReleases, EXCHANGES }
