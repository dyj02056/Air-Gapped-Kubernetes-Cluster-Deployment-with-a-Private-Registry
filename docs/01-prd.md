# 01. 설계 문서 (PRD) — Air-Gapped K8s 구축 + 장애 플레이북

작성 2026-12-16 · 모드 전체 · 상태: **승인 대기(③)**

## 의도와 이유
고객사(정부·국방 등)는 폐쇄망이 흔하다고 가정한다. 영업·기술지원 인력이 (1) 외부망 없이 K8s+사설 레지스트리를 구축하는 표준 절차를 보여 주고 (2) 자주 터지는 장애 10종을 같은 순서로 진단하도록 교육할 수 있는 **실행 가능한 산출물 + 한눈에 보이는 교육용 웹**을 만든다.

## 목표 / 비목표 / 안티골
- 목표: K-1 구축 패키지(스크립트·매니페스트·런북), K-2 장애 10종(재현 매니페스트·진단 순서·알림 규칙), 이를 시각화한 정적 대시보드, 이미지·다이어그램이 있는 README.
- 비목표: 실제 3노드 VM 프로비저닝 자동화, 운영 HA(컨트롤플레인 3중화), Vercel 배포·Neon·push(허용 안 됨).
- 안티골: 폐쇄망 절차에 인터넷 의존 명령이 섞이는 것. 증상→원인 없이 명령어만 나열하는 문서.

## 범위와 구조 (단일 소스 원칙: 콘텐츠는 파일 한 곳, 웹은 읽어서 표시)
```
k1-airgap/  bundle/(반입 목록·save 스크립트·checksum)  nodes/(prereq, containerd, kubeadm init/join)
            addons/(metallb, ingress-nginx, harbor values)  RUNBOOK.md
k2-playbook/ scenarios/NN-이름/{scenario.json, broken.yaml, fixed.yaml}
            observability/(kube-prometheus-stack, loki, alert rules)  TRAINING.md
web/        Next.js 16 정적 export: 개요 · K-1 아키텍처/반입 흐름 · K-2 장애 카드 10종 · 증상별 진단 결정트리 · 인쇄용 교육 모드
docs/       단계 문서
```
- K-1 토폴로지: cp1(마스터)+w1+w2, 폐쇄망 대역 내 반입 호스트→Harbor(레지스트리), containerd mirror로 `harbor.local` 사용, `kubeadm --image-repository`. MetalLB L2 VIP 풀 → ingress-nginx LoadBalancer. 반입: 외부망 PC에서 이미지 목록 pull→`docker save`/tar+sha256 → 매체 반입 → `ctr/nerdctl load`→Harbor push.
- K-2 10종: CrashLoopBackOff, ImagePullBackOff, OOMKilled, Pending(자원 부족), Pending(PVC 미바인딩/PV 오류), 노드 NotReady(kubelet 중단), CreateContainerConfigError(ConfigMap/Secret 누락), Readiness 실패→Service 엔드포인트 없음, Ingress 502/503, Evicted(노드 압박). 각 시나리오: 증상, 재현, 진단 순서(kubectl/로그/메트릭), 원인, 해결, 예방, Alertmanager 규칙, Loki 쿼리.
- 웹은 `scenario.json`/매니페스트를 빌드 시 읽어 표시(백엔드·DB 없음).

## 접근 방법 비교
| 안 | 내용 | 장단 |
|---|---|---|
| A 문서만 | Markdown 위주 | 빠르나 시각화·교육 효과 약함 |
| **B 실행 산출물 + 정적 대시보드 (추천·선택안)** | 위 구조 | 샌드박스에서 문법·구조 자동검증 가능, 고객 시연 가능, 배포 불필요 |
| C 라이브 데모 클러스터 | kind로 전부 실제 구동 | 폐쇄망 3노드·Harbor TLS 재현 어려움, 현재 Docker 데몬 미가동이라 검증 불가 |

## 검증 가능 범위(정직하게)
- 가능: YAML 파싱·`kubectl --dry-run=client`(가능 시), `bash -n`, scenario 스키마 검사, 웹 단위·E2E 테스트, 빌드, 커버리지.
- **불가(문서에 명시)**: 실제 3노드 kubeadm 클러스터·Harbor·장애 재현의 실동작. 사용자가 확인하는 방법을 `05-test-report.md`에 기재.

## 대시보드 요구
한국어, 라이트/다크, 반응형, 접근성(대비·키보드), 증상 클릭 → 진단 단계 stepper, 노드/네트워크 다이어그램(SVG), 인쇄용 교육 페이지.

## 제 선택(사용자 합의 아님)
시나리오 10종 구성, 디렉터리명, Harbor 도메인 `harbor.local`, K8s 마이너 버전은 구현 시 최신 안정으로 두고 변수화.
