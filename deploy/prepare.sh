#!/usr/bin/env bash
# 배포 준비: 렐름 경로를 내 지갑 주소 이름공간으로 바꾼 복사본을 deploy/out/ 에 만든다.
# 이 스크립트는 서명·전송을 하지 않는다. 키도 읽지 않는다.
# 사용법: ./deploy/prepare.sh g1내지갑주소
set -euo pipefail
ADDR="${1:-}"
if [[ ! "$ADDR" =~ ^g1[02-9ac-hj-np-z]{38}$ ]]; then
  echo "지갑 주소(g1...)를 넣어 주세요. 예: ./deploy/prepare.sh g1abcd..." >&2
  exit 1
fi
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/../realms"
OUT="$HERE/out"
OLD="gno.land/r/realmsquare/"
NEW="gno.land/r/$ADDR/realmsquare/"

rm -rf -- "$HERE/out"
mkdir -p "$OUT"
for pkg in members quest contest meetup; do
  mkdir -p "$OUT/$pkg"
  # 배포본에는 테스트 파일을 넣지 않는다 (체인에서 쓰이지 않음)
  for f in "$SRC/$pkg"/*.gno "$SRC/$pkg"/gnomod.toml; do
    case "$f" in *_test.gno) continue ;; esac
    sed "s#$OLD#$NEW#g" "$f" > "$OUT/$pkg/$(basename "$f")"
  done
done

# 바뀐 경로로 다시 검사 (gno 가 설치돼 있을 때만, 임시 폴더에서)
if command -v gno >/dev/null 2>&1; then
  TMP="$(mktemp -d)"
  cp -r "$OUT"/. "$TMP"/
  cp "$SRC/gnowork.toml" "$TMP/"
  cp -r "$SRC/.deps" "$TMP/.deps"
  (cd "$TMP" && gno lint ./members ./quest ./contest ./meetup && echo "✅ gno lint 통과 (바뀐 경로 기준)")
  rm -rf -- "$TMP"
else
  echo "(gno 가 없어 검사는 건너뜀)"
fi

echo
echo "배포본: $OUT"
echo "렐름 주소:"
for pkg in members quest contest meetup; do echo "  $NEW$pkg"; done
echo
echo "서버 환경변수: GNO_NAMESPACE=$ADDR"
echo "다음 단계는 deploy/DEPLOY.md 를 보세요. 서명은 본인 지갑으로 직접 합니다."
