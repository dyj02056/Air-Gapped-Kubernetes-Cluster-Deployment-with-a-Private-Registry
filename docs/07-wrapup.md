# 07. 마무리

## 결과 요약
- K-1: `k1-airgap/` — env.sh, 반입 번들 스크립트 4개, 노드 스크립트·kubeadm 설정, MetalLB/ingress-nginx/Harbor 값, RUNBOOK(9단계).
- K-2: `k2-playbook/` — 장애 10종(재현/해결 YAML, 진단 6단계, 알림 규칙, LogQL), 관측 스택 설정, TRAINING.md.
- 웹: `web/` — Next.js 16 정적 대시보드(개요, K-1, K-2 목록·상세 10, 증상별 진단, 인쇄용 교육). 테스트 29개, 커버리지 90%/97%(Stmts/Lines), E2E 9개 통과.
- README: 스크린샷 5장 + SVG 3종.
- 브랜치 처리: 로컬 main에서 직접 작업(병합·push·PR·배포 없음).

## 남은 과제
1. 실제 VM 3대 + Harbor에서 RUNBOOK 검증(검증 불가 항목은 05 보고서).
2. 보안 MEDIUM 잔여: `--nogpgcheck`/서명 미검증, 비밀번호가 프로세스 인자에 노출, ingress admission webhook 비활성.
3. 이미지 버전을 외부망에서 `kubeadm config images list`로 재확인, 이미지 태그 하드코딩(harbor/ingress values)을 env.sh와 동기화.
4. 교육용 슬라이드·영상 등 추가 자료는 범위 밖.
5. Vercel 배포 완료(2026-12-16, 사용자 승인): https://k8s-airgap-playbook.vercel.app (팀 jsw7, `web/out` 정적 업로드). 6개 경로 HTTP 200 확인.

## 2차 개선 (2026-12-16): 대시보드 시각화 재구성
- 긴 설명을 줄이고 도식 중심으로 변경: 7단계 파드 생애주기 SVG(장애 위치 ✖ 표시), 분류·심각도·이미지 프로젝트별 막대 차트, 3구역 반입 파이프라인, 주소 맵, 카드별 장애 단계 바.
- 상세 페이지: 장애 위치 → 진단 타임라인 → 원인/해결/예방 3칸, 알림·재현은 접기.
- 테스트 35개, E2E 9개 통과. GitHub push(origin/main), Vercel 재배포 완료.
