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

module.exports = { gnotPrice, exchangeTickers, koreanListings, gnoswapTvl, EXCHANGES }
