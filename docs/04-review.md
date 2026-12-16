# 04. 검토 (ecc:security-reviewer 에이전트, 정적 검토, 2026-12-16)

방식: `ecc:security-review` 체크리스트를 `ecc:security-reviewer` 에이전트로 수행(읽기 전용). `npm audit`·shellcheck는 실행하지 않음.

## 1회차 결과
| 심각도 | 건수 | 처리 |
|---|---|---|
| CRITICAL | 0 | - |
| HIGH | 2 | **수정 완료** |
| MEDIUM | 6 | 3건 수정, 3건 잔여(아래) |
| LOW | 7 | 잔여(문서화) |

### HIGH (수정)
1. CoreDNS 이미지 경로 불일치(`kubeadm-config.yaml`) → `dns.imageRepository: ${K8S_IMAGE_REPO}/coredns` 추가.
2. `30-join.sh`가 파일 전체를 `bash -c`로 실행 → 한 줄·`kubeadm join` 접두·셸 메타문자 금지 검사 후 배열 인자로 실행, 사용 후 삭제 안내.

### MEDIUM
- 수정: `kubeadm init` 로그 umask 077 및 `--upload-certs` 제거, `HARBOR_PASSWORD` 문자 제한(sed 치환 보호), `envsubst` 변수 목록 한정.
- **잔여**: (a) kube-prometheus-stack `global.imageRegistry` 경로와 images.txt `#obs` 푸시 경로 불일치, Grafana 기본 비밀번호 `change-me-on-install` → 설치 시 `--set`으로 덮어쓰기(RUNBOOK 안내 필요). (b) `dnf --nogpgcheck`/`dpkg -i`는 SHA256SUMS 무결성에만 의존. (c) 비밀번호가 `curl -u`/`ctr --user` 인자로 노출. (d) ingress-nginx admission webhook 비활성(시나리오 09와 관련).
- LOW 잔여: 이미지 태그 하드코딩 drift, Harbor 프로젝트 public, CA 키 권한, helm repo add 가드, 노드명 cp1 고정, SELinux 처리 없음.

web/: 발견 없음(dangerouslySetInnerHTML/eval 없음, 정적 export).

## 게이트
CRITICAL·HIGH 0건(수정 후). 재검증: `bash -n` 및 29개 테스트 통과. 잔여 MEDIUM은 `07-wrapup.md`에 남은 과제로 기재.
