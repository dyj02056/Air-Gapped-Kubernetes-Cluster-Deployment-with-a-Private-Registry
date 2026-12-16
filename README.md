<p align="center">
  <img src="docs/images/icon.svg" width="128" height="128" alt="Air-Gapped K8s 아이콘">
</p>

# Air-Gapped K8s 구축 · 장애 10종 플레이북

> 외부망 없는 **폐쇄망**에서 쿠버네티스를 구축(K-1)하고, 현장에서 자주 만나는 **장애 10종**을 같은 순서로 진단(K-2)하도록 돕는 실행 가능한 산출물 + 교육용 대시보드.

![대시보드 홈](docs/images/dashboard-home.png)

| K-1 구축 | K-2 장애 10종 |
|---|---|
| ![K-1](docs/images/dashboard-k1.png) | ![K-2](docs/images/dashboard-k2.png) |

## 한눈에 보기

| | K-1 구축형 | K-2 장애형 |
|---|---|---|
| 목표 | 3노드 폐쇄망 클러스터 + 사설 레지스트리 | 장애 10종 재현·진단·예방 교육 |
| 구성 | kubeadm · containerd · Calico · MetalLB · ingress-nginx · Harbor | kube-prometheus-stack · Loki · Alertmanager |
| 산출물 | `k1-airgap/` 스크립트·매니페스트·RUNBOOK | `k2-playbook/` 시나리오 10개·알림 규칙·교육 진행안 |
| 웹 | `/k1/` 아키텍처 · 반입 7단계 | `/k2/` 카드 · `/triage/` 증상별 진단 · `/training/` 인쇄용 |

## K-1 아키텍처

![아키텍처](docs/images/architecture.svg)

## 이미지 반입 흐름 (인터넷 → 매체 → 폐쇄망)

![반입 흐름](docs/images/import-flow.svg)

1. `bundle/01-pull-and-save.sh` — 인터넷 PC에서 pull·save·SHA256SUMS
2. 승인 매체로 반입
3. `bundle/02-verify.sh` — 무결성 검증
4. `bundle/03-load-and-push.sh` — load → `harbor.local` push
5. `nodes/*` — containerd mirror, kubeadm init/join (`imageRepository: harbor.local/k8s`)
6. `addons/*` — MetalLB, ingress-nginx

자세한 절차·체크포인트·롤백은 [k1-airgap/RUNBOOK.md](k1-airgap/RUNBOOK.md).

## K-2 장애 10종

공통 진단 순서:

![진단 순서](docs/images/triage-flow.svg)

| # | 증상(STATUS) | 분류 | 심각도 | 제목 |
|---|---|---|---|---|
| 01 | CrashLoopBackOff | Pod | high | CrashLoopBackOff: 컨테이너가 반복해서 종료됨 |
| 02 | ImagePullBackOff | Pod | high | ImagePullBackOff: 이미지를 가져오지 못함 |
| 03 | OOMKilled | Resource | high | OOMKilled: 메모리 한도 초과로 강제 종료 |
| 04 | Pending | Resource | medium | Pending: 클러스터 자원 부족으로 스케줄 불가 |
| 05 | Pending | Storage | medium | Pending: PVC 미바인딩(PV/StorageClass 오류) |
| 06 | NotReady | Node | high | Node NotReady: kubelet 중단으로 노드 이상 |
| 07 | CreateContainerConfigError | Pod | medium | CreateContainerConfigError: ConfigMap/Secret 누락 |
| 08 | Running (0/1 Ready) | Network | high | Readiness 실패: Service 엔드포인트 없음 |
| 09 | 502 Bad Gateway / 503 Service Unavailable | Network | high | Ingress 502/503: 백엔드 연결 실패 |
| 10 | Evicted | Node | medium | Evicted: 노드 압박(디스크/메모리)으로 Pod 축출 |

각 시나리오 폴더(`k2-playbook/scenarios/NN-slug/`)에 `scenario.json`(증상·진단 순서·원인·해결·예방·알림·LogQL), `broken.yaml`(재현), `fixed.yaml`(해결)이 있습니다. 관측 설정은 `k2-playbook/observability/`, 교육 진행안은 [k2-playbook/TRAINING.md](k2-playbook/TRAINING.md).

| 시나리오 상세 (7단계 장애 위치 + 진단 타임라인) | 증상별 진단 |
|---|---|
| ![상세](docs/images/dashboard-detail.png) | ![진단](docs/images/dashboard-triage.png) |

## 대시보드 실행

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm test           # 단위 테스트 (35)
npm run build      # 정적 export → web/out
npm run e2e        # Playwright (build 후, 로컬 Chrome 필요)
```

콘텐츠(`k1-airgap/`, `k2-playbook/`)가 단일 소스이며 대시보드는 빌드 때 읽어 표시합니다. 백엔드·DB는 없습니다(Neon 불필요).

## 한계 (정직한 고지)

- 이 저장소의 스크립트·매니페스트는 **문법·구조 검증**(bash -n, YAML 파싱, 인터넷 의존 금지 검사)만 자동화돼 있고, **실제 3노드 클러스터·Harbor·장애 재현은 실행해 보지 않았습니다.** 현장 적용 전 테스트 환경에서 RUNBOOK 체크포인트로 확인하세요. 상세: [docs/05-test-report.md](docs/05-test-report.md)
- 버전(K8s/Calico/MetalLB/ingress-nginx/Harbor)은 `k1-airgap/env.sh` 기본값이며 반입 전 외부망에서 재확인이 필요합니다.
- 배포: https://k8s-airgap-playbook.vercel.app (Vercel, 정적 사이트).

## 문서

`docs/00-intake.md` … `docs/07-wrapup.md` — 개발 단계별 기록.
