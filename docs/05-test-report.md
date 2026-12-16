# 05. 테스트 보고서 (2026-12-16)

## 실제 실행 결과
| 항목 | 명령 | 결과 |
|---|---|---|
| 단위·콘텐츠 테스트 | `cd web && npx vitest run --coverage` | 4 파일 29 테스트 통과, 커버리지 Stmts 90.69% / Branch 85.18% / Funcs 100% / Lines 97.05% (80% 이상) |
| 빌드 | `npx next build` | 성공, 17개 정적 페이지(시나리오 상세 10 포함) |
| E2E | `npx playwright test` (로컬 Chrome) | 9 통과 |
| 쉘 문법 | `k1.test.ts` 내 `bash -n` 전 .sh | 통과 |
| YAML 파싱 | K-1/K-2 전 YAML | 통과 |
| 인터넷 의존 검사 | nodes/·addons/ 에 curl/wget/외부 URL 없음 | 통과 |
| 교차 검증 | 시나리오 alert ↔ PrometheusRule, 폴더명 ↔ id-slug, 웹 IP ↔ env.sh | 통과 |

E2E에서 모바일(375px) 가로 넘침 2건(`/k2/oomkilled/`, `/training/`)을 실제로 발견해 수정했고 재실행으로 통과를 확인했습니다.

## 검증 불가 (사용자가 직접 확인)
| 항목 | 사유 | 확인 방법 |
|---|---|---|
| 3노드 kubeadm 클러스터 구축 | VM·폐쇄망 없음, Docker 데몬 미가동 | 테스트 VM 3대에서 RUNBOOK 단계별 체크포인트 수행 |
| Harbor 설치·TLS·containerd mirror | 동일 | RUNBOOK 4~6단계, `crictl pull harbor.local/k8s/pause:<tag>` |
| MetalLB/ingress VIP 할당 | 동일 | `kubectl get svc -n ingress-nginx` 에서 EXTERNAL-IP 확인 |
| 장애 10종 실제 재현·알림 발화 | 클러스터·관측 스택 없음 | `kubectl apply -f broken.yaml` 후 시나리오 진단 순서 수행, Alertmanager 확인 |
| 이미지 버전 존재 여부 | 외부망 조회 안 함 | 외부망에서 `kubeadm config images list` 대조 |
| `kubectl --dry-run` | 클러스터 API 없음 | 클러스터에서 `kubectl apply --dry-run=server` |
| 다크모드·실제 인쇄 | 자동 검증 안 함 | 브라우저에서 prefers-color-scheme / Ctrl+P |
