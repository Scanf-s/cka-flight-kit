# CKA Flight Kit

[English](README.md) | **한국어**

인터넷 없이 Apple Silicon Mac에서 Kubernetes 클러스터를 직접 다루며 CKA를 연습하는 개인 학습 키트입니다. 영어와 한국어 가이드, 단계별 실습, 자가 채점 모의시험, 선택형 로컬 AI 튜터를 제공합니다.

| 구성 | 내용 |
| --- | --- |
| 실습 환경 | Kubernetes v1.37 대상, k3d/K3s 서버 1대와 에이전트 2대 |
| 학습 | 30시간 계획, 33개 실습, 110단계, 오답 노트와 타이머 |
| 로컬 자료 | 문서 96개, 공식 예제 105개, 본문 검색과 다크 모드 |
| 모의시험 | 120분, 16문제, 100점 자가 채점 |
| 선택 기능 | Ollama와 Qwen3.5 9B를 사용하는 실습별 대화 (영어 및 한국어) |

## 빠른 시작

자료만 보고 싶다면 저장소를 내려받아 `index.html`을 엽니다. 로컬 클러스터 실습은 Apple Silicon Mac, Docker Desktop, Homebrew, Python 3이 필요하며 제공된 스크립트는 macOS를 대상으로 합니다.

```bash
git clone https://github.com/Scanf-s/cka-flight-kit.git
cd cka-flight-kit
./prepare-online.command
```

준비 스크립트는 k3d, kubectl, Helm이 없으면 설치하고 전용 클러스터 `cka-flight`를 생성하거나 재사용합니다. 이어서 세 노드에 실습 이미지를 내려받고 필요한 경우 Gateway API CRD를 설치합니다.

로컬 AI 튜터까지 사용하려면 인터넷이 연결된 상태에서 다음 명령도 실행합니다. 이 과정에서 Ollama를 설치하고 약 6.6GB의 모델을 별도로 내려받습니다.

```bash
./try-9b.command --setup
```

### 오프라인 연습

네트워크를 끄고 Docker Desktop이 실행 중인 상태에서 다음 두 명령을 실행합니다.

```bash
./verify-offline.command
./start.command
```

- **학습**: L01을 열고 개념, 예측, 실습, 검증 순서로 진행합니다. 상단의 `EN` / `한국어` 버튼이나 `index.html?lang=en`, `index.html?lang=ko` 주소로 언어를 전환할 수 있습니다.
- **AI 튜터**: 현재 실습과 단계 정보를 참고합니다. 모의시험 중에는 잠기며 `./start.command --no-ai`로 튜터 없이 시작할 수 있습니다.
- **종료**: 처음 열린 실습 셸에서 `exit` 또는 Ctrl+D를 입력하면 이 실행에서 시작한 튜터와 모델 서버만 정리하고 기존 클러스터와 데이터는 유지합니다.
- **모의시험**: 별도 Terminal에서 `./mock.command`를 실행하면 매 회차 새로운 네임스페이스가 만들어집니다.

## 문서 안내

| 주제 | English | 한국어 |
| --- | --- | --- |
| 개요 | [README.md](README.md) | [README.ko.md](README.ko.md) |
| 학습 가이드 및 30시간 계획 | [study/en/README.md](study/en/README.md) | [study/README.md](study/README.md) |
| AI 튜터 사용법과 종료 | [TUTOR.en.md](TUTOR.en.md) | [TUTOR.md](TUTOR.md) |
| 명령어 치트시트 | [study/en/cheatsheet.md](study/en/cheatsheet.md) | [study/cheatsheet.md](study/cheatsheet.md) |

## 범위와 주의 사항

- 이 키트는 비공식 연습 자료입니다. 실제 시험에서는 이 사이트, 노트, AI를 사용하지 마세요. 응시 전에 [Linux Foundation 허용 자료](https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed)를 확인하세요.
- kubeadm, etcd 복구, systemd, static Pod 복구 실습은 별도 Linux VM을 대상으로 하는 문서 계획형입니다. Gateway API 실습은 컨트롤러 없는 스키마 확인까지입니다.
- `runtime/`에는 전용 kubeconfig와 임시 연결 정보가 들어 있습니다. 이 폴더를 커밋하거나 실습 폴더 전체를 압축해 공유하지 마세요.
- 진도는 브라우저의 로컬 저장소에 남고 대화 내용은 탭 메모리에만 유지됩니다. 모델이 생성한 답변은 원문과 실제 실행 결과로 반드시 검증하세요.

## 자료 갱신 및 검사

`study/` 아래의 실습과 문서나 튜터 가이드를 수정한 뒤에는 `site/data.js`를 다시 만들고 오프라인 테스트를 실행하세요.

```bash
python3 bin/build-site.py
bash tests/check.sh
```

## 출처 및 라이선스

수록된 문서와 예제는 오프라인 읽기용 발췌본입니다. 원본별 출처와 리비전은 [sources/catalog.json](sources/catalog.json)에 보존했습니다.

- [Kubernetes website](https://github.com/kubernetes/website) ([CC BY 4.0](sources/kubernetes__website/LICENSE))
- [Helm documentation](https://github.com/helm/helm-www) ([MIT](sources/helm__helm-www/LICENSE))
- [Gateway API documentation](https://github.com/kubernetes-sigs/gateway-api) ([Apache 2.0](sources/kubernetes-sigs__gateway-api/LICENSE))
- [Marked](https://github.com/markedjs/marked) ([라이선스](site/marked-LICENSE.md))

Ollama 실행 파일과 모델 가중치는 이 저장소에 포함하지 않습니다.
