# 내 지갑으로 렐름 올리기 (렐름 스퀘어)

배포 지갑: `g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09`
네트워크: **Onyx 테스트넷** · chain id `onyx-1`

서명은 모두 본인 Adena 지갑(또는 본인 컴퓨터의 gnokey)으로 직접 합니다.
시드 문구·개인키는 누구에게도(이 사이트, 운영진, AI 포함) 보여 주지 마세요.

## 올릴 것 4개 — 반드시 이 순서로
나머지 3개가 members 를 불러 쓰기 때문에 **members 가 맨 먼저** 올라가 있어야 합니다.

| 순서 | 패키지 경로 | 파일 (이 폴더 기준) |
|---|---|---|
| 1 | `gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/members` | `deploy/out/members/` |
| 2 | `gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/quest` | `deploy/out/quest/` |
| 3 | `gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/contest` | `deploy/out/contest/` |
| 4 | `gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/meetup` | `deploy/out/meetup/` |

`deploy/out/` 의 파일은 이미 이 지갑 주소로 경로를 바꿔 둔 것입니다. 테스트와 검사도 통과했습니다.
각 폴더에는 `.gno` 파일 1개와 `gnomod.toml` 1개가 있습니다.
`gnomod.toml` 은 두 줄뿐이라 여기 적어 둡니다 (members 예시, 나머지는 끝 단어만 다름):
```toml
module = "gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/members"
gno = "0.9"
```

## 방법 A. gnokey 로 한 번에 올리기 (추천)
Playground(play.gno.land)는 Adena 를 설치해도 "Install Adena Wallet" 만 계속 뜨는 경우가 있어서, 확실한 gnokey 방법을 기본으로 씁니다.
gnokey 는 윈도우용 파일이 없어서 **우분투 미니 PC** 나 **윈도우의 WSL(우분투)** 에서 실행합니다. 둘 중 편한 곳 하나만 하면 됩니다.

### 1) (윈도우만) WSL 켜기 — 미니 PC 면 건너뜀
1. 시작 메뉴에서 "PowerShell" 을 **오른쪽 클릭 → 관리자 권한으로 실행**.
2. `wsl --install` 입력 → 끝나면 컴퓨터 재시작.
3. 재시작 후 뜨는 "Ubuntu" 창에서 사용자 이름과 비밀번호를 정합니다. (이후 명령은 모두 이 Ubuntu 창에 입력)

### 2) gnokey 설치
```bash
curl -fsSL https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh | sh
export PATH="$HOME/.gno/bin:$PATH"
echo 'export PATH="$HOME/.gno/bin:$PATH"' >> ~/.bashrc
gnokey --help
```
마지막 줄에서 사용법이 출력되면 설치된 것입니다.

### 3) 내 지갑 키 등록 (시드 문구는 이 창에만)
```bash
gnokey add realmsquare --recover
```
- 시드 문구(12/24 단어)를 **이 터미널에만** 입력합니다. 채팅·웹사이트에는 절대 붙여 넣지 마세요.
- gnokey 용 비밀번호를 새로 정합니다 (배포할 때 물어봅니다).
- `gnokey list` 에 `g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09` 가 보이면 맞습니다.

### 4) 배포 꾸러미로 4개 올리기
`deploy/realmsquare-deploy.zip` 를 받아 압축을 풉니다. 4개 폴더와 `deploy.sh` 가 들어 있습니다.
- 미니 PC: 받은 폴더에서 바로 실행.
- WSL: 윈도우 "다운로드" 폴더는 Ubuntu 에서 `/mnt/c/Users/윈도우사용자이름/Downloads` 입니다.
```bash
cd /mnt/c/Users/윈도우사용자이름/Downloads/realmsquare-deploy   # 미니 PC 면 압축 푼 폴더로
bash deploy.sh realmsquare
```
- members → quest → contest → meetup 순서로 올라가고, 하나마다 gnokey 비밀번호를 물어봅니다.
- 스크립트는 키 주소가 배포 지갑과 다르면 아무것도 보내지 않고 멈춥니다.
- 수수료 설정은 패키지마다 `-gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 20000000ugnot` 입니다.
  Onyx 수수료는 "가스 1,000 당 1ugnot" 이라 수수료는 패키지당 0.1 GNOT, 저장 보증금은 최대 20 GNOT 입니다. 지갑에 300 GNOT 가 있으니 충분합니다.

꾸러미 없이 직접 하려면 이 폴더(`gno-korea-hub`)에서:
```bash
ADDR=g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09
for PKG in members quest contest meetup; do
  gnokey maketx addpkg \
    -pkgpath "gno.land/r/$ADDR/realmsquare/$PKG" \
    -pkgdir "deploy/out/$PKG" \
    -gas-fee 100000ugnot -gas-wanted 100000000 \
    -max-deposit 20000000ugnot \
    -chainid onyx-1 -broadcast \
    -remote https://rpc.onyx.testnets.gno.land:443 \
    realmsquare
  sleep 10
done
```

### 오류가 나면
- "out of gas" → `-gas-wanted` 를 200000000 으로, `-gas-fee` 를 200000ugnot 으로 올립니다.
- 보증금(storage deposit) 부족 → `-max-deposit` 을 50000000ugnot 으로 올립니다.
- "insufficient fee" → `-gas-fee` 를 올립니다 (가스 1,000 당 1ugnot 이상).
- 같은 경로가 "이미 있음" → 그 패키지는 이미 올라간 것이니 다음 것으로 넘어갑니다. (deploy.sh 는 오류에서 멈추니, 남은 패키지만 위 반복문에서 골라 실행하세요.)

## 방법 B. 브라우저 Playground (안 될 수 있음)
1. 크롬에 Adena 를 열고 배포 지갑, 테스트넷이 선택돼 있는지 확인합니다.
2. https://play.gno.land 에서 기본 파일을 지우고 `members.gno` 와 `gnomod.toml` 을 붙여 넣습니다.
3. **Deploy** → Onyx 선택 → 패키지 경로에 위 표 1번 경로 → Adena 창에서 직접 승인.
4. quest → contest → meetup 순서로 반복합니다.

Adena 가 설치돼 있어도 "Install Adena Wallet" 만 뜨면, 설정으로는 고쳐지지 않는 Playground 쪽 문제로 보고 방법 A 를 쓰세요.

## 확인
- https://latest.testnets.gno.land/r/g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09/realmsquare/members
- 끝의 `members` 를 `quest`, `contest`, `meetup` 으로 바꿔 각각 열어 봅니다. 맨 위에 "Realm Square (렐름 스퀘어)" 제목이 나오면 성공입니다.
- 배포한 이 지갑이 자동으로 4개 렐름의 관리자가 됩니다.
- 화면이 "Not Yet Enabled" 등으로 안 열리면 https://gpas.latest.testnets.gno.land 에서 이유를 확인하세요.

## 올린 다음
1. Vercel 환경변수 `GNO_NAMESPACE` 에 `g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09` 를 넣고 **Redeploy** (DEPLOY.md 5-3).
2. 사이트 아이디로 가입할 때 쓸 관리자 아이디를 `ADMIN_USERS` 에 넣습니다 (지갑 주소가 아니라 사이트 아이디).
3. 첫 대회를 열 때 (gnokey 예시, 12/14 00:00 ~ 12/31 23:59 한국 시간):

```bash
ADDR=g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09
gnokey maketx call -pkgpath "gno.land/r/$ADDR/realmsquare/contest" -func Create \
  -args "1회 렐름 스퀘어 활동 대회" -args "출석·활동일 중심, 거래량은 보조(하루 상한)" \
  -args 1797174000 -args 1798729140 \
  -gas-fee 100000ugnot -gas-wanted 30000000 -chainid onyx-1 -broadcast \
  -remote https://rpc.onyx.testnets.gno.land:443 realmsquare
gnokey maketx call -pkgpath "gno.land/r/$ADDR/realmsquare/contest" -func SetStatus \
  -args 1 -args live \
  -gas-fee 100000ugnot -gas-wanted 30000000 -chainid onyx-1 -broadcast \
  -remote https://rpc.onyx.testnets.gno.land:443 realmsquare
```
보상은 아직 미정이라 `SetReward` 는 정해진 뒤에 합니다. 보상 송금도 서버가 하지 않고 직접 지갑으로 보냅니다.
