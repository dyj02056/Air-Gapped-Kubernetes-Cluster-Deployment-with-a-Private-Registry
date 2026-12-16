# 00. 접수 (Intake)

## 목표
폐쇄망(air-gapped) 가정 K8s 클러스터 구축 가이드(K-1)와 K8s 장애 10종 트러블슈팅 플레이북(K-2)을, 실행 가능한 매니페스트·스크립트와 한눈에 보이는 README/웹 대시보드로 제작한다.

## 원문 주제
- K-1(구축형): kubeadm + containerd 3노드, MetalLB, Ingress, Harbor 사설 레지스트리, 외부망 없이 이미지 반입 절차.
- K-2(장애형): CrashLoopBackOff, ImagePullBackOff, OOMKilled, Pending, NotReady, PV 오류 등 10종 재현, kube-prometheus-stack/Loki/Alertmanager 관측, 증상별 진단 순서, "고객 교육 자료".
- 요구: DB는 Neon, 배포는 Vercel(필요 시), README와 시각화 웹페이지는 가독성 높게.

## 제약
- 환경: Windows 11, Docker Desktop(kubectl 포함), Node 설치됨, kind 없음. 실제 3노드 VM 폐쇄망은 샌드박스에서 검증 불가.
- 클라우드 배포·계정 생성은 허용 확인 전까지 mock/문서로 격리.

## 가정
- 정적 교육 자료 사이트는 DB 불필요(Neon 미사용 예정).
- 사전 점검: 필요한 스킬·Agent 도구 모두 사용 가능, 대체 없음.
