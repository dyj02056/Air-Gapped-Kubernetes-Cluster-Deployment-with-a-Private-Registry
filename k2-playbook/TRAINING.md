# K-2 장애 대응 교육 진행 가이드

폐쇄망 쿠버네티스(kubeadm 3노드, Harbor `harbor.local`)에서 자주 만나는 장애 10종을 직접 재현하고 진단·복구하는 실습 교육이다.

## 사전 준비
- 클러스터 접근(`kubectl`), 모니터링 스택 설치(`observability/` 참고), Harbor에 `busybox:1.36`, `nginx:1.27` 이미지 반입 완료.
- 실습 네임스페이스는 `k2-lab`. 각 시나리오 종료 후 `kubectl delete -f broken.yaml` 로 정리한다.
- 06번(노드)은 워커 노드 SSH 권한이 필요하며 실습 대상 노드는 강사가 지정한다.

## 공통 진단 순서
모든 장애는 아래 순서로 범위를 좁힌다. 넓게 보고 점점 구체적으로 내려간다.

1. **describe** — `kubectl -n <ns> describe pod <pod>`: 상태, Last State(Reason/Exit Code), 리소스 설정, 프로브 설정 확인.
2. **events** — `kubectl -n <ns> get events --sort-by=.lastTimestamp`: 스케줄·이미지·볼륨·프로브 실패 메시지를 시간순으로 확인.
3. **logs --previous** — `kubectl -n <ns> logs <pod> --previous`: 재시작 전 컨테이너의 마지막 로그. 현재 로그가 비어 있어도 원인이 남아 있다.
4. **top** — `kubectl top pod/node`: 실제 CPU/메모리 사용량. requests/limits와 비교.
5. **node** — `kubectl describe node <node>`, `journalctl -u kubelet`: 노드 조건(Pressure), kubelet/containerd 상태.

> 증상별 첫 분기: Pending이면 events(스케줄/볼륨), ContainerCreating/ConfigError면 events+describe, Running인데 접속 불가면 endpoints/Ingress, 재시작 반복이면 logs --previous.

## 장애 10종 요약

| # | 장애 | 분류 | 심각도 | 핵심 원인 | 알림 | 실습 |
|---|---|---|---|---|---|---|
| 01 | CrashLoopBackOff | Pod | high | 프로세스 즉시 종료(exit 1) | K2CrashLoopBackOff | 20분 |
| 02 | ImagePullBackOff | Pod | high | Harbor에 없는 태그 참조 | K2ImagePullBackOff | 20분 |
| 03 | OOMKilled | Resource | high | memory limit(64Mi) 초과 | K2OOMKilled | 20분 |
| 04 | Pending | Resource | medium | requests가 노드 용량 초과 | K2PodUnschedulable | 20분 |
| 05 | Pending | Storage | medium | 없는 StorageClass 지정 | K2PVCPending | 25분 |
| 06 | Node NotReady | Node | high | kubelet 중단(heartbeat 끊김) | K2NodeNotReady | 30분 |
| 07 | CreateContainerConfigError | Pod | medium | 참조 ConfigMap 없음 | K2CreateContainerConfigError | 20분 |
| 08 | Readiness 실패 | Network | high | 프로브 경로 오류(404) | K2NoReadyReplicas | 25분 |
| 09 | Ingress 502/503 | Network | high | Service targetPort 불일치 | K2Ingress5xx | 30분 |
| 10 | Evicted | Node | medium | ephemeral-storage/노드 압박 축출 | K2PodEvicted | 25분 |

## 실습 진행 방식 (시나리오 1개당)
1. 강사가 증상만 제시하고 `kubectl apply -f broken.yaml` 실행 (2분)
2. 수강생이 공통 진단 순서로 원인 추적 — `scenario.json`의 diagnose 순서는 정답지로 숨김 (10~15분)
3. 원인 공유 후 `fixed.yaml` 적용으로 복구 확인 (3분)
4. Grafana 알림 발생 확인, Loki 쿼리로 로그 조회, 예방책 토의 (5~10분)

## 실습 시간 배분
| 구간 | 내용 | 시간 |
|---|---|---|
| 도입 | 환경 소개, 공통 진단 순서, 관측 스택(Prometheus/Alertmanager/Loki) 안내 | 30분 |
| Pod 계열 | 01 CrashLoopBackOff, 02 ImagePullBackOff, 03 OOMKilled, 07 CreateContainerConfigError | 80분 |
| 스케줄·스토리지 | 04 Pending(자원), 05 Pending(PVC) | 45분 |
| 네트워크 | 08 Readiness/엔드포인트, 09 Ingress 502/503 | 55분 |
| 노드 | 06 NotReady, 10 Evicted | 55분 |
| 휴식 | 구간 사이 10분씩 | 30분 |
| 종합·정리 | 무작위 장애 1건 팀별 대응, 체크리스트 정리, Q&A | 30분 |
| **합계** | 시나리오 235분 + 도입 30 + 휴식 30 + 종합 30 | **325분** |

## 관측 스택 사용
- Prometheus 규칙: `observability/prometheus-rules.yaml` (시나리오당 알림 1개)
- Alertmanager: `observability/alertmanager-config.yaml` — 클러스터 내부 webhook 수신기로 전달
- Loki: 각 `scenario.json`의 `lokiQuery` 를 Grafana Explore에 붙여 사용
- 모든 이미지는 Harbor(`harbor.local/library/...`) 미러에서 가져오도록 values에 지정되어 있다.

## 유의 사항
- 실제 클러스터에서의 동작은 환경(CNI, 컨테이너 런타임, StorageClass)에 따라 다를 수 있다. 메시지 문구는 쿠버네티스 버전별로 조금씩 차이가 있다.
- 05번 fixed.yaml의 hostPath PV는 실습용이다. 운영에서는 CSI/NFS 등을 사용한다.
