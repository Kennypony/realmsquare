// tx-indexer GraphQL 조회 (선택 기능, 기본 꺼짐).
// ⚠️ Onyx 인덱서 주소와 필터 문법은 2026-12-12 기준 실제 호출로 확인하지 못했다.
//    ACTIVITY_INDEXER 를 설정하고 관리자 상태판에서 "정상"이 뜨는지 먼저 확인할 것.
const { getJson } = require('./http')

const TX_QUERY = `query($caller: String!) {
  getTransactions(where: { success: { eq: true }, messages: { value: { MsgCall: { caller: { eq: $caller } } } } }) {
    hash
    block_height
    success
    messages { value { __typename ... on MsgCall { caller pkg_path func } } }
  }
}`

async function gql(url, query, variables, fetcher = getJson) {
  const j = await fetcher(url, { method: 'POST', body: JSON.stringify({ query, variables }), headers: { 'content-type': 'application/json' }, timeout: 15000 })
  if (j.errors?.length) throw new Error(j.errors[0].message)
  return j.data
}

// heightToTime: async (height) => unix seconds (RPC /block 로 구함, 캐시)
async function txsOf(url, caller, { fromSec, toSec, heightToTime, fetcher } = {}) {
  const data = await gql(url, TX_QUERY, { caller }, fetcher)
  const out = []
  for (const t of data?.getTransactions || []) {
    const time = await heightToTime(t.block_height)
    if (time < fromSec || time > toSec) continue
    for (const m of t.messages || []) {
      const v = m.value || {}
      if (v.__typename !== 'MsgCall' || v.caller !== caller) continue
      out.push({ time, success: t.success !== false, pkgPath: v.pkg_path, func: v.func })
    }
  }
  return out
}

function blockTimeCache(rpc, fetcher = getJson) {
  const cache = new Map()
  return async (h) => {
    if (cache.has(h)) return cache.get(h)
    const j = await fetcher(`${rpc.replace(/\/$/, '')}/block?height=${Number(h)}`)
    const t = Math.floor(Date.parse(j?.result?.block?.header?.time) / 1000)
    if (!Number.isFinite(t)) throw new Error('block time missing')
    cache.set(h, t)
    return t
  }
}

module.exports = { gql, txsOf, blockTimeCache, TX_QUERY }
