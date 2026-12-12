#!/usr/bin/env bash
# 렐름 스퀘어 렐름 4개를 Onyx 테스트넷에 올립니다. 서명은 내 컴퓨터의 gnokey 로 직접 합니다.
# 사용법: bash deploy.sh <gnokey 키 이름>     예) bash deploy.sh realmsquare
set -e
KEY="${1:?키 이름을 같이 적어 주세요. 예) bash deploy.sh realmsquare}"
ADDR=g1ldzsl82l0tfe2gd6j2gzc9tse5t66hr476ns09
cd "$(dirname "$0")"
command -v gnokey >/dev/null || { echo "gnokey 를 찾을 수 없습니다. export PATH=\"\$HOME/.gno/bin:\$PATH\" 를 먼저 실행하세요."; exit 1; }
if ! gnokey list | grep -F "$KEY" | grep -qF "$ADDR"; then
  echo "키 '$KEY' 의 주소가 배포 지갑($ADDR)과 다르거나, 그런 키가 없습니다. gnokey list 로 확인해 주세요."
  exit 1
fi
for PKG in members quest contest meetup; do
  echo
  echo "== $PKG 올리는 중 (gnokey 비밀번호를 물으면 입력하세요)"
  gnokey maketx addpkg \
    -pkgpath "gno.land/r/$ADDR/realmsquare/$PKG" \
    -pkgdir "./$PKG" \
    -gas-fee 100000ugnot -gas-wanted 100000000 \
    -max-deposit 20000000ugnot \
    -chainid onyx-1 -broadcast \
    -remote https://rpc.onyx.testnets.gno.land:443 \
    "$KEY"
  echo "== $PKG 완료. 다음 것을 올리기 전에 10초 기다립니다."
  sleep 10
done
echo
echo "끝났습니다. 아래 주소를 열어 확인하세요."
for PKG in members quest contest meetup; do echo "  https://latest.testnets.gno.land/r/$ADDR/realmsquare/$PKG"; done
