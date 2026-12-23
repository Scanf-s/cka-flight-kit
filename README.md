# CKA Flight Kit

**English** | [한국어](README.ko.md)

Offline Kubernetes practice kit on Apple Silicon, with English and Korean guides, step-by-step labs, a self-graded mock exam, and an optional on-device AI tutor.

| Component | Details |
| --- | --- |
| Lab environment | Kubernetes v1.37 target, k3d/K3s (1 server, 2 agents) |
| Curriculum | 30-hour plan, 33 labs, 110 guided steps, mistake log, and timers |
| Local docs | 96 docs, 105 official samples, full-text search, and dark mode |
| Mock exam | 120 minutes, 16 tasks, 100-point self-grading |
| Optional AI tutor | Per-lab chat using Ollama and Qwen3.5 9B (English and Korean) |

## Quick Start

To browse the study materials only, clone this repository and open `index.html`. Local cluster labs require an Apple Silicon Mac, Docker Desktop, Homebrew, and Python 3. The provided scripts target macOS.

```bash
git clone https://github.com/Scanf-s/cka-flight-kit.git
cd cka-flight-kit
./prepare-online.command
```

The setup script installs k3d, kubectl, and Helm if missing, creates or reuses the `cka-flight` cluster, pulls lab images into all three nodes, and installs Gateway API CRDs if needed.

To also enable the optional local AI tutor, run the following command while online (installs Ollama and downloads a ~6.6 GB model):

```bash
./try-9b.command --setup
```

### Offline Practice

Turn off your network, keep Docker Desktop running, and execute:

```bash
./verify-offline.command
./start.command
```

- **Study**: Open L01 and follow Concept, Predict, Practice, and Verify. Use the `EN` / `한국어` button in the header (or open `index.html?lang=en` / `index.html?lang=ko`) to switch languages.
- **AI Tutor**: Reads the current lab and step context. Locked during the mock exam. Run `./start.command --no-ai` to launch without it.
- **Exit**: Run `exit` or press Ctrl+D in the first lab shell to stop the tutor and model server while keeping your cluster and data.
- **Mock Exam**: Run `./mock.command` in a separate Terminal to create a fresh namespace for each attempt.

## Documentation

| Topic | English | 한국어 |
| --- | --- | --- |
| Overview | [README.md](README.md) | [README.ko.md](README.ko.md) |
| Study Guide & 30-hour Plan | [study/en/README.md](study/en/README.md) | [study/README.md](study/README.md) |
| AI Tutor Usage & Cleanup | [TUTOR.en.md](TUTOR.en.md) | [TUTOR.md](TUTOR.md) |
| Command Cheatsheet | [study/en/cheatsheet.md](study/en/cheatsheet.md) | [study/cheatsheet.md](study/cheatsheet.md) |

## Scope and Notes

- Unofficial practice kit. Do not use this site, notes, or AI during the real exam. Check the [Linux Foundation allowed resources](https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed) before testing.
- Labs covering kubeadm, etcd recovery, systemd, and static Pods are documentation plans for a separate Linux VM. Gateway API labs are schema-only (no controller).
- Do not commit or share `runtime/`, because it contains a dedicated kubeconfig and temporary session credentials.
- Progress is stored in browser `localStorage`. Chat messages remain in tab memory only. Always verify AI output against official docs and live command results.

## Build and Tests

After editing files under `study/` or tutor guides, rebuild `site/data.js` and run the offline test suite:

```bash
python3 bin/build-site.py
bash tests/check.sh
```

## Sources and Licenses

Included docs and samples are excerpts for offline reading. Original sources and revisions are recorded in [sources/catalog.json](sources/catalog.json).

- [Kubernetes website](https://github.com/kubernetes/website) ([CC BY 4.0](sources/kubernetes__website/LICENSE))
- [Helm documentation](https://github.com/helm/helm-www) ([MIT](sources/helm__helm-www/LICENSE))
- [Gateway API documentation](https://github.com/kubernetes-sigs/gateway-api) ([Apache 2.0](sources/kubernetes-sigs__gateway-api/LICENSE))
- [Marked](https://github.com/markedjs/marked) ([License](site/marked-LICENSE.md))

Ollama binaries and model weights are not included in this repository.
