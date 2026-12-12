// Vercel 서버리스 함수 입구. /api/* 요청은 vercel.json 설정으로 모두 여기로 온다.
// 화면 파일(public/)은 Vercel 이 직접 내보낸다.
const DB = require('../lib/db')
const { createApp } = require('../server')

let app = null
let setupError = null
try {
  // Vercel 에서는 TURSO_DATABASE_URL·TURSO_AUTH_TOKEN 이 있어야 데이터가 남는다
  if (!process.env.TURSO_DATABASE_URL) throw new Error('TURSO_DATABASE_URL 환경변수가 없습니다 (Vercel 설정 확인)')
  app = createApp({ db: DB.open() })
} catch (e) {
  setupError = e.message
}

module.exports = async (req, res) => {
  if (!app) {
    res.statusCode = 500
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: '서버 설정이 끝나지 않았습니다: ' + setupError }))
    return
  }
  return app(req, res)
}
