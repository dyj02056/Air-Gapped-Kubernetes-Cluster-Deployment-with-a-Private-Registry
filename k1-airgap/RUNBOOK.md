# K-1 폐쇄망 Kubernetes + 사설 레지스트리 구축 런북

대상: 3노드(cp1, w1, w2) + Harbor 호스트 1대. 모든 값은 `env.sh`(환경변수로 덮어쓰기 가능). 아래 IP·버전은 예시 기본값이다.

> 검증 범위 고지: 이 패키지의 스크립트 문법(`bash -n`)과 YAML 파싱은 자동 점검했지만, 실제 3노드 클러스터·Harbor 에서의 실동작은 이 저장소에서 검증하지 못했다. 각 단계의 "기대 출력"으로 현장에서 확인한다.

## 0. 전체 흐름과 토폴로지

```
[외부망 PC]  01-pull-and-save.sh  ->  번들(images/ charts/ pkgs/ files/ SHA256SUMS images.list)
      |  (USB/반입 매체)
[폐쇄망]  반입 호스트: 02-verify -> 03-load-and-push ---> Harbor 호스트(harbor.local, docker-compose)
                                                              |  pull (containerd mirror, CA 신뢰)
                          cp1 / w1 / w2 : 00-prereq -> 10-containerd -> 20-init(cp1) -> 30-join(w1,w2)
                          addons: Calico -> MetalLB -> ingress-nginx -> sample-app
```

| 역할 | 호스트 | 기본 IP(env.sh) |
|---|---|---|
| Harbor + 반입 호스트(같은 서버 가능) | harbor.local | `HARBOR_IP` 10.10.10.5 |
| 컨트롤플레인 | cp1 | `CP_IP` 10.10.10.11 |
| 워커 | w1 / w2 | `W1_IP` / `W2_IP` 10.10.10.12 / .13 |
| MetalLB VIP 풀 | - | `METALLB_POOL` 10.10.10.200-220 |

## 1. 부트스트랩 문제와 선택한 방식

문제: Harbor 가 있어야 노드가 이미지를 받는데, Harbor 자신의 이미지는 어디서 받나(닭과 달걀).

두 방식:
| 방식 | 내용 | 장점 | 단점 |
|---|---|---|---|
| **A. 별도 호스트 + docker-compose (선택)** | Harbor 오프라인 설치본(이미지 내장 tgz)을 Harbor 전용 서버에 설치 | 레지스트리가 클러스터와 독립 → 클러스터 장애/재구축에도 이미지 보존, 순서 단순(Harbor 먼저→클러스터) | 서버 1대 추가, docker 필요 |
| B. 클러스터 내 Helm + `ctr import` | 각 노드에 Harbor 이미지를 `ctr -n k8s.io images import` 후 Helm 설치 | 서버 추가 불필요 | 클러스터 장애 시 레지스트리도 함께 불능, 노드마다 수동 import, PV 필요 |

**A 를 기본으로 선택**한다. 이유: kubeadm 이 자기 이미지를 받기 위해 쓰는 레지스트리는 클러스터보다 먼저·독립적으로 살아 있어야 한다. B 는 `addons/harbor-values.yaml` 로 대안 제공(운영 이전 후 2차 레지스트리 용도 등).

## 2. 단계별 절차 (체크포인트 포함)

### 단계 1. 외부망 PC: 번들 제작
```bash
cd k1-airgap
export BUNDLE_DIR=$PWD/../airgap-bundle   # 외부망 PC 의 작업 위치
FETCH_FILES=1 bash bundle/01-pull-and-save.sh     # WITH_OBS=1 이면 관측성 이미지 포함
```
- 수동 단계: `pkgs/` 에 노드 OS 와 같은 배포판의 rpm/deb(containerd.io, kubeadm, kubelet, kubectl, cri-tools, kubernetes-cni, conntrack, socat, ebtables, gettext(envsubst)), Harbor 호스트용 docker + compose 플러그인 포함. 스크립트 주석 참고.
- **체크포인트 1**: `ls $BUNDLE_DIR/images | wc -l` 가 `images.txt` 활성 줄 수와 같고, 마지막에 `SHA256SUMS` 해시가 출력된다. 이 해시를 반입 매체와 **다른 경로**로 기록해 둔다.
- 버전 확인: `kubeadm config images list --kubernetes-version v1.34.1` 결과가 `images.txt` 의 7개 K8s 이미지와 일치하는지 대조(불일치 시 `env.sh` 의 `ETCD_VERSION` 등 수정).

### 단계 2. 폐쇄망: 번들 검증
```bash
export BUNDLE_DIR=/opt/airgap-bundle
bash k1-airgap/bundle/02-verify.sh $BUNDLE_DIR <단계1에서 기록한 SHA256SUMS 해시>
```
- **체크포인트 2 (기대 출력)**
  ```
  OK  : SHA256SUMS 자체 해시 일치
  OK  : 전체 파일 체크섬 일치
  OK  : 이미지 N개 모두 존재
  검증 통과. 다음: 03-load-and-push.sh
  ```
  FAIL 이면 이후 단계 중단, 매체 재반입.

### 단계 3. Harbor 호스트: Harbor 기동 (부트스트랩)
```bash
export HARBOR_PASSWORD='(안전한 값)'      # 파일에 저장 금지
bash k1-airgap/bundle/04-harbor-host.sh
```
- 사설 CA/서버 인증서(SAN: harbor.local + IP)를 만들고 설치본의 내장 이미지로 `install.sh` 를 실행한다. CA 사본은 `$BUNDLE_DIR/files/harbor-ca.crt` 에 저장된다.
- **체크포인트 3**: `docker compose -f /opt/harbor/docker-compose.yml ps` 의 모든 서비스가 `Up (healthy)`. 브라우저로 Harbor UI 로그인.

### 단계 4. 반입 호스트: 이미지 load → Harbor push
```bash
bash k1-airgap/bundle/03-load-and-push.sh
```
- 프로젝트(k8s, calico, metallb, goharbor, library)를 만들고, `images.list` 의 모든 이미지를 retag 하여 push.
- **체크포인트 4**: 출력의 `project ...: HTTP 201`(또는 409), push 실패 0건. Harbor UI 의 `k8s` 프로젝트에 `kube-apiserver, etcd, coredns/coredns, pause, ingress-nginx/controller` 가 보인다.

### 단계 5. 모든 노드(cp1, w1, w2): 사전 준비 + containerd
CA 파일(`harbor-ca.crt`)과 번들의 `pkgs/` 를 각 노드의 `$BUNDLE_DIR` 로 복사한 뒤:
```bash
sudo bash k1-airgap/nodes/00-prereq.sh
sudo bash k1-airgap/nodes/10-containerd-config.sh
```
- **체크포인트 5**
  - `swapon --show` 비어 있음, `sysctl net.ipv4.ip_forward` = 1.
  - `crictl pull harbor.local/k8s/pause:3.10.1` 성공 (TLS/인증 오류 없음).
  - `grep -E 'SystemdCgroup|pause' /etc/containerd/config.toml` 에 `SystemdCgroup = true`, `harbor.local/k8s/pause` 가 보임.

### 단계 6. cp1: 컨트롤플레인 초기화
```bash
sudo bash k1-airgap/nodes/20-kubeadm-init.sh
```
- `kubeadm-config.yaml` 의 `imageRepository: harbor.local/k8s` 로 이미지를 받는다. Calico 매니페스트의 image 를 Harbor 로 치환해 적용한다.
- **체크포인트 6 (기대 출력)**
  ```
  Your Kubernetes control-plane has initialized successfully!
  ...
  NAME  STATUS   ROLES           AGE  VERSION
  cp1   Ready    control-plane   2m   v1.34.1      # Calico 가 뜬 뒤 Ready (1~2분)
  ```
  `kubectl get pods -A` 에서 `coredns`, `calico-node`, `etcd-cp1` 가 Running. `kubectl -n kube-system get pod etcd-cp1 -o jsonpath='{.spec.containers[0].image}'` = `harbor.local/k8s/etcd:...`.

### 단계 7. w1, w2: 조인
`$OUT_DIR/join-worker.sh`(cp1 산출물, 토큰 포함 → 안전하게 전달)를 각 워커로 복사.
```bash
sudo bash k1-airgap/nodes/30-join.sh /path/join-worker.sh
```
- **체크포인트 7**: cp1 에서 `kubectl get nodes` → 3개 모두 `Ready`.

### 단계 8. 애드온: MetalLB → ingress-nginx → 샘플
Helm 바이너리와 차트는 번들의 `files/`, `charts/` 사용. 사전: `source env.sh`.
```bash
# MetalLB (L2 전용: frr 비활성; 이미지 경로를 Harbor 로)
helm install metallb $BUNDLE_DIR/charts/metallb-*.tgz -n metallb-system --create-namespace \
  --set controller.image.repository=harbor.local/metallb/controller \
  --set controller.image.tag=$METALLB_VERSION \
  --set speaker.image.repository=harbor.local/metallb/speaker \
  --set speaker.image.tag=$METALLB_VERSION \
  --set speaker.frr.enabled=false
kubectl -n metallb-system rollout status deploy/metallb-controller
envsubst < k1-airgap/addons/metallb-config.yaml | kubectl apply -f -

# ingress-nginx
helm install ingress-nginx $BUNDLE_DIR/charts/ingress-nginx-*.tgz -n ingress-nginx --create-namespace \
  -f k1-airgap/addons/ingress-nginx-values.yaml

# 샘플
kubectl apply -f k1-airgap/addons/sample-app.yaml
```
- **체크포인트 8 (기대 출력)**
  ```
  $ kubectl -n ingress-nginx get svc ingress-nginx-controller
  NAME                       TYPE           EXTERNAL-IP     PORT(S)
  ingress-nginx-controller   LoadBalancer   10.10.10.200    80:3xxxx/TCP,443:3xxxx/TCP
  $ kubectl -n sample get pods              # 2/2 Running, image 는 harbor.local/library/nginx
  ```
  같은 L2 대역의 PC 에서 Host 헤더 `sample.local` 로 `EXTERNAL-IP:80` 요청 → nginx 기본 페이지(HTTP 200).
- MetalLB `speaker` 는 hostNetwork 로 ARP 응답. 가상화 환경에서는 NIC 의 promiscuous/MAC 필터 허용 확인.

### 단계 9. (선택) 클러스터 내 Harbor, 관측성
- B 방식 Harbor: 노드마다 `ctr -n k8s.io images import $BUNDLE_DIR/images/docker.io_goharbor_*.tar` 후 `harbor-values.yaml` 의 주석대로 설치.
- 관측성: `WITH_OBS=1` 로 번들 제작 시 monitoring 프로젝트 이미지가 포함된다. 차트·values 는 `k2-playbook/observability/` 참고.

## 3. 롤백
| 상황 | 롤백 |
|---|---|
| 노드 조인 실패/재시도 | 해당 노드 `sudo kubeadm reset -f && sudo rm -rf /etc/cni/net.d $HOME/.kube` → 30-join 재실행. cp1 에서 `kubectl delete node <name>` |
| init 실패 | cp1 `kubeadm reset -f`, `/etc/kubernetes`, `/var/lib/etcd` 정리 → 원인 수정 후 20 재실행 |
| 애드온 오설정 | `helm rollback <release> <rev> -n <ns>` 또는 `helm uninstall`; MetalLB 풀은 `kubectl delete -f` 후 재적용 |
| containerd 설정 오류 | `/etc/containerd/config.toml` 재생성(10 재실행), `systemctl restart containerd`; 이전 파일은 직접 백업 후 작업 권장 |
| 번들 손상 | 02-verify FAIL → 해당 파일만 재반입 후 `SHA256SUMS` 로 재검증 |
| Harbor 장애 | 호스트에서 `docker compose -f /opt/harbor/docker-compose.yml restart`; 데이터는 `/data/harbor` 백업 |

## 4. 트러블슈팅
| 증상 | 점검 | 원인 / 조치 |
|---|---|---|
| `x509: certificate signed by unknown authority` | `ls /etc/containerd/certs.d/harbor.local/` | CA 미배포/경로 오류. `ca.crt` 복사 후 10 재실행. SAN 에 harbor.local 포함 여부 `openssl x509 -in harbor.crt -noout -ext subjectAltName` |
| `ErrImagePull` / `ImagePullBackOff` (kube-system) | `crictl pull <이미지>`, `kubectl describe pod` | 이미지 경로가 `harbor.local/k8s/...` 와 불일치(프로젝트/태그), Harbor 프로젝트 비공개+인증 없음(`public:true` 확인) |
| 파드 샌드박스 생성 실패 (`pause` pull) | `grep sandbox /etc/containerd/config.toml` | sandbox 이미지가 아직 `registry.k8s.io`(미반입). 10 재실행 후 containerd 재시작 |
| `kubeadm init` 이 preflight 에서 중단 | 출력 메시지 | swap, `br_netfilter`, `ip_forward`, CRI 소켓 확인(00 재실행) |
| 노드 `NotReady` | `kubectl -n kube-system get pods -o wide`, `journalctl -u kubelet` | Calico 이미지 pull 실패 / CIDR 불일치(`POD_CIDR` 와 `calico-node` 의 `CALICO_IPV4POOL_CIDR`) |
| kubelet cgroup 오류 | `crictl info | grep -i cgroup` | `SystemdCgroup=true` 와 kubelet `cgroupDriver: systemd` 일치 확인 |
| `EXTERNAL-IP <pending>` | `kubectl -n metallb-system logs ds/metallb-speaker` | IPAddressPool 미적용, 풀 IP 가 노드 대역 밖/사용 중, speaker 이미지 pull 실패 |
| VIP 가 응답 없음 | 같은 L2 에서 `arping <VIP>` | 가상 스위치의 MAC 위조/promiscuous 차단, VLAN 불일치 |
| Ingress 404/503 | `kubectl -n sample get ep`, `kubectl get ingressclass` | `ingressClassName: nginx` 불일치, 엔드포인트 없음(Readiness 실패) |
| 토큰 만료 (`join` 인증 실패) | cp1 `kubeadm token list` | `kubeadm token create --print-join-command` 로 재발급 |
| `docker push` 시 `413`/EOF | ingress 경유 Harbor | `proxy-body-size: "0"` 설정(harbor-values/ingress 어노테이션) |
| 체크섬 FAIL | `sha256sum -c SHA256SUMS` | 매체 오류. 해당 파일 재복사 |

## 5. 변수로 바꿀 수 있는 것 (env.sh)
`K8S_VERSION`, `HARBOR_HOST`, `HARBOR_IP`, `CP_IP`, `W1_IP`, `W2_IP`, `METALLB_POOL`, `POD_CIDR`, `SERVICE_CIDR`, `BUNDLE_DIR`, `WITH_OBS`.
예: `K8S_VERSION=v1.34.2 HARBOR_HOST=registry.corp.local bash nodes/20-kubeadm-init.sh`. 단 `addons/*-values.yaml` 의 하드코딩된 `harbor.local`·태그는 함께 수정해야 한다.

## 부록: 관측 스택 설치 시 주의
- Grafana 관리자 비밀번호는 파일에 없다: `helm upgrade --install ... --set grafana.adminPassword="$GRAFANA_PW"`.
- `#obs` 이미지는 `WITH_OBS=1`로 번들링하며, Harbor 경로는 `prometheus/…`, `grafana/…`, `prometheus-operator/…`, `kube-state-metrics/…` (kube-prometheus-stack `global.imageRegistry: harbor.local`과 일치). 이 프로젝트들을 Harbor에 먼저 생성해야 한다.
