#!/usr/bin/env bash
# [모든 노드: cp1, w1, w2] OS 사전 준비. root 로 실행. 인터넷 불필요(로컬 pkgs/ 사용).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
need_root

echo "== 1/6 swap off (영구) =="
swapoff -a
sed -ri '/\sswap\s/ s/^([^#])/#\1/' /etc/fstab

echo "== 2/6 커널 모듈 =="
cat > /etc/modules-load.d/k8s.conf <<'EOF'
overlay
br_netfilter
EOF
modprobe overlay
modprobe br_netfilter

echo "== 3/6 sysctl =="
cat > /etc/sysctl.d/99-k8s.conf <<'EOF'
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sysctl --system >/dev/null

echo "== 4/6 /etc/hosts (harbor.local, 노드) =="
add_host() { grep -q "[[:space:]]$2\$" /etc/hosts || echo "$1 $2" >> /etc/hosts; }
add_host "$HARBOR_IP" "$HARBOR_HOST"
add_host "$CP_IP" cp1
add_host "$W1_IP" w1
add_host "$W2_IP" w2

echo "== 5/6 방화벽 (사용 중이면 필요한 포트 개방 또는 비활성: 환경 정책에 따를 것) =="
for s in firewalld ufw; do systemctl is-active --quiet "$s" 2>/dev/null && echo "  경고: $s 활성. 6443,10250,2379-2380,179,4789 등 허용 확인"; done || true

echo "== 6/6 오프라인 패키지 설치 ($PKG_DIR) =="
[ -d "$PKG_DIR" ] || { echo "PKG_DIR 없음: $PKG_DIR"; exit 1; }
if command -v dnf >/dev/null 2>&1; then
  dnf install -y --disablerepo='*' --nogpgcheck "$PKG_DIR"/*.rpm
elif command -v apt-get >/dev/null 2>&1; then
  dpkg -i "$PKG_DIR"/*.deb
  apt-mark hold kubeadm kubelet kubectl 2>/dev/null || true
else
  echo "지원하지 않는 패키지 관리자"; exit 1
fi
systemctl enable kubelet   # init/join 전까지 재시작 루프는 정상

echo "확인:"; command -v containerd kubeadm kubelet kubectl
swapon --show | wc -l | xargs echo "swap 항목 수(0 이어야 함):"
lsmod | grep -E 'br_netfilter|overlay' | awk '{print "  module", $1}'
sysctl net.ipv4.ip_forward
