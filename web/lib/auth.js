// 회원가입·로그인·복구 코드 (예전 auth.js / account.js 로직을 새로 작성)
const crypto = require('crypto')

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex')
  return `${salt}:${crypto.scryptSync(String(pw), salt, 64).toString('hex')}`
}
function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(':')) return false
  const [salt, h] = stored.split(':')
  const test = crypto.scryptSync(String(pw), salt, 64)
  const buf = Buffer.from(h, 'hex')
  return buf.length === test.length && crypto.timingSafeEqual(buf, test)
}

// 토큰: "<uid>.<만료>.<HMAC>" — 서명 키는 서버 Secret(APP_SECRET)에만 둔다 (DB에 두지 않음)
function signToken(uid, secret, days = 30) {
  const payload = `${uid}.${Date.now() + days * 86400_000}`
  return `${payload}.${crypto.createHmac('sha256', secret).update(payload).digest('hex')}`
}
function readToken(token, secret) {
  const parts = String(token || '').split('.')
  if (parts.length !== 3) return null
  const [uid, exp, sig] = parts
  const want = crypto.createHmac('sha256', secret).update(`${uid}.${exp}`).digest('hex')
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null
  if (Number(exp) < Date.now()) return null
  return Number(uid)
}

// 복구 코드: XXXX-XXXX-XXXX-XXXX (헷갈리는 글자 제외), 해시만 저장
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function newRecoveryCode() {
  const b = crypto.randomBytes(16)
  let s = ''
  for (let i = 0; i < 16; i++) s += ABC[b[i] % ABC.length]
  return s.match(/.{4}/g).join('-')
}
const recoveryHash = (code) => crypto.createHash('sha256').update(String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex')

// 지갑 연결용 1회용 문구 (렐름 members.Register 의 nonce 규칙: 영문·숫자·하이픈 6~64자)
const newWalletNonce = () => 'rs-' + crypto.randomBytes(9).toString('base64url').replace(/[^A-Za-z0-9]/g, 'x')

// 닉네임: 렐름 규칙과 같게 + 운영진·공식 사칭 차단
const BLOCK_NICK = ['공식', '관리자', '운영자', '운영진', 'admin', 'official', 'moderator', 'staff', 'gnoland', '그노랜드공식']
function checkNickname(raw) {
  const nick = String(raw || '').trim()
  const n = [...nick].length
  if (n < 2 || n > 20) return { error: '닉네임은 2~20자로 입력하세요' }
  if (/[\[\]()<>`*#|\\!_~\s]/.test(nick)) return { error: '닉네임에는 띄어쓰기와 특수문자를 쓸 수 없습니다' }
  const norm = nick.toLowerCase()
  if (BLOCK_NICK.some((b) => norm.includes(b))) return { error: '운영진·공식 계정으로 오해될 수 있는 닉네임은 쓸 수 없습니다' }
  return { nick }
}
const USER_RE = /^[a-z0-9_]{4,20}$/i
const TG_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/
const GNO_ADDR_RE = /^g1[02-9ac-hj-np-z]{38}$/

// 로그인 실패 잠금(10회 / 10분)은 서버리스에서도 유지되도록 server.js 에서 DB 로 센다.

module.exports = { hashPassword, verifyPassword, signToken, readToken, newRecoveryCode, recoveryHash, newWalletNonce, checkNickname, USER_RE, TG_RE, GNO_ADDR_RE }
