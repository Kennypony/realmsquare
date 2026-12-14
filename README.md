# Realm Square · 렐름 스퀘어

> 렐름 스퀘어는 비공식 팬 커뮤니티입니다.
> Realm Square is an unofficial fan community.

그노랜드(gno.land) 한국 커뮤니티를 위한 팬 허브입니다. 회원 등록·출석·커뮤니티 대회·오프라인 밋업 배지를 **Gno 렐름 4개**에 온체인으로 기록하고, 가벼운 웹사이트가 그 기록과 공개 시세 정보를 한 화면에 보여 줍니다. Gnome Tavern 해커톤 제출작입니다.

A fan hub for the Korean gno.land community. Membership, daily check-ins, community contests and meetup badges live on-chain in **four Gno realms**, and a light web app shows them next to public market data. Built for the Gnome Tavern hackathon.

## 바로 보기 / Live
- 사이트 / Site: https://realmsquare.vercel.app
- 데모 영상 / Demo video (70 s): https://youtu.be/WTv1L9hB9BE · 원본과 자막 / source & subtitles: [`video/`](video/)
- Onyx 테스트넷 렐름 4개 (2026-12-14 승인, 가동 중 / approved and live):
  [members](https://onyx.testnets.gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/members) ·
  [quest](https://onyx.testnets.gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/quest) ·
  [contest](https://onyx.testnets.gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/contest) ·
  [meetup](https://onyx.testnets.gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/meetup)

## 구성 / Architecture
```
브라우저 (Adena 지갑 서명) ──MsgCall──▶ Gno 렐름 4개 (Onyx 테스트넷)
      │                                     ▲
      └──▶ Vercel 함수 (읽기 전용) ──qeval/qrender┘
                 ├──▶ Turso (회원·캐시 DB)
                 └──▶ 공개 시세 API (DefiLlama·CoinGecko·KuCoin·MEXC·Kraken·Upbit·Bithumb)
```
| 렐름 / Realm | 하는 일 / What it does |
|---|---|
| `members` | 닉네임과 1회용 문구로 회원 등록, 프로필 수정, 회원 목록 Render |
| `quest` | 하루 한 번 출석(KST), 연속 출석 기록, 관리자 확인형 퀘스트 보드 |
| `contest` | 대회 생성·참가·상태 관리, 부정 참가 제외, 결과 확정(최대 100명), 🥇🥈🥉 결과 Render |
| `meetup` | 행사 생성, 현장 코드(해시만 저장)로 출석 배지 발급 |

## 설계 원칙 / Principles
- **사이트는 지갑을 만들거나 키를 받지 않습니다.** Adena 확장 프로그램 연결 가이드만 제공합니다. / The site never creates wallets or handles keys.
- **대회 점수는 검증 가능한 온체인 활동 중심**: 출석일×10 + 활동일×5 + 사용한 realm 수×5(최대 20) + 순거래량 보조점(하루 최대 10). 같은 풀 사고팔기는 상쇄, 거래가 과도한 주소는 검토 표시. 거래소 거래량 대회는 기본 꺼짐. / Activity-first scoring, wash trading cancels out, CEX volume contest off by default.
- **서버는 보상을 송금하지 않습니다.** 결과 확정과 송금은 관리자가 지갑으로 직접 합니다. 보상: 커뮤니티 이벤트 보상, 현재 미정. / The server never sends rewards.
- 데이터를 못 가져오면 숫자를 지어내지 않고 "데이터 없음"으로 표시합니다. / No fake numbers.
- X(트위터)는 긁어 오지 않습니다. 관리자가 고른 @_gnoland 글 주소를 X 공식 oEmbed 로 읽어 최신순 카드로 보여 주고, X 위젯이 열리면 실제 게시물로 바꿉니다. 공식 블로그는 온체인 렐름 `r/gnoland/blog` 를 RPC 로, 개발 소식은 GitHub 가 공개한 gnolang/gno 릴리스 Atom 피드를 읽습니다. 홈 그래프(GNOT 가격·GnoSwap TVL)는 DefiLlama 공개 API, 최근 블록은 gno.land RPC 에서 읽기 전용으로 가져옵니다.
- 공식 채널 주소는 gno.land 공식 링크 페이지(`r/gnoland/pages:p/links`)에 실린 것만 씁니다.
- 비밀번호는 scrypt 해시, 로그인 토큰 서명 키는 서버 Secret 에만, 로그인 10회 실패 시 10분 잠금, 복구 코드는 해시만 저장.

## 실행 / Run
```bash
# 렐름 테스트 (gno v1.8.1, 오프라인)
cd realms && gno test ./members ./quest ./contest ./meetup
# 웹 (Node 22, 의존성 없음) — 로컬은 SQLite 파일, Vercel 에서는 Turso(무료 외부 DB)
cd web && npm test && APP_SECRET=<긴 무작위 값> npm start
```
호스팅: Vercel 서버리스 (`web/vercel.json`, `web/api/index.js`). 데이터는 Turso 에 저장합니다.
배포: [deploy/DEPLOY.md](deploy/DEPLOY.md) — 렐름은 `./deploy/prepare.sh g1<주소>` 로 경로를 바꾼 뒤 gnokey 또는 Playground 로 직접 서명하고, 웹은 Vercel + Turso 에 올리고 Vercel 무료 주소(예: `realmsquare.vercel.app`)를 씁니다.

## 지갑 연결 흐름 / Wallet linking
1. 로그인 → 서버가 1회용 문구 발급
2. Adena 로 `members.Register(닉네임, 문구)` 서명
3. 서버가 `members.NonceOf(주소)` 를 읽어 문구가 같으면 계정과 지갑을 연결

Adena 모바일 앱은 아직 출시 전이라 PC(Chrome·Firefox)에서 연결하도록 안내합니다.

## 알려진 한계 / Known limits
- Onyx 인덱서 주소·쿼리 형식은 실제 호출로 확인하지 못해 기본 꺼짐입니다. 꺼져 있으면 대회 점수는 출석일만 반영됩니다.
- 거래소별 GNOT 거래쌍·API 응답 형식은 실제 호출로 확인하지 못했습니다. 실패하면 "데이터 없음"으로 나옵니다.

---
Realm Square is a fan project and is not affiliated with gno.land, NewTendermint or All in Bits. MIT License.
