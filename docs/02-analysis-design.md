# 02. 분석·설계 (ecc:architect 결과 요약)

작성 2026-12-16 · 근거: 01-prd/01-tech-stack/01-plan

## 1. 구성요소
| 구성 | 책임 |
|---|---|
| `k1-airgap/env.sh` | 버전·도메인·IP 변수의 단일 소스 |
| `k1-airgap/bundle/` | 외부망 PC에서 이미지·바이너리 수집 → tar + sha256, 폐쇄망에서 검증·load·push |
| `k1-airgap/nodes/` | 노드 준비 → containerd mirror → kubeadm init/join |
| `k1-airgap/addons/` | CNI, MetalLB, ingress-nginx, Harbor 설정 |
| `k2-playbook/scenarios/NN-slug/` | 장애 1종 = 폴더 1개 (scenario.json, broken.yaml, fixed.yaml) |
| `k2-playbook/observability/` | kube-prometheus-stack/Loki values, PrometheusRule, Alertmanager |
| `web/lib` | 빌드 시 파일을 읽어 검증·로드(순수 함수) |
| `web/app`, `web/components` | 표시 전용(Server Component, 일부 Client) |

## 2. 데이터 모델
Scenario: id(2자리)/slug/title/severity(high|medium|low)/category(Pod|Node|Storage|Network|Resource)/status/symptom/reproduce[]/diagnose[{step,command,look}]≥3/rootCause/fix[]/prevent[]/alert{name,expr}/lokiQuery. 수작업 검증(의존성 없음). 결정트리는 category→status 그룹으로 파생.

## 3. 데이터 흐름
scenario.json·매니페스트 → `next build` 중 fs 로더 → validate(실패 시 빌드 중단) → `generateStaticParams` → `output:'export'` → `web/out/`(서버 없음).

## 4. 주요 결정
| 결정 | 이유 | 대안 |
|---|---|---|
| 콘텐츠는 파일이 단일 소스 | DB·백엔드 불필요, 검증 자동화 | MDX |
| **Harbor는 클러스터 밖 별도 VM(reg1, offline installer)** (PRD의 addons 위치에서 변경) | kubeadm이 이미지를 받기 전에 레지스트리가 필요(닭-달걀) | in-cluster Helm(부트스트랩 불가) |
| containerd `certs.d` mirror + 사설 CA | 매니페스트 이미지명 유지 | 이미지명 치환 |
| MetalLB L2 | BGP 장비 불필요 | NodePort |
| **CNI = Calico 추가** (PRD 누락분) | 노드 Ready 필수, NetworkPolicy 설명 | flannel |
| OS 패키지·바이너리(containerd, kubeadm, helm, harbor installer)도 반입 대상 | prereq 단계 필요 | - |

## 5. 위험과 자동 검사
| 위험 | 대응 |
|---|---|
| 폐쇄망 절차에 인터넷 의존 명령 | `k1.test.ts`: `nodes/`,`addons/`에서 curl/wget/apt-get update/helm repo add·외부 레지스트리 URL 금지 |
| 이미지 목록 누락 | images.txt 교차 검사 + RUNBOOK에 `kubeadm config images list` 대조 |
| 콘텐츠 드리프트 | alert.name이 PrometheusRule에 존재하는지 검사, 폴더 수=10 |
| 버전 하드코딩 | 버전은 env.sh에만 |
| 실동작 검증 불가 | 05-test-report에 명시 |

## 6. 네트워크 계획 (예시, env.sh로 변수화)
노드 대역 10.10.0.0/24: bastion .10, cp1 .11, w1 .12, w2 .13, reg1(Harbor, harbor.local) .20. MetalLB 풀 10.10.0.200–220, ingress VIP .200. Pod 192.168.0.0/16, Service 10.96.0.0/12.
포트: 6443(apiserver), 2379-2380(etcd), 10250(kubelet), 10257/10259, 30000-32767(NodePort), 179/TCP·4789/UDP(Calico), 7946(MetalLB), 80/443(ingress), 443(Harbor).
