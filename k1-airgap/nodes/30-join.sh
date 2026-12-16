#!/usr/bin/env bash
# [w1, w2] 워커 조인.  사용: ./30-join.sh /path/to/join-worker.sh
# join-worker.sh 는 cp1 의 20-kubeadm-init.sh 가 만든 "kubeadm join ... --token ... --discovery-token-ca-cert-hash ..." 한 줄.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
need_root

JOIN_FILE="${1:-$OUT_DIR/join-worker.sh}"
[ -f "$JOIN_FILE" ] || { echo "join 파일 없음: $JOIN_FILE"; exit 1; }
[ "$(grep -c '' "$JOIN_FILE")" -eq 1 ] || { echo "형식 오류: join 파일은 정확히 한 줄이어야 함"; exit 1; }
read -r -a JOIN_ARGS < "$JOIN_FILE"
[ "${JOIN_ARGS[0]:-}" = kubeadm ] && [ "${JOIN_ARGS[1]:-}" = join ] || { echo "형식 오류: 'kubeadm join' 으로 시작해야 함"; exit 1; }
case "$(cat "$JOIN_FILE")" in *';'*|*'&'*|*'|'*|*'`'*|*'$('*) echo "형식 오류: 셸 메타문자 포함"; exit 1;; esac

echo "== 사전 점검 =="
crictl pull "${HARBOR_HOST}/k8s/pause:${PAUSE_VERSION}" >/dev/null && echo "OK  : Harbor pull 가능"
swapon --show | grep -q . && { echo "FAIL: swap 활성"; exit 1; } || echo "OK  : swap off"

echo "== join =="
# 실행 시 CRI 소켓 명시
"${JOIN_ARGS[@]}" --cri-socket unix:///run/containerd/containerd.sock

echo "토큰이 들어있는 join 파일은 사용 후 삭제하세요: rm -f $JOIN_FILE"
echo "완료. cp1 에서 확인:  kubectl get nodes   (Ready 까지 1~2분, Calico 이미지 pull 시간)"
