#!/usr/bin/env bash
# k1-airgap 공통 변수. 모든 값은 환경변수로 덮어쓸 수 있다.
#   예)  K8S_VERSION=v1.34.2 CP_IP=10.0.0.11 ./nodes/20-kubeadm-init.sh
# 버전 값은 "구현 시점 기준 기본값"이다. 반입 전 외부망 PC에서 반드시 확인:
#   kubeadm config images list --kubernetes-version "$K8S_VERSION"
# (이 파일은 source 용도. 직접 실행하지 않는다.)

# ---- 버전 ----------------------------------------------------------------
export K8S_VERSION="${K8S_VERSION:-v1.34.1}"
export ETCD_VERSION="${ETCD_VERSION:-3.6.4-0}"
export COREDNS_VERSION="${COREDNS_VERSION:-v1.12.1}"
export PAUSE_VERSION="${PAUSE_VERSION:-3.10.1}"
export CALICO_VERSION="${CALICO_VERSION:-v3.30.3}"
export METALLB_VERSION="${METALLB_VERSION:-v0.15.2}"
export METALLB_CHART_VERSION="${METALLB_CHART_VERSION:-0.15.2}"
export INGRESS_NGINX_VERSION="${INGRESS_NGINX_VERSION:-v1.13.2}"
export INGRESS_NGINX_CHART_VERSION="${INGRESS_NGINX_CHART_VERSION:-4.13.2}"
export HARBOR_VERSION="${HARBOR_VERSION:-v2.13.2}"
export HARBOR_CHART_VERSION="${HARBOR_CHART_VERSION:-1.17.2}"
export NGINX_SAMPLE_VERSION="${NGINX_SAMPLE_VERSION:-1.29-alpine}"
# 관측성(선택, WITH_OBS=1 일 때만 images.txt 의 #obs 줄 사용)
export WITH_OBS="${WITH_OBS:-0}"

# ---- 레지스트리(Harbor) --------------------------------------------------
export HARBOR_HOST="${HARBOR_HOST:-harbor.local}"
export HARBOR_SCHEME="${HARBOR_SCHEME:-https}"
export HARBOR_USER="${HARBOR_USER:-admin}"
# HARBOR_PASSWORD 는 파일에 적지 않는다. 실행 전 export 할 것.
export K8S_IMAGE_REPO="${K8S_IMAGE_REPO:-${HARBOR_HOST}/k8s}"   # kubeadm imageRepository

# ---- 네트워크(폐쇄망 대역 예시: 반드시 환경에 맞게 변경) -----------------
export HARBOR_IP="${HARBOR_IP:-10.10.10.5}"
export CP_IP="${CP_IP:-10.10.10.11}"
export W1_IP="${W1_IP:-10.10.10.12}"
export W2_IP="${W2_IP:-10.10.10.13}"
export METALLB_POOL="${METALLB_POOL:-10.10.10.200-10.10.10.220}"
export POD_CIDR="${POD_CIDR:-10.244.0.0/16}"
export SERVICE_CIDR="${SERVICE_CIDR:-10.96.0.0/12}"
export CLUSTER_NAME="${CLUSTER_NAME:-airgap-k8s}"
export CONTROL_PLANE_ENDPOINT="${CONTROL_PLANE_ENDPOINT:-${CP_IP}:6443}"

# ---- 경로 ----------------------------------------------------------------
# 반입 매체를 푼 위치(폐쇄망 측). 구조: images/ charts/ pkgs/ files/ SHA256SUMS images.list
export BUNDLE_DIR="${BUNDLE_DIR:-/opt/airgap-bundle}"
export PKG_DIR="${PKG_DIR:-${BUNDLE_DIR}/pkgs}"          # 노드용 rpm/deb
export CA_CRT="${CA_CRT:-${BUNDLE_DIR}/files/harbor-ca.crt}"  # Harbor 사설 CA
export OUT_DIR="${OUT_DIR:-/root/k1-out}"                # join 명령 등 산출물

_K1_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export IMAGES_TXT="${IMAGES_TXT:-${_K1_ROOT}/bundle/images.txt}"

# ---- 공통 함수 -----------------------------------------------------------
need_root() { [ "$(id -u)" -eq 0 ] || { echo "root 권한 필요" >&2; exit 1; }; }

# images.txt 를 변수 치환하여 "SRC DEST" 두 열로 출력 (주석/빈 줄 제거)
render_images() {
  local f="${1:-$IMAGES_TXT}"
  if [ "$WITH_OBS" = "1" ]; then
    sed -e 's/^#obs[[:space:]]\+//' "$f"
  else
    cat "$f"
  fi | grep -Ev '^[[:space:]]*(#|$)' | sed \
      -e "s/@K8S_VERSION@/${K8S_VERSION}/g" \
      -e "s/@ETCD_VERSION@/${ETCD_VERSION}/g" \
      -e "s/@COREDNS_VERSION@/${COREDNS_VERSION}/g" \
      -e "s/@PAUSE_VERSION@/${PAUSE_VERSION}/g" \
      -e "s/@CALICO_VERSION@/${CALICO_VERSION}/g" \
      -e "s/@METALLB_VERSION@/${METALLB_VERSION}/g" \
      -e "s/@INGRESS_NGINX_VERSION@/${INGRESS_NGINX_VERSION}/g" \
      -e "s/@HARBOR_VERSION@/${HARBOR_VERSION}/g" \
      -e "s/@NGINX_SAMPLE_VERSION@/${NGINX_SAMPLE_VERSION}/g"
}

# 출처 ref -> tar 파일명
tar_name() { echo "$1" | tr '/:' '__'; }
