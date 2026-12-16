#!/usr/bin/env bash
# [Harbor 전용 호스트(HARBOR_IP)] 부트스트랩: 레지스트리 없이 Harbor 자체를 띄운다.
# 방식: Harbor 오프라인 설치본(docker-compose, 이미지가 tgz 에 내장) -> 외부 레지스트리 불필요.
# 필요: docker + docker compose(플러그인) 가 이 호스트에 설치되어 있을 것(pkgs/ 로 반입), root.
# 필요 환경변수: HARBOR_PASSWORD  (파일에 적지 않는다)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"
need_root
: "${HARBOR_PASSWORD:?HARBOR_PASSWORD 를 export 하세요}"
case "$HARBOR_PASSWORD" in *[!A-Za-z0-9._@%+-]*) echo "HARBOR_PASSWORD 는 [A-Za-z0-9._@%+-] 만 허용(sed 치환 보호)"; exit 1;; esac

INST_TGZ="${INST_TGZ:-${BUNDLE_DIR}/files/harbor-offline-installer-${HARBOR_VERSION}.tgz}"
DEST="${HARBOR_INSTALL_DIR:-/opt/harbor}"
CERT_DIR="${CERT_DIR:-/etc/harbor/certs}"
DATA_DIR="${HARBOR_DATA_DIR:-/data/harbor}"
[ -f "$INST_TGZ" ] || { echo "설치본 없음: $INST_TGZ"; exit 1; }

echo "== 1/4 사설 CA + 서버 인증서(SAN: ${HARBOR_HOST}, ${HARBOR_IP}) =="
mkdir -p "$CERT_DIR"; cd "$CERT_DIR"
if [ ! -f ca.crt ]; then
  openssl genrsa -out ca.key 4096
  openssl req -x509 -new -nodes -sha256 -days 3650 -key ca.key -subj "/CN=Airgap Harbor CA" -out ca.crt
  openssl genrsa -out harbor.key 4096
  openssl req -new -sha256 -key harbor.key -subj "/CN=${HARBOR_HOST}" -out harbor.csr
  printf 'subjectAltName=DNS:%s,IP:%s\nextendedKeyUsage=serverAuth\n' "$HARBOR_HOST" "$HARBOR_IP" > san.ext
  openssl x509 -req -sha256 -days 825 -in harbor.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
    -extfile san.ext -out harbor.crt
fi
# 노드/반입 호스트에 배포할 CA 사본
install -D -m 0644 ca.crt "${BUNDLE_DIR}/files/harbor-ca.crt"
echo "  CA 사본: ${BUNDLE_DIR}/files/harbor-ca.crt  (모든 노드로 복사 필요)"

echo "== 2/4 설치본 해제 + harbor.yml =="
mkdir -p "$DEST" "$DATA_DIR"
tar -xzf "$INST_TGZ" -C "$DEST" --strip-components=1
cd "$DEST"
cp -n harbor.yml.tmpl harbor.yml
sed -i \
  -e "s|^hostname:.*|hostname: ${HARBOR_HOST}|" \
  -e "s|^\([[:space:]]*certificate:\).*|\1 ${CERT_DIR}/harbor.crt|" \
  -e "s|^\([[:space:]]*private_key:\).*|\1 ${CERT_DIR}/harbor.key|" \
  -e "s|^harbor_admin_password:.*|harbor_admin_password: ${HARBOR_PASSWORD}|" \
  -e "s|^data_volume:.*|data_volume: ${DATA_DIR}|" harbor.yml
chmod 600 harbor.yml

echo "== 3/4 install.sh (내장 이미지 load 후 compose up) =="
./install.sh

echo "== 4/4 확인 =="
grep -q "[[:space:]]${HARBOR_HOST}\$" /etc/hosts || echo "${HARBOR_IP} ${HARBOR_HOST}" >> /etc/hosts
docker compose -f "$DEST/docker-compose.yml" ps
echo "다음: 반입 호스트에서 02-verify.sh -> 03-load-and-push.sh"
