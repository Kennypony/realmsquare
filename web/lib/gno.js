// gno.land RPC 조회 (읽기 전용). 서명·송금은 하지 않는다.
const { getJson } = require('./http')

async function abciQuery(rpc, path, data, fetcher = getJson) {
  const body = { jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path, data: Buffer.from(data).toString('base64') } }
  const j = await fetcher(rpc, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } })
  const r = j?.result?.response?.ResponseBase || j?.result?.response
  if (!r) throw new Error('empty RPC response')
  if (r.Error) throw new Error(String(r.Error?.value || r.Log || 'query error'))
  return r.Data ? Buffer.from(r.Data, 'base64').toString('utf8') : ''
}

// qeval 결과 문자열 예: ("rs-abc" string) / (3 int) / (true bool)
function parseQeval(out) {
  const vals = []
  const re = /\((".*?(?<!\\)"|[^\s()]+)\s+([\w.*\[\]]+)\)/g
  let m
  while ((m = re.exec(out))) {
    let v = m[1]
    if (v.startsWith('"')) v = JSON.parse(v)
    else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v)
    else if (v === 'true' || v === 'false') v = v === 'true'
    vals.push(v)
  }
  return vals
}

const q = (s) => JSON.stringify(String(s))

async function qeval(rpc, pkg, expr, fetcher) {
  return parseQeval(await abciQuery(rpc, 'vm/qeval', `${pkg}.${expr}`, fetcher))
}
const qrender = (rpc, pkg, path = '', fetcher) => abciQuery(rpc, 'vm/qrender', `${pkg}:${path}`, fetcher)

// 공식 블로그는 온체인 렐름 r/gnoland/blog 이다. Render 결과에서 글 링크를 뽑는다.
function parseBlogList(md, web = 'https://gno.land') {
  const out = []
  const seen = new Set()
  const re = /\[([^\]]{3,200})\]\((\/r\/gnoland\/blog:p\/[A-Za-z0-9_\-]+)\)/g
  let m
  while ((m = re.exec(md)) && out.length < 10) {
    if (seen.has(m[2])) continue
    seen.add(m[2])
    out.push({ title: m[1].replace(/[*_`]/g, '').trim(), url: web + m[2] })
  }
  return out
}

async function latestBlock(rpc, fetcher = getJson) {
  const j = await fetcher(rpc.replace(/\/$/, '') + '/status')
  const s = j?.result?.sync_info
  if (!s) throw new Error('no sync_info')
  return { height: Number(s.latest_block_height), time: s.latest_block_time }
}

// 최근 블록들의 시각·거래 수 (그래프용). tm2 RPC /blockchain 은 한 번에 최대 20개를 돌려준다.
async function recentBlocks(rpc, fetcher = getJson, n = 20) {
  const base = rpc.replace(/\/$/, '')
  const { height } = await latestBlock(rpc, fetcher)
  const j = await fetcher(`${base}/blockchain?minHeight=${Math.max(1, height - n + 1)}&maxHeight=${height}`)
  const metas = j?.result?.block_metas || j?.result?.block_meta || []
  const pts = metas.map((m) => ({ h: Number(m?.header?.height), t: Date.parse(m?.header?.time), v: Number(m?.header?.num_txs ?? 0) }))
    .filter((p) => Number.isFinite(p.h) && Number.isFinite(p.t)).sort((a, b) => a.h - b.h)
  if (pts.length < 2) throw new Error('blocks missing')
  const avgSec = (pts[pts.length - 1].t - pts[0].t) / 1000 / (pts.length - 1)
  return { points: pts, height, avgBlockSec: Math.round(avgSec * 10) / 10 }
}

module.exports = { abciQuery, parseQeval, qeval, qrender, parseBlogList, latestBlock, recentBlocks, q }
