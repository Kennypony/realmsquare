# 배포 순서 (사용자가 직접 서명)

이 문서는 명령어만 안내합니다. 서명·전송은 본인 지갑으로 직접 하세요.
개인키·시드 문구를 누구에게도(이 사이트·운영진·AI 포함) 보여 주지 마세요.

네트워크: **Onyx 테스트넷** · chain id `onyx-1` · RPC `https://rpc.onyx.testnets.gno.land:443`
테스트 GNOT: https://faucet.gno.land

> 내 지갑 주소로 미리 채워 둔 순서는 [MY-DEPLOY.md](MY-DEPLOY.md) 에 있습니다.

## 1. 배포본 만들기
```bash
./deploy/prepare.sh g1내지갑주소
```
`deploy/out/` 에 렐름 4개가 `gno.land/r/<내 주소>/realmsquare/...` 경로로 바뀌어 생깁니다. 내 주소 이름공간은 따로 등록할 필요가 없습니다.

## 2-A. gnokey 로 올리기 (터미널)
gnokey 설치는 공식 문서(https://docs.gno.land)의 설치 안내를 따르세요. Go 1.25.9 이상이 필요합니다.
키는 `gnokey add 내키이름 --recover` 로 **본인 컴퓨터에서** 등록합니다.

순서가 중요합니다. **members 를 먼저** 올리세요. 나머지 3개가 members 를 불러 씁니다.
```bash
ADDR=g1내지갑주소
for PKG in members quest contest meetup; do
  gnokey maketx addpkg \
    -pkgpath "gno.land/r/$ADDR/realmsquare/$PKG" \
    -pkgdir "deploy/out/$PKG" \
    -gas-fee 10000000ugnot -gas-wanted 50000000 \
    -chainid onyx-1 -broadcast \
    -remote https://rpc.onyx.testnets.gno.land:443 \
    내키이름
  sleep 10   # 앞 패키지가 체인에서 켜질 시간을 줌
done
```
- "out of gas" 오류: `-gas-wanted` 를 늘리세요.
- 저장 보증금(storage deposit) 오류: `-max-deposit 10000000ugnot` 를 붙이세요.
- 패키지가 "Not Yet Enabled" 로 보이면 https://gpas.latest.testnets.gno.land 에서 이유를 확인하세요. 배포는 마감 며칠 전에 미리 해 두는 게 안전합니다.

## 2-B. 브라우저로 올리기 (Playground + Adena)
https://play.gno.land 에서 `deploy/out/<패키지>/` 파일을 붙여 넣고 Deploy → 네트워크 Onyx 선택 → 경로를 `gno.land/r/<내 주소>/realmsquare/<패키지>` 로 맞춘 뒤 Adena 로 서명합니다. 이것도 members 부터 합니다.

## 3. 확인
- 화면: `https://latest.testnets.gno.land/r/<내 주소>/realmsquare/members` (quest·contest·meetup 도 같은 형식)
- 배포한 지갑이 자동으로 관리자입니다 (렐름 init 에서 배포자 주소 등록).

## 4. 첫 관리자 작업 (지갑으로 직접 서명, 필요할 때만)
```bash
# 대회 만들기: 제목, 점수 규칙 설명, 시작·끝 (unix 초)
gnokey maketx call -pkgpath "gno.land/r/$ADDR/realmsquare/contest" -func Create \
  -args "1회 렐름 스퀘어 활동 대회" -args "출석·활동일 중심, 거래량은 보조(하루 상한)" -args 1766000000 -args 1766600000 \
  -gas-fee 1000000ugnot -gas-wanted 20000000 -chainid onyx-1 -broadcast -remote https://rpc.onyx.testnets.gno.land:443 내키이름
# 대회 열기
gnokey maketx call ... -func SetStatus -args 1 -args live ...
# 밋업 행사 만들기: 마지막 인자는 사이트 관리자 탭 "밋업 1회용 코드 만들기"가 준 해시 목록
gnokey maketx call ... -pkgpath "gno.land/r/$ADDR/realmsquare/meetup" -func CreateEvent -args "서울 밋업" -args "강남" -args "2026-12-20" -args "<해시,해시,...>" ...
```
대회가 끝나면: 사이트 관리자 탭에서 점수 재계산 → 결과 문자열 만들기 → `SetStatus(id,"ended")` → `PublishResult(id,"<결과 문자열>")` 를 직접 서명합니다.
**보상 송금은 서버가 하지 않습니다.** 보상 재원은 아직 미정이며, 정해지면 관리자가 직접 지갑으로 보냅니다.

## 5. 웹사이트를 Vercel 에 올리기 (처음 하는 분 기준)

Vercel 은 서버를 빌리지 않아도 사이트를 올려 주는 무료 서비스입니다. 대신 파일을 저장해 둘 디스크가 없어서, 회원 정보는 **Turso**(무료 온라인 DB)에 저장합니다.
가입과 약관 동의, 값 입력은 모두 직접 하셔야 합니다. 비밀값은 Vercel 화면에만 넣고, 채팅이나 저장소에 올리지 마세요.

### 5-1. Turso 데이터베이스 만들기 (약 5분)
1. https://turso.tech 에 들어가 GitHub 계정으로 가입합니다. 무료 요금제면 충분합니다.
2. 대시보드에서 **Create Database** → 이름 `realmsquare` → 지역은 가까운 곳(예: Tokyo) → 만들기.
3. 만든 DB 화면에서 두 가지를 복사해 메모장에 잠깐 둡니다.
   - **Database URL**: `libsql://realmsquare-....turso.io` 형태
   - **Token**: Create Token(또는 Generate Token) 버튼으로 만든 긴 문자열. 이건 비밀번호와 같으니 남에게 보여 주지 마세요.
   테이블은 사이트가 처음 켜질 때 자동으로 만들어집니다.

### 5-2. 코드를 GitHub 저장소에 올리기
Vercel 은 GitHub 저장소에서 코드를 가져갑니다. 해커톤 제출에는 공개 저장소가 필요할 가능성이 높습니다.
저장소 만들기와 올리기는 말씀해 주시면 대신 해 드릴 수 있습니다. 어느 GitHub 계정에 올릴지만 정해 주세요.

### 5-3. Vercel 프로젝트 만들기
1. https://vercel.com 에 GitHub 계정으로 가입합니다 (무료 Hobby 요금제).
2. **Add New… → Project** → 저장소 목록에서 렐름 스퀘어 저장소 **Import**.
3. 설정 화면에서
   - **Project Name**: `realmsquare` (이러면 주소가 `realmsquare.vercel.app` 이 됩니다. 이미 누가 쓰는 이름이면 Vercel 이 알려 주니 다른 이름으로 바꾸세요)
   - **Root Directory**: `web` 을 고릅니다 (중요).
   - **Framework Preset**: `Other`
4. **Environment Variables** 칸에 아래를 하나씩 넣습니다 (이름은 정확히 그대로).

   | 이름 | 넣을 값 |
   |---|---|
   | `APP_SECRET` | 아무도 모르는 긴 무작위 문자열 40자 이상 (비밀번호 생성기로 만들면 편합니다) |
   | `TURSO_DATABASE_URL` | 5-1 에서 복사한 Database URL |
   | `TURSO_AUTH_TOKEN` | 5-1 에서 복사한 Token |
   | `ADMIN_USERS` | 사이트에서 쓸 내 관리자 아이디 (예: `chan01`). 이 아이디로 가입하면 관리자 탭이 보입니다 |
   | `GNO_NAMESPACE` | `g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09` (렐름 4개를 12/12 에 올렸으니 처음부터 넣습니다) |

5. **Deploy** 를 누릅니다. 1~2분 뒤 `https://<프로젝트이름>.vercel.app` 주소가 생깁니다.
6. 확인: 그 주소를 열어 맨 위 "비공식 팬 커뮤니티" 띠가 보이고, `…vercel.app/api/config` 를 열었을 때 글자가 나오면 정상입니다. "서버 설정이 끝나지 않았습니다" 가 나오면 환경변수 이름을 다시 확인하세요.
7. 나중에 환경변수를 바꾸면 **Deployments → 맨 위 배포의 ⋯ → Redeploy** 를 해야 반영됩니다 (렐름 배포 후 `GNO_NAMESPACE` 를 넣을 때도 마찬가지).

### 5-4. 사이트 주소
도메인은 사지 않고 Vercel 이 무료로 주는 `https://<프로젝트이름>.vercel.app` 주소를 그대로 씁니다. 해커톤 제출란에도 이 주소를 적으면 됩니다.
- 주소 앞부분을 바꾸고 싶으면 Vercel 프로젝트 → **Settings → General → Project Name** 을 바꾸거나, **Settings → Domains** 에서 `원하는이름.vercel.app` 을 추가합니다 (이미 누가 쓰는 이름이면 안 됩니다). 예: `realmsquare.vercel.app`
- 무료 주소에도 https 가 자동으로 붙습니다.

#### (선택) 나중에 내 도메인을 사면
1. Vercel 프로젝트 → **Settings → Domains** → 산 도메인 입력 → **Add**. Vercel 이 DNS 에 넣을 **레코드 종류·호스트·값**을 보여 줍니다.
2. 도메인을 산 곳(가비아 등)의 DNS 설정 화면에서 그 값대로 넣습니다. 보통은
   - 타입 `A`, 호스트 `@`, 값 `76.76.21.21`
   - 타입 `CNAME`, 호스트 `www`, 값 `cname.vercel-dns.com.`
   Vercel 화면의 값이 이와 다르면 Vercel 화면 값을 따릅니다. 같은 호스트(`@`, `www`)에 예전 레코드가 있으면 지웁니다.
3. 몇 분에서 길게는 하루 뒤 Vercel Domains 화면에 **Valid Configuration** 이 뜨면 끝입니다.

### 내 컴퓨터에서 돌려 보기 (선택)
```bash
cd web
npm test                                   # 테스트 21개
APP_SECRET=아무거나 npm start              # Turso 변수가 없으면 web/data/ 의 SQLite 파일 사용
```
