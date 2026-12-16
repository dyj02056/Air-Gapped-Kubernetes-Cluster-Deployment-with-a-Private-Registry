# 01. 기술 스택 (조사일 2026-12-16, npm registry 실측)

## 확정 선택
| 영역 | 선택 | 등급 | 비고 |
|---|---|---|---|
| 모드 | 전체 | - | |
| 범위 | K-1 + K-2 한 저장소(모노레포) | - | |
| 플랫폼 | 웹(정적 교육 대시보드) + 인프라 산출물(YAML/Shell) | A | |
| 프레임워크 | Next.js 16.5.2 + React 19.3.1 + TypeScript | A | 정적 export |
| 스타일 | Tailwind CSS 4.3.5 | | 오픈소스 패키지는 비질문 |
| 다이어그램 | 손수 만든 인라인 SVG/React (mermaid 12 후보) | | |
| 테스트 | Vitest + Playwright 1.66 (E2E) | | |
| 백엔드·DB | 없음 (Neon 불필요: 콘텐츠는 빌드 타임 정적 데이터) | | 사용자 허용 안 함 |
| 배포 | 허용 안 함 → Vercel 배포는 문서(`docs/deploy-vercel.md`)로만 | | 최종 보고 질문 |

## 외부 서비스
- 허용: 없음. 비허용: Vercel 배포, Neon, GitHub push.

## 인프라 산출물 스택(문서·스크립트 대상)
Kubernetes 1.36.x(kubectl client v1.36.1 확인), kubeadm, containerd, MetalLB, ingress-nginx, Harbor, kube-prometheus-stack, Loki, Alertmanager. 폐쇄망에서 실제 3노드 VM 검증은 불가 → `05-test-report.md`에 "검증 불가"로 기록. 매니페스트는 `kubectl --dry-run=client`/YAML 문법 검증 범위까지.

## 기각안
Vite+React(라우팅·SSG 수작업), Astro(사용자는 Next 선택).
