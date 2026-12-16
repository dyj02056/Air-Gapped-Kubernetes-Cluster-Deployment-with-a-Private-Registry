#!/usr/bin/env bash
# [cp1 에서만] kubeadm init + Calico 적용 + join 명령 저장. 인터넷 불필요.
# 선행: 00-prereq, 10-containerd-config 완료, Harbor 에 이미지 push 완료.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
need_root
command -v envsubst >/dev/null || { echo "envsubst(gettext) 필요: pkgs/ 에 포함"; exit 1; }
mkdir -p "$OUT_DIR"

CFG="$OUT_DIR/kubeadm-config.rendered.yaml"
envsubst '$CLUSTER_NAME $K8S_VERSION $K8S_IMAGE_REPO $CONTROL_PLANE_ENDPOINT $POD_CIDR $SERVICE_CIDR $CP_IP' < "$HERE/kubeadm-config.yaml" > "$CFG"
echo "렌더링: $CFG"; grep -E 'imageRepository|kubernetesVersion|podSubnet|advertiseAddress' "$CFG"

echo "== 1/5 이미지 사전 pull (Harbor 에서) =="
kubeadm config images pull --config "$CFG"

echo "== 2/5 kubeadm init =="
umask 077
kubeadm init --config "$CFG" | tee "$OUT_DIR/kubeadm-init.log"

echo "== 3/5 kubeconfig =="
mkdir -p "$HOME/.kube"
cp -f /etc/kubernetes/admin.conf "$HOME/.kube/config"
chmod 600 "$HOME/.kube/config"

echo "== 4/5 CNI (Calico) : 매니페스트 이미지 경로를 Harbor 로 치환 =="
CAL_SRC="$BUNDLE_DIR/files/calico.yaml"
[ -f "$CAL_SRC" ] || { echo "없음: $CAL_SRC"; exit 1; }
sed -E \
  -e "s#(image:[[:space:]]*)(docker\.io/)?calico/#\1${HARBOR_HOST}/calico/#" \
  -e "s|# - name: CALICO_IPV4POOL_CIDR|- name: CALICO_IPV4POOL_CIDR|" \
  -e "s|#   value: \"192.168.0.0/16\"|  value: \"${POD_CIDR}\"|" \
  "$CAL_SRC" > "$OUT_DIR/calico.rendered.yaml"
grep -c "${HARBOR_HOST}/calico/" "$OUT_DIR/calico.rendered.yaml" | xargs echo "Harbor 로 치환된 image 줄 수:"
if grep -E 'image:' "$OUT_DIR/calico.rendered.yaml" | grep -v "${HARBOR_HOST}"; then
  echo "경고: 위 image 줄이 아직 외부 경로. 수동 확인 필요"; fi
kubectl apply -f "$OUT_DIR/calico.rendered.yaml"

echo "== 5/5 join 명령 저장 =="
kubeadm token create --print-join-command > "$OUT_DIR/join-worker.sh"
chmod 700 "$OUT_DIR/join-worker.sh"
echo "저장: $OUT_DIR/join-worker.sh  (w1, w2 로 안전하게 복사 후 30-join.sh 실행; 토큰 24h 유효)"
kubectl get nodes -o wide
