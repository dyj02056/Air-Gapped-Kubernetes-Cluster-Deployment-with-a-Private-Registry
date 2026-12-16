# Air-Gapped K8s + 장애 플레이북 Implementation Plan

> **For agentic workers:** superpowers:subagent-driven-development / executing-plans. 체크박스로 추적.

**Goal:** K-1 폐쇄망 구축 패키지, K-2 장애 10종 플레이북, 이를 보여 주는 Next.js 정적 대시보드와 README를 만든다.
**Architecture:** 콘텐츠는 `k1-airgap/`, `k2-playbook/`의 파일이 단일 소스. `web/`(Next.js 정적 export)이 빌드 시 읽어 표시. 백엔드·DB 없음.
**Tech Stack:** Next.js 16.5, React 19, TypeScript, Tailwind 4, Vitest, Playwright.
**Spec:** docs/01-prd.md, docs/01-tech-stack.md

## Global Constraints
- 외부 서비스 비허용(배포·Neon·push 없음). 시크릿 커밋 금지.
- 폐쇄망 절차(`k1-airgap/nodes`, `addons`)에 인터넷 URL 의존 명령 금지: 이미지는 `harbor.local/...`, 번들은 로컬 경로.
- 한국어 문서, 코드 식별자는 영어. K8s 버전·Harbor 도메인은 변수(`k1-airgap/env.sh`).
- 시나리오 스키마(아래 Task 2 `Scenario`)를 웹과 k2 파일이 공유.

## Review Focus
- 시나리오 JSON 필드 누락 → 웹 빌드 실패가 아니라 테스트에서 먼저 실패.
- 모바일 폭에서 다이어그램·표 가로 넘침.
- 시나리오 번호/slug 중복.
- 쉘 스크립트 문법 오류(`bash -n`).
- YAML 파싱 불가한 매니페스트.

### Task 1: 스켈레톤 + 스모크
Files: `web/` (create-next-app 구성, vitest, playwright), `web/lib/` . Produces: `npm run build`, `npm test` 통과.
- [ ] web 스캐폴드, 홈 페이지 "Hello", 테스트 1개, `npm test`·`npm run build` 통과, 커밋.

### Task 2: 시나리오 스키마·로더 (TDD)
Files: `web/lib/scenarios.ts`, `web/lib/scenarios.test.ts`.
Produces: `type Scenario = {id:string;slug:string;title:string;severity:'high'|'medium'|'low';category:'Pod'|'Node'|'Storage'|'Network'|'Resource';status:string;symptom:string;reproduce:string[];diagnose:{step:string;command:string;look:string}[];rootCause:string;fix:string[];prevent:string[];alert:{name:string;expr:string};lokiQuery:string}`; `loadScenarios(root?:string):Scenario[]` (id 정렬, 검증 실패 시 throw), `validateScenario(x:unknown):Scenario`.
- [ ] 테스트: 10개 로드, id/slug 유일, diagnose ≥3, 필드 누락 시 throw. 구현 후 통과.

### Task 3: K-2 시나리오 10종 콘텐츠
Files: `k2-playbook/scenarios/NN-slug/{scenario.json,broken.yaml,fixed.yaml}`, `k2-playbook/observability/*`, `k2-playbook/TRAINING.md`.
- [ ] 10개 시나리오(PRD 목록), broken/fixed YAML 파싱 가능, PrometheusRule(알림 10개)·kube-prometheus-stack/loki values. 테스트: YAML 파싱(`web/lib/k2-yaml.test.ts`).

### Task 4: K-1 구축 패키지
Files: `k1-airgap/{env.sh,bundle/*,nodes/*,addons/*,RUNBOOK.md}`.
- [ ] 반입 목록·save/load/push 스크립트, 노드 스크립트(prereq, containerd mirror, kubeadm init/join config), MetalLB·ingress-nginx·Harbor 값. 테스트: `bash -n`, 인터넷 URL 금지 grep, YAML 파싱(`web/lib/k1.test.ts`).

### Task 5: 대시보드 UI
Files: `web/app/**`, `web/components/**`.
- [ ] 개요, K-1 아키텍처 SVG·반입 흐름 stepper, K-2 카드 그리드·상세, 증상 결정트리, 인쇄 교육 페이지, 다크모드. 컴포넌트 단위 테스트.

### Task 6: README + 시각화 이미지
Files: `README.md`, `docs/images/*.svg`.
- [ ] 아키텍처·반입 흐름·진단 플로우 SVG, README에 포함, 실행 방법.

### Task 7: E2E
Files: `web/e2e/*.spec.ts`. 
- [ ] 홈→시나리오 상세→진단 stepper, 모바일 뷰 가로 스크롤 없음 검사.
