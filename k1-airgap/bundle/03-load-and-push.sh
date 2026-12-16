#!/usr/bin/env bash
# [폐쇄망 반입 호스트] tar -> 로컬 런타임 load -> Harbor 로 retag/push.
# 필요: HARBOR_PASSWORD 환경변수, Harbor 가 이미 기동 중(04-harbor-host.sh), CA 파일($CA_CRT).
# 런타임 자동 선택: nerdctl > docker > ctr  (CTR=docker|nerdctl|ctr 로 강제 가능)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
: "${HARBOR_PASSWORD:?HARBOR_PASSWORD 를 export 하세요}"
cd "$BUNDLE_DIR"

CTR="${CTR:-}"
if [ -z "$CTR" ]; then
  for c in nerdctl docker ctr; do command -v "$c" >/dev/null 2>&1 && { CTR="$c"; break; }; done
fi
[ -n "$CTR" ] || { echo "nerdctl/docker/ctr 중 하나가 필요"; exit 1; }
echo "런타임: $CTR"

# harbor.local 이름 해석 + CA 신뢰
grep -q "[[:space:]]${HARBOR_HOST}\$" /etc/hosts || echo "${HARBOR_IP} ${HARBOR_HOST}" >> /etc/hosts
case "$CTR" in
  docker) install -D -m 0644 "$CA_CRT" "/etc/docker/certs.d/${HARBOR_HOST}/ca.crt" ;;
  nerdctl|ctr) install -D -m 0644 "$CA_CRT" "/etc/containerd/certs.d/${HARBOR_HOST}/ca.crt"
     cat > "/etc/containerd/certs.d/${HARBOR_HOST}/hosts.toml" <<EOF
server = "${HARBOR_SCHEME}://${HARBOR_HOST}"
[host."${HARBOR_SCHEME}://${HARBOR_HOST}"]
  capabilities = ["pull", "resolve", "push"]
  ca = "/etc/containerd/certs.d/${HARBOR_HOST}/ca.crt"
EOF
     ;;
esac

# 1) Harbor 프로젝트 생성(공개). 이미 있으면 409 -> 무시.
api="${HARBOR_SCHEME}://${HARBOR_HOST}/api/v2.0"
awk '{split($2,a,"/"); print a[1]}' images.list | sort -u | while read -r proj; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --cacert "$CA_CRT" -u "${HARBOR_USER}:${HARBOR_PASSWORD}" \
    -H 'Content-Type: application/json' -X POST "$api/projects" \
    -d "{\"project_name\":\"${proj}\",\"public\":true}")
  echo "  project ${proj}: HTTP ${code} (201 생성 / 409 이미 존재)"
done

# 2) 로그인
case "$CTR" in
  docker|nerdctl) echo "$HARBOR_PASSWORD" | "$CTR" login "$HARBOR_HOST" -u "$HARBOR_USER" --password-stdin ;;
esac

# 3) load -> tag -> push
fail=0
while read -r src dest tarf; do
  tgt="${HARBOR_HOST}/${dest}"
  echo "== $src -> $tgt"
  case "$CTR" in
    docker|nerdctl)
      "$CTR" load -i "$tarf" >/dev/null
      "$CTR" tag "$src" "$tgt"
      "$CTR" push "$tgt" >/dev/null || fail=$((fail+1)) ;;
    ctr)
      ctr -n k8s.io images import --all-platforms "$tarf" >/dev/null
      ctr -n k8s.io images tag --force "$src" "$tgt"
      ctr -n k8s.io images push --hosts-dir /etc/containerd/certs.d \
        --user "${HARBOR_USER}:${HARBOR_PASSWORD}" "$tgt" >/dev/null || fail=$((fail+1)) ;;
  esac
done < images.list

[ "$fail" -eq 0 ] || { echo "FAIL: push 실패 ${fail}건"; exit 1; }
echo "완료. 확인: Harbor UI 의 프로젝트(k8s, calico, metallb, goharbor, library) 저장소 목록"
