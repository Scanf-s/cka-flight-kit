# CKA Flight Kit 사용 가이드

Kubernetes v1.37을 대상으로 만든 개인 연습 자료입니다. 실제 시험에서는 이 키트를 사용하지 마세요.

## 지금 이 Mac에서 시작하기

이미 준비 검사를 통과했다면 인터넷이 필요 없습니다. Docker Desktop이 실행 중인 상태에서 키트 폴더의 Terminal을 여세요.

```bash
./start.command
```

오른쪽 위 **AI 튜터**에서 현재 문제에 관해 질문하세요. 같은 실습의 최근 대화 최대 3회분을 참고합니다. 모의시험 중에는 튜터가 잠깁니다. 튜터 없이 열려면 `./start.command --no-ai`를 사용하세요.

실습을 마치면 처음 열린 실습 셸에서 `exit`를 입력하세요. 이번에 띄운 AI 서버, 모델 프로세스와 임시 연결 파일을 정리합니다. 브라우저 탭만 닫으면 모델 메모리 해제를 요청하며 셸과 서버는 유지됩니다. 기존 Docker 리소스와 클러스터는 유지합니다. 자세한 사용법은 문서 탭에서 **AI 튜터 사용법**을 검색하세요.

첫 블록에서 L01을 선택합니다. 브라우저를 왼쪽, 전용 셸을 오른쪽에 두세요. 명령은 직접 입력하거나 복사합니다. 브라우저가 셸을 실행하거나 결과를 읽지 않습니다. 시작 전에 `kubectl config current-context`가 `k3d-cka-flight`인지 대조하세요. 셸에서 `k`는 kubectl입니다. `exit`로 나가면 기존 터미널 환경으로 복귀합니다.

### 처음 배우는 순서

1. **개념**에서 핵심 원리를 읽고 영어 과제에서 리소스 종류, 이름, 네임스페이스를 찾습니다.
2. **예측**에서 예상 결과를 선택하고 이유를 확인합니다. 틀리면 다시 선택하세요. 이 선택은 점수에 들어가지 않습니다.
3. **실습**에서 한 번에 한 단계씩 실행합니다. 화면과 다른 결과가 나오면 다음 단계로 이동하기 전에 이벤트를 확인합니다. 오류 재현 단계에서는 실패가 정상일 수 있습니다.
4. **검증**에서 명령 결과와 판정 기준을 대조해 정답 또는 오답을 누릅니다. 메모에는 관찰한 증상, 원인, 복구에 쓴 명령을 적습니다.
5. **영어 문제만**으로 바꿔 타이머를 켜고 다시 풉니다. 힌트와 정답은 직접 펼치기 전까지 보이지 않습니다. 처음부터 버튼은 학습 화면 위치와 예측 답만 초기화합니다. 클러스터의 리소스는 그대로 남습니다.

각 문제의 단계, 메모와 오답 이력은 해당 브라우저의 localStorage에 저장됩니다. 평소 사용하는 일반 창과 같은 파일 경로를 유지하세요. 파일 이동, 브라우저 변경, 비공개 창 종료, 사이트 데이터 삭제 시 이전 진도가 보이지 않을 수 있습니다. 타이머는 한 문제씩 사용합니다. 문서 화면으로 이동해도 오른쪽 위의 남은 시간을 누르면 돌아옵니다.

### 실습 간 연결

- L04의 web은 L05, L09, L12에서 사용합니다. L12 → L13 → L14 → L15 → L16 순서로 진행합니다. 각 장애를 복구한 뒤 다음 과제로 갑니다. L17에는 L12, L29에는 L13이 필요합니다.
- L10에서 추가한 라벨이 L11에 필요합니다. L11에서 추가한 taint는 반드시 해제하세요. L28도 uncordon까지 마칩니다.
- L19의 PVC와 파일을 보존한 채 L20으로 갑니다. L21은 같은 네임스페이스의 별도 요청을 사용합니다.
- L30–33은 별도 Linux VM을 위한 문서 학습입니다. kubeadm 설치와 업그레이드, systemd와 static Pod 복구, etcd 복원은 이 Mac의 K3s에서 실행하지 않습니다.
- 일부 독립 Pod는 sleep이 끝나면 다시 시작됩니다. 재실습에서 AlreadyExists를 보면 먼저 실습용 이름과 현재 상태를 확인하세요. 남의 리소스를 삭제하거나 덮어쓰지 마세요.

## 자료 검색

`/`로 검색창을 열고 여러 단어를 공백으로 구분하면 모두 포함한 문서를 찾습니다. 예를 들어 `readinessProbe httpGet`을 입력하세요. 제목과 경로, 본문 및 삽입 예제를 검색합니다. 본문 일치 위치 버튼이나 ⌘F를 사용할 수 있습니다. 공식 문서 96개, 공식 예제 105개(YAML 104개와 nginx 설정 1개), 실습 파일과 개인 학습 자료를 구분했습니다.

공식 예제는 읽기용입니다. 이미지 태그, 외부 URL, 설치 조건이 로컬 환경과 다를 수 있습니다. 실제 실행에는 labs 폴더의 예제와 캐시된 `nginx:1.27-alpine`, `busybox:1.36.1`, `redis:7-alpine`을 우선 사용하세요.

## 120분 모의시험

키트 폴더에서 새 전용 셸을 엽니다. 일반 실습 셸 안에 있다면 먼저 exit로 나가세요.

```bash
./mock.command
```

새 회차마다 `cka-mock-`으로 시작하는 빈 네임스페이스와 장애 리소스를 만듭니다. 이전 환경은 삭제하지 않습니다. 모의시험 화면에서 시작을 누르기 전에 아래 명령으로 대상과 준비 상태를 확인하세요. 일부 워크로드의 실패는 의도된 것입니다.

```bash
echo "$M"
m get pods,svc,pvc
m wait --for=condition=Ready pod/probe pod/catalog pod/writer --timeout=120s
```

- `m`은 해당 회차의 `kubectl -n "$M"`입니다. Helm은 `-n "$M"`을 직접 붙입니다. 창을 닫았다면 `./mock.command resume`으로 가장 최근 회차를 엽니다.
- 실기 16개, 총 100점입니다. 문제 해결 30점, 클러스터 25점, 네트워크 20점, 워크로드 15점, 스토리지 10점입니다. 연습 통과선은 66점입니다.
- 문제를 풀고 검증 명령과 기준을 읽은 뒤 성공 또는 미해결을 누릅니다. 이 키트는 자가 채점 방식입니다. 미채점은 0점입니다. 별표를 달면 돌아올 문제를 찾기 쉽습니다.
- 120분이 지나면 자동 제출됩니다. 잠자기와 탭을 닫은 시간도 포함합니다. 닫혀 있었다면 다시 여는 순간 만료를 처리합니다. 제출 후 정답과 해설, 영역별 점수, 오답을 확인합니다.
- 재응시는 새 환경에서 같은 문제 세트를 반복합니다. 점수 이력과 메모는 보존됩니다. 이전 네임스페이스도 남아 있으므로 반복 전에 자원 사용량을 확인하세요.

## 탑승 전 점검과 복구

기존에 접속해 PASS를 확인했다면 준비 스크립트를 다시 실행할 필요가 없습니다. ZIP을 새 폴더에 풀었다면 Docker 이미지나 자격 증명이 포함되지 않으므로 **같은 Mac에 이미 있는** cka-flight에 `./connect.command`로 먼저 연결하세요. 전용 kubeconfig만 생성하고 검증합니다.

1. 새 Mac이거나 캐시가 비었다면 온라인에서 Docker Desktop, Homebrew, Python 3을 준비하고 `./prepare-online.command`를 실행합니다. k3d, kubectl, Helm이 없으면 설치하고 세 노드 각각의 CRI 저장소로 직접 pull합니다.
2. 비행 전 Wi-Fi와 핫스팟, 유선 네트워크를 모두 끕니다. Docker Desktop은 실행해 둡니다. `./verify-offline.command`를 실행합니다. 검사에는 새 임시 네임스페이스를 쓰고 종료 시 삭제합니다.
3. `PASS`와 `9/9`를 확인합니다. 세 노드에서 Never로 세 이미지씩 기동하고, CoreDNS, HTTP Service, Redis PONG, PVC 쓰기와 읽기, Gateway 스키마, Helm과 Kustomize 렌더링을 확인합니다. 스크립트는 Mac의 연결 차단 여부를 감지하지 않습니다.
4. 네트워크를 끈 채 브라우저에서 index.html을 새로 열고 검색, 예제 복사, 다크모드, L01에서 메모 저장 후 새로고침을 확인합니다. 비행 중에는 Docker 이미지 정리, 클러스터 삭제, 환경 업데이트를 피하세요.

| 증상 | 먼저 확인할 사항 |
|---|---|
| Docker 연결 실패 | Docker Desktop의 엔진 준비를 기다립니다. `k3d cluster list`에서 cka-flight가 정지 상태라면 `k3d cluster start cka-flight` 후 검사합니다. |
| Wrong context 또는 전용 설정 없음 | 작업을 중지하고 키트 루트에서 `./connect.command`를 실행합니다. 개인 kubeconfig를 복사하거나 바꾸지 않습니다. |
| digest not found 또는 태그 누락 | Docker Desktop과 노드의 이미지 저장소는 별개입니다. 인터넷이 있을 때 준비 스크립트로 각 노드에 직접 pull합니다. k3d image import는 필요 없습니다. |
| Pod가 Pending | describe pod의 Events에서 nodeSelector, taint, 요청량, PVC를 확인합니다. local-path의 WaitForFirstConsumer는 소비자 생성 전까지 대기할 수 있습니다. |
| HTTP 실패 | L13–16의 순서로 DNS → EndpointSlice 주소 → targetPort → NetworkPolicy를 대조합니다. |
| 실습이 끊김 | L11은 본인이 추가한 practice taint를 제거하고, L28은 본인이 차단한 agent-0을 uncordon 합니다. 해당 문제의 마지막 단계에 명령이 있습니다. |
| 복사 버튼이 작동하지 않음 | 선택된 코드를 ⌘C로 직접 복사합니다. 빈 화면이라면 ZIP 전체를 풀고 index.html과 site 폴더가 나란히 있는지 확인합니다. |
| 파일 실행 권한 오류 | 검토한 키트 폴더에서만 `chmod +x ./*.command`를 실행합니다. |
| 모의시험에서 m이 없음 | 새 Terminal에서 키트 폴더로 이동한 뒤 `./mock.command resume`을 실행합니다. |

`runtime/kubeconfig.yaml`에는 자격 증명이 있습니다. runtime 폴더를 업로드하거나 공유하지 마세요. 루트 폴더 전체를 다시 압축하면 자격 증명이 포함될 수 있습니다.

## 실제 시험에서 참고할 수 있는 자료

이 사이트, 치트시트, 개인 메모, ZIP, 로컬 스크립트는 모두 시험 전 연습용입니다. Linux Foundation의 허용 자료 안내에 따르면 실제 시험은 시험 VM 내부에서 허용된 Kubernetes 문서와 블로그, Helm 문서, CKA용 Gateway API 문서와 문제별 Quick Reference를 이용합니다. Kubernetes 공식 문서 검색에서 외부 결과를 열지 마세요. 시험 직전 하단의 공식 자료 목록과 시험 화면의 안내를 다시 확인하세요.


## 현실적인 30시간 학습 계획
총 30시간의 공부 가능 시간은 비행시간과 같지 않다. 아래는 3h x 10 블록의 상한이며, 실제론 60~90분 단위로 쪼개고 휴식/수면을 확보한다. 각 블록의 복습/실습은 초과할 경우 다음 비행편으로 넘긴다.

| 시간 | 주제 | 실습 범위 |
|---|---|---|
| 1–3h | Cluster mental model, kubectl, YAML | L01–03 |
| 4–6h | Workload controllers, probes, rollouts | L04–07 |
| 7–9h | ConfigMap, Secret, resource requests, scheduling | L08–11 |
| 10–12h | Service, EndpointSlice, DNS | L12–15 |
| 13–15h | NetworkPolicy, Gateway API | L16–18 |
| 16–18h | Storage, PV/PVC, StorageClass | L19–21 |
| 19–21h | RBAC, Helm, Kustomize, CRD | L22–25 |
| 22–24h | 고장 복구, 로그/이벤트, 노드 | L26–29 |
| 25–27h | kubeadm, etcd, 인증서, 업그레이드 문서 | L30–33 |
| 28–30h | 2시간 모의시험 + 1시간 오답 | M01–M16 |

## 시험 운영
- 연습 기준은 2시간, 실기 15–20과제, 합격 66%. 준비 목표 80% 이상. 개인 문서/워크북은 시험 중 반입용이 아니다.
- 출제 배점: Troubleshooting 30%; Architecture/Installation/Configuration 25%; Services & Networking 20%; Workloads & Scheduling 15%; Storage 10%.
- 2시간 동안 15–20문제면 평균 6–8분. 어려운 문제는 표시 후 넘어간다.
- 공식 문서 검색 키워드, `kubectl explain ...`, `kubectl get ... -o yaml` 에 익숙해지기.
- 응시 직전 버전/허용 자료/구매 만료일/시뮬레이터 횟수를 LF 포털에서 반드시 재확인.

## 제한 사항
K3s는 실제 Kubernetes API를 사용하지만 kubeadm 기반 클러스터와 운영 모델이 다르다. 이 팩의 Gateway CRD는 YAML/API 스키마 연습용이며 컨트롤러 없이 실제 HTTP routing은 검증하지 못한다. K3s local-path StorageClass는 클라우드 CSI와 다르다. NetworkPolicy는 동작 여부를 직접 테스트한다. Metrics Server가 준비되어 있지 않으면 HPA의 실제 스케일링은 검증 불가. Linux VM에서 kubeadm, etcd, systemd, static Pod 복구를 별도 실습한다.
원본 GitHub 문서는 1.37 release 브랜치 및 Helm/Gateway API main의 다운로드 시점 자료이다. 외부 이미지/동적 Hugo 요소/일부 링크는 오프라인에서 제공되지 않을 수 있으며 105개 예제는 해당 문서의 code_sample을 로컬 삽입했다. 수집본에 없는 application/deployment.yaml과 일부 Gateway readfile 조각은 생략했다. 출처와 라이선스는 sources에 있고, 뷰어는 로컬 Marked 라이브러리와 site/marked-LICENSE.md를 포함한다.

## 공식 온라인 페이지 (인터넷 연결 시만)
- https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/
- https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks
- https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad
- https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed
- https://kubernetes.io/docs/
- https://helm.sh/docs/
- https://gateway-api.sigs.k8s.io/
- https://k3d.io/stable/
