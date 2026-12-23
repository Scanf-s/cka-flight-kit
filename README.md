# CKA Flight Kit

Offline Kubernetes practice on Apple Silicon, with Korean explanations, English tasks, and an optional on-device tutor.

인터넷 없이 Kubernetes 클러스터를 직접 다루며 CKA를 연습하는 개인 학습 키트입니다. 단계별 실습에서 결과를 예측하고 명령을 실행한 뒤, 같은 과제를 영어로 다시 풀어 볼 수 있습니다.

| 구성 | 내용 |
| --- | --- |
| 실습 환경 | Kubernetes v1.37 대상, k3d/K3s 서버 1대와 에이전트 2대 |
| 학습 | 30시간 계획, 33개 실습, 110단계, 오답 노트와 타이머 |
| 로컬 자료 | 문서 96개, 공식 예제 105개, 본문 검색과 다크 모드 |
| 모의시험 | 120분, 16문제, 100점 자가 채점 |
| 선택 기능 | Ollama와 Qwen3.5 9B를 사용하는 실습별 한국어 대화 |

## 시작하기

자료만 보고 싶다면 저장소를 내려받아 `index.html`을 엽니다. 로컬 실습은 Apple Silicon Mac, Docker Desktop, Homebrew와 Python 3이 필요합니다. 제공된 스크립트는 macOS를 대상으로 합니다.

```bash
git clone https://github.com/Scanf-s/cka-flight-kit.git
cd cka-flight-kit
./prepare-online.command
```

준비 스크립트는 필요하면 k3d, kubectl, Helm을 설치하고 전용 클러스터 `cka-flight`를 생성하거나 재사용합니다. 같은 이름의 클러스터가 이미 있다면 이 실습용인지 먼저 확인하세요. 세 노드에 실습 이미지를 내려받고 필요한 경우 Gateway API CRD를 설치합니다.

AI 튜터까지 사용하려면 인터넷이 연결된 상태에서 다음 명령도 실행합니다. 여기서 Ollama를 설치하고 약 6.6GB의 모델을 별도로 받습니다.

```bash
./try-9b.command --setup
```

### 오프라인 연습

네트워크를 끄고 Docker Desktop이 실행 중인 상태에서 다음 두 명령을 실행하세요.

```bash
./verify-offline.command
./start.command
```

첫 번째 명령은 임시 네임스페이스에서 노드별 이미지 실행, DNS, HTTP, Redis, PVC와 Gateway 스키마 등을 확인합니다. 네트워크가 꺼졌는지는 직접 확인하세요. 두 번째 명령은 학습 화면과 전용 셸을 열고 튜터를 준비합니다. 모델이 없으면 기본 실습은 계속 사용할 수 있습니다.

- **학습**에서 L01을 열고 개념, 예측, 실습, 검증 순서로 진행하세요.
- **AI 튜터**는 학습 페이지에서 현재 문제와 단계를 참고합니다. 모의시험 중에는 잠깁니다. `./start.command --no-ai`로 튜터 없이 시작할 수 있습니다.
- **종료**할 때는 처음 연 실습 셸에서 `exit` 또는 Ctrl+D를 사용하세요. 이 실행에서 시작한 튜터와 모델 서버를 정리하며 기존 클러스터와 데이터는 유지합니다. 브라우저 탭만 닫아도 실습 셸은 유지됩니다.
- **모의시험**은 별도 Terminal에서 `./mock.command`로 시작합니다. 매 회차 새 네임스페이스가 만들어지고 이전 회차는 자동 삭제되지 않습니다.

자세한 절차는 [학습 가이드](study/README.md), [튜터 사용법과 종료](TUTOR.md), [명령어 치트시트](study/cheatsheet.md)를 참고하세요.

## 범위와 주의 사항

- 이 키트는 비공식 연습 자료입니다. 실제 시험에서 이 사이트, 노트 또는 AI를 사용하지 마세요. [Linux Foundation 허용 자료](https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed)를 응시 전에 확인하세요.
- kubeadm, etcd 복구, systemd, static Pod 복구는 별도 Linux VM 대상입니다. Gateway API 실습은 컨트롤러 없는 스키마 확인까지입니다.
- `runtime/`에는 전용 kubeconfig와 임시 연결 정보가 있습니다. 이 폴더를 커밋하거나 실습 폴더 전체를 압축해 공유하지 마세요.
- 진도는 브라우저의 로컬 저장소에 남습니다. 질문과 답변은 탭에서만 유지합니다. 모델이 생성한 답은 원문 및 실제 결과로 검증하세요.

## 자료 갱신 및 검사

`study/`의 실습이나 문서를 편집했다면 `python3 bin/build-site.py`로 `site/data.js`를 다시 만드세요. 테스트에는 Python 3과 최신 Node.js를 사용합니다. 테스트는 실제 클러스터나 모델에 연결하지 않습니다.

```bash
bash tests/check.sh
```

## 출처 및 라이선스

문서와 예제는 오프라인 읽기용 발췌본입니다. [원본별 출처와 리비전](sources/catalog.json)을 보존했습니다. 뷰어에서 일부 문서 템플릿을 정리하고 예제 코드를 삽입했습니다. 수집하지 않은 그림과 외부 문서 조각은 생략됩니다.

- [Kubernetes website](https://github.com/kubernetes/website) · [CC BY 4.0](sources/kubernetes__website/LICENSE)
- [Helm documentation](https://github.com/helm/helm-www) · [MIT](sources/helm__helm-www/LICENSE)
- [Gateway API documentation](https://github.com/kubernetes-sigs/gateway-api) · [Apache 2.0](sources/kubernetes-sigs__gateway-api/LICENSE)
- [Marked](https://github.com/markedjs/marked) · [라이선스](site/marked-LICENSE.md)

Ollama 실행 파일과 모델 가중치는 이 저장소에 포함하지 않습니다.
