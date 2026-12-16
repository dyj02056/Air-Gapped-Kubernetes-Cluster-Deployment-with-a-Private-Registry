#!/usr/bin/env bash
# [폐쇄망 반입 호스트] 반입 번들 무결성 검증. 실패하면 exit 1 (이후 단계 진행 금지).
# 사용: ./02-verify.sh [BUNDLE_DIR] [기대 SHA256SUMS 해시(선택, 별도 채널로 받은 값)]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
B="${1:-$BUNDLE_DIR}"
EXPECT="${2:-}"

cd "$B"
[ -f SHA256SUMS ] || { echo "FAIL: SHA256SUMS 없음 ($B)"; exit 1; }

if [ -n "$EXPECT" ]; then
  got="$(sha256sum SHA256SUMS | awk '{print $1}')"
  [ "$got" = "$EXPECT" ] || { echo "FAIL: SHA256SUMS 자체 해시 불일치 ($got)"; exit 1; }
  echo "OK  : SHA256SUMS 자체 해시 일치"
fi

echo "== 파일 체크섬 =="
if sha256sum -c SHA256SUMS --quiet; then
  echo "OK  : 전체 파일 체크섬 일치"
else
  echo "FAIL: 체크섬 불일치 파일이 있음 (위 출력 참조). 매체 재복사/재반입 필요"; exit 1
fi

echo "== images.list 대비 tar 존재 확인 =="
miss=0
while read -r src dest tarf; do
  [ -f "$tarf" ] || { echo "MISSING $tarf ($src)"; miss=$((miss+1)); }
done < images.list
[ "$miss" -eq 0 ] || { echo "FAIL: 누락 tar ${miss}개"; exit 1; }
echo "OK  : 이미지 $(wc -l < images.list)개 모두 존재"
echo "검증 통과. 다음: 03-load-and-push.sh"
