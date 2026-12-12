// 외부 API 호출 공통: 시간 제한 + JSON 파싱. 키가 필요한 API는 쓰지 않는다.
async function getJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(opts.timeout || 8000), headers: { accept: 'application/json', 'user-agent': 'realm-square/0.1', ...(opts.headers || {}) } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return opts.as === 'text' ? res.text() : res.json()
}
module.exports = { getJson }
