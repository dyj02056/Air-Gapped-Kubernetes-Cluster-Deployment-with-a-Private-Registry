#!/usr/bin/env bash
# [모든 노드] containerd 설정: SystemdCgroup, sandbox(pause) 이미지를 Harbor 로, harbor.local 미러 + CA 신뢰.
# containerd 1.7(config v2) / 2.x(config v3) 모두 sed 로 대응. 결과를 grep 으로 검증한다.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
need_root

SANDBOX="${HARBOR_HOST}/k8s/pause:${PAUSE_VERSION}"
CERTS=/etc/containerd/certs.d
CFG=/etc/containerd/config.toml

echo "== 1/4 CA 신뢰 =="
[ -f "$CA_CRT" ] || { echo "CA 파일 없음: $CA_CRT"; exit 1; }
install -D -m 0644 "$CA_CRT" "$CERTS/${HARBOR_HOST}/ca.crt"
# OS 신뢰 저장소 (kubeadm/기타 도구용). 배포판별 경로 처리
if [ -d /etc/pki/ca-trust/source/anchors ]; then
  install -m 0644 "$CA_CRT" /etc/pki/ca-trust/source/anchors/harbor-ca.crt && update-ca-trust
elif [ -d /usr/local/share/ca-certificates ]; then
  install -m 0644 "$CA_CRT" /usr/local/share/ca-certificates/harbor-ca.crt && update-ca-certificates
fi

echo "== 2/4 config.toml =="
mkdir -p /etc/containerd
containerd config default > "$CFG"
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' "$CFG"
# v2: sandbox_image = "..."   /  v3: sandbox = '...' (pinned_images 섹션)
sed -i -E "s|^([[:space:]]*sandbox_image[[:space:]]*=).*|\1 \"${SANDBOX}\"|" "$CFG"
sed -i -E "s|^([[:space:]]*sandbox[[:space:]]*=).*|\1 '${SANDBOX}'|" "$CFG"
# registry config_path -> certs.d
sed -i -E "s|^([[:space:]]*config_path[[:space:]]*=).*|\1 '${CERTS}'|" "$CFG"

echo "== 3/4 hosts.toml (harbor.local + registry.k8s.io 미러) =="
cat > "$CERTS/${HARBOR_HOST}/hosts.toml" <<EOF
server = "${HARBOR_SCHEME}://${HARBOR_HOST}"

[host."${HARBOR_SCHEME}://${HARBOR_HOST}"]
  capabilities = ["pull", "resolve", "push"]
  ca = "${CERTS}/${HARBOR_HOST}/ca.crt"
EOF
# 매니페스트가 upstream 이름(registry.k8s.io/...)을 그대로 써도 Harbor k8s 프로젝트로 우회
mkdir -p "$CERTS/registry.k8s.io"
cat > "$CERTS/registry.k8s.io/hosts.toml" <<EOF
server = "${HARBOR_SCHEME}://registry.k8s.io"

[host."${HARBOR_SCHEME}://${HARBOR_HOST}/v2/k8s"]
  capabilities = ["pull", "resolve"]
  override_path = true
  ca = "${CERTS}/${HARBOR_HOST}/ca.crt"
EOF

cat > /etc/crictl.yaml <<'EOF'
runtime-endpoint: unix:///run/containerd/containerd.sock
image-endpoint: unix:///run/containerd/containerd.sock
EOF

echo "== 4/4 재시작 + 검증 =="
systemctl daemon-reload
systemctl enable containerd
systemctl restart containerd
grep -q 'SystemdCgroup = true' "$CFG" || { echo "FAIL: SystemdCgroup"; exit 1; }
grep -q "$SANDBOX" "$CFG"             || { echo "FAIL: sandbox 이미지"; exit 1; }
grep -q "$CERTS" "$CFG"               || { echo "FAIL: config_path"; exit 1; }
echo "OK. 시험 pull:  crictl pull ${SANDBOX}"
