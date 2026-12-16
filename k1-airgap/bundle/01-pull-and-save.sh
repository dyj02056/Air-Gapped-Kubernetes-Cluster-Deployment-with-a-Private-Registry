#!/usr/bin/env bash
# [외부망(인터넷 연결) PC 에서만 실행]  이 파일만 인터넷 접속을 허용한다.
# 결과물: ${BUNDLE_DIR}/{images,charts,pkgs,files}, images.list, SHA256SUMS  -> 이동 매체로 반입.
# 필요: docker(또는 nerdctl), helm, curl, sha256sum
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=../env.sh
export BUNDLE_DIR="${BUNDLE_DIR:-$PWD/airgap-bundle}"   # 외부망 PC: 현재 디렉터리 기준 (env.sh 보다 먼저 지정)
. "$HERE/../env.sh"
PLATFORM="${PLATFORM:-linux/amd64}"
CTR="${CTR:-docker}"                              # docker | nerdctl

mkdir -p "$BUNDLE_DIR"/{images,charts,pkgs,files}

echo "== 1/5 이미지 pull + save =="
: > "$BUNDLE_DIR/images.list"
render_images | while read -r src dest; do
  tarf="images/$(tar_name "$src").tar"
  echo "  pull $src"
  "$CTR" pull --platform "$PLATFORM" "$src"
  "$CTR" save -o "$BUNDLE_DIR/$tarf" "$src"
  printf '%s %s %s\n' "$src" "$dest" "$tarf" >> "$BUNDLE_DIR/images.list"
done

echo "== 2/5 Helm 차트 .tgz =="
# (참고) 차트 저장소 등록 예 — 이 줄들은 인터넷 필요:
#   helm repo add metallb       https://metallb.github.io/metallb
#   helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
#   helm repo add harbor        https://helm.goharbor.io
#   helm repo update
helm pull metallb/metallb             --version "$METALLB_CHART_VERSION"       -d "$BUNDLE_DIR/charts"
helm pull ingress-nginx/ingress-nginx --version "$INGRESS_NGINX_CHART_VERSION" -d "$BUNDLE_DIR/charts"
helm pull harbor/harbor               --version "$HARBOR_CHART_VERSION"        -d "$BUNDLE_DIR/charts"
# 차트가 실제 쓰는 이미지가 images.txt 와 일치하는지 점검:
#   helm template x "$BUNDLE_DIR"/charts/ingress-nginx-*.tgz | grep 'image:'

echo "== 3/5 매니페스트/바이너리 (files/) =="
# 아래는 인터넷 필요. 값은 환경에 맞게 확인.
#   curl -fLo "$BUNDLE_DIR/files/calico.yaml" \
#     https://raw.githubusercontent.com/projectcalico/calico/${CALICO_VERSION}/manifests/calico.yaml
#   curl -fLo "$BUNDLE_DIR/files/harbor-offline-installer-${HARBOR_VERSION}.tgz" \
#     https://github.com/goharbor/harbor/releases/download/${HARBOR_VERSION}/harbor-offline-installer-${HARBOR_VERSION}.tgz
#   nerdctl-full tarball(nerdctl/ctr/runc/CNI 포함, 선택) 와 helm 바이너리도 files/ 로.
# 실제 실행은 아래 변수로 제어 (기본 비활성: 필요 시 FETCH_FILES=1)
if [ "${FETCH_FILES:-0}" = "1" ]; then
  curl -fLo "$BUNDLE_DIR/files/calico.yaml" \
    "https://raw.githubusercontent.com/projectcalico/calico/${CALICO_VERSION}/manifests/calico.yaml"
  curl -fLo "$BUNDLE_DIR/files/harbor-offline-installer-${HARBOR_VERSION}.tgz" \
    "https://github.com/goharbor/harbor/releases/download/${HARBOR_VERSION}/harbor-offline-installer-${HARBOR_VERSION}.tgz"
fi

echo "== 4/5 OS 패키지 (pkgs/) =="
# 폐쇄망 노드 OS 와 같은 배포판/버전의 컨테이너에서 받는 것을 권장. 예 (Ubuntu 22.04/24.04):
#   docker run --rm -v "$BUNDLE_DIR/pkgs:/out" ubuntu:24.04 bash -c '
#     apt-get update && apt-get install -y --download-only -o Dir::Cache::archives=/out \
#       containerd.io kubeadm kubelet kubectl cri-tools kubernetes-cni conntrack socat ebtables ipvsadm'
#   (kubeadm/kubelet/kubectl 은 pkgs.k8s.io 의 v1.34 저장소를 먼저 등록해야 한다)
# RHEL/Rocky 계열: dnf download --resolve --alldeps --destdir "$BUNDLE_DIR/pkgs" <위 패키지명>
echo "  (수동 단계: 위 주석 참고. 완료 후 Enter)"; [ -t 0 ] && read -r _ || true

echo "== 5/5 SHA256SUMS =="
( cd "$BUNDLE_DIR" && find images charts pkgs files -type f -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS && sha256sum images.list >> SHA256SUMS )
echo "완료: $BUNDLE_DIR  ($(wc -l < "$BUNDLE_DIR/SHA256SUMS") 항목). SHA256SUMS 자체의 해시를 별도 채널(문서/구두)로 전달 권장."
sha256sum "$BUNDLE_DIR/SHA256SUMS"
