# CKA Flight Kit Study Guide

This is a personal practice kit targeting Kubernetes v1.37. Do not use this kit during the real exam.

## Start on This Mac

If you already passed the pre-flight check, you do not need internet access. Make sure Docker Desktop is running, then open Terminal in the kit folder and run:

```bash
./start.command
```

Click **AI Tutor** in the top-right corner to ask questions about the current lab. It uses up to the last 3 turns from the same lab as context. The tutor is locked during the mock exam. To start without the tutor, run `./start.command --no-ai`.

When you finish, type `exit` in the first lab shell. That stops the AI server, model process, and temporary session files started by this run. Closing only the browser tab requests model memory unload while keeping the shell and server running. Existing Docker resources and the cluster remain intact. For details, search for **AI Tutor Usage & Cleanup** in the Docs tab.

Select L01 in the first block. Keep the browser on the left and the dedicated shell on the right. Type or copy commands yourself. The browser never runs shell commands or reads your terminal output. Before starting, verify that `kubectl config current-context` prints `k3d-cka-flight`. In this shell, `k` is an alias for `kubectl`. Typing `exit` returns you to your normal terminal environment.

### Learning Flow

1. **Concept**: Read the core idea and identify the resource kind, name, and namespace in the English task.
2. **Predict**: Choose what you expect to happen and read the explanation. If you miss, pick again. Predictions are not scored.
3. **Practice**: Run one step at a time. If the output differs from what you expect, inspect events before moving on. Failure can be intentional during fault-reproduction steps.
4. **Verify**: Compare command output against the check criteria, then mark Correct or Review. Record symptoms, root causes, and fix commands in your notes.
5. **Task Only**: Switch to Task Only mode, start the timer, and solve the lab again. Hints and answers stay hidden until you expand them. The Restart button only resets your screen position and prediction choice. Cluster resources stay as they are.

Progress, notes, and mistake history are saved in your browser's `localStorage`. Keep the same browser window profile and file path. Moving files, switching browsers, closing a private window, or clearing site data can hide prior progress. Timers apply to one lab at a time. Even if you open Docs, you can click the remaining time in the top-right corner to return.

### Dependencies Between Labs

- L04's `web` Deployment is reused in L05, L09, and L12. Complete L12, L13, L14, L15, and L16 in order, fixing each fault before starting the next lab. L17 needs L12, and L29 needs L13.
- L11 needs the label added in L10. Always remove the taint added in L11. In L28, finish by uncordoning the node.
- Keep the PVC and file from L19 when moving to L20. L21 uses a separate claim in the same namespace.
- L30 to L33 are documentation plans for a separate Linux VM. Do not run kubeadm install or upgrade, systemd or static Pod recovery, or etcd restore on K3s on this Mac.
- Some standalone Pods restart after `sleep` finishes. If you see `AlreadyExists` when repeating a lab, check the resource name and current state first. Do not delete or overwrite unrelated resources.

## Searching Docs

Press `/` to open search and separate multiple words with spaces to match docs containing all of them. For example, type `readinessProbe httpGet`. Search covers titles, paths, body text, and embedded examples. You can jump to body matches or use Cmd+F. The kit separates 96 official docs, 105 official samples (104 YAML files and 1 nginx config), kit lab files, and personal study guides.

Official samples are for reading only. Image tags, external URLs, and setup requirements may differ from this local environment. For hands-on runs, prefer the files in `labs/` and the cached images `nginx:1.27-alpine`, `busybox:1.36.1`, and `redis:7-alpine`.

## 120-Minute Mock Exam

Open a fresh shell from the kit folder. If you are inside a normal lab shell, run `exit` first.

```bash
./mock.command
```

Each attempt creates a new `cka-mock-*` namespace and faulted resources. Previous namespaces are not deleted. Before starting the timer in the UI, verify the target namespace and wait for starter workloads. Some workloads are intentionally broken.

```bash
echo "$M"
m get pods,svc,pvc
m wait --for=condition=Ready pod/probe pod/catalog pod/writer --timeout=120s
```

- `m` is `kubectl -n "$M"` for the current attempt. Pass `-n "$M"` explicitly to Helm. If you closed the window, run `./mock.command resume` to reopen the latest attempt.
- The exam has 16 hands-on tasks totaling 100 points: Troubleshooting 30, Cluster 25, Networking 20, Workloads 15, and Storage 10. The practice pass threshold is 66.
- Solve each task, run the check command, compare with the criteria, and mark Pass or Unresolved. Grading is self-reported. Unmarked items score 0. Star items you want to revisit.
- The exam submits automatically after 120 minutes, including sleep or closed-tab time. If the browser was closed, expiration is processed when you reopen it. After submission, review answers, explanations, domain scores, and missed tasks.
- Retaking runs the same task set in a fresh namespace while keeping score history and notes. Previous namespaces remain, so check resource usage before repeated runs.

## Pre-Flight Checks and Troubleshooting

If you already connected and saw `PASS`, you do not need to rerun the setup script. If you unzipped the kit into a new folder, it does not contain Docker images or credentials. Run `./connect.command` first to connect to the existing `cka-flight` cluster on this Mac and generate a dedicated kubeconfig.

1. On a new Mac or with an empty cache, install Docker Desktop, Homebrew, and Python 3 while online, then run `./prepare-online.command`. It installs k3d, kubectl, and Helm if missing and pulls images directly into each of the three nodes.
2. Before going offline, turn off Wi-Fi, hotspot, and wired networking. Leave Docker Desktop running. Run `./verify-offline.command`. It uses a temporary namespace and deletes it afterward.
3. Confirm `PASS` and `9/9`. It starts all three images with `Never` on every node and verifies CoreDNS, HTTP Service, Redis `PONG`, PVC read/write, Gateway schema, and Helm/Kustomize rendering. The script cannot detect whether your Mac is actually disconnected.
4. While offline, reload `index.html` and check search, copy buttons, dark mode, and saving a note in L01 across a reload. Avoid pruning Docker images, deleting the cluster, or updating tools while offline.

| Symptom | What to check first |
| --- | --- |
| Docker connection failure | Wait for the Docker Desktop engine to start. If `k3d cluster list` shows `cka-flight` stopped, run `k3d cluster start cka-flight` and recheck. |
| Wrong context or missing config | Stop and run `./connect.command` from the kit root. Do not copy or edit your personal kubeconfig. |
| Digest not found or missing tag | Docker Desktop and node CRI stores are separate. Pull directly into each node with the setup script while online. `k3d image import` is not needed. |
| Pod stays Pending | Check `describe pod` Events for nodeSelector, taints, resource requests, or PVC binding. `local-path` uses `WaitForFirstConsumer`, so a claim can wait until a Pod uses it. |
| HTTP request fails | Follow the L13 to L16 sequence: DNS, EndpointSlice address, `targetPort`, then NetworkPolicy. |
| Interrupted lab | Remove the `practice` taint from L11 and uncordon `agent-0` from L28. Each lab's final step shows the cleanup command. |
| Copy button does not work | Press Cmd+C on the selected code. If the screen is blank, unzip the whole archive and verify `index.html` and `site/` sit side by side. |
| Permission denied on `.command` | Run `chmod +x ./*.command` only inside a kit folder you reviewed. |
| `m` is missing in mock exam | Open a new Terminal in the kit folder and run `./mock.command resume`. |

`runtime/kubeconfig.yaml` contains credentials. Do not upload or share the `runtime/` folder. Re-zipping the entire kit folder can accidentally include credentials.

## Allowed Resources in the Real Exam

This site, cheatsheet, personal notes, archive, and local scripts are strictly for pre-exam practice. According to Linux Foundation rules, the real exam allows only specific resources inside the exam VM, such as the Kubernetes docs and blog, Helm docs, Gateway API docs for CKA, and per-task Quick References. Do not open external search results from the Kubernetes docs search bar. Recheck the official list below and the exam screen instructions right before your exam.

## Realistic 30-Hour Study Plan

Thirty hours of study time is not the same as a single flight. The schedule below is an upper bound of ten 3-hour blocks. In practice, split sessions into 60 to 90 minutes with breaks and sleep. Move unfinished review or labs to the next session.

| Hours | Topics | Labs |
| --- | --- | --- |
| 1-3h | Cluster mental model, kubectl, YAML | L01-03 |
| 4-6h | Workload controllers, probes, rollouts | L04-07 |
| 7-9h | ConfigMap, Secret, resource requests, scheduling | L08-11 |
| 10-12h | Service, EndpointSlice, DNS | L12-15 |
| 13-15h | NetworkPolicy, Gateway API | L16-18 |
| 16-18h | Storage, PV/PVC, StorageClass | L19-21 |
| 19-21h | RBAC, Helm, Kustomize, CRD | L22-25 |
| 22-24h | Troubleshooting, logs/events, nodes | L26-29 |
| 25-27h | kubeadm, etcd, certificates, upgrades (docs) | L30-33 |
| 28-30h | 2-hour mock exam and 1-hour review | M01-M16 |

## Exam Operations

- Practice target: 2 hours, 15 to 20 hands-on tasks, 66% to pass (aim for 80%+ in practice). Personal docs and workbooks are not allowed during the exam.
- Domain weights: Troubleshooting 30%, Cluster Architecture/Installation/Configuration 25%, Services and Networking 20%, Workloads and Scheduling 15%, and Storage 10%.
- At 15 to 20 tasks in 2 hours, you have 6 to 8 minutes per task on average. Flag hard tasks and return to them later.
- Practice doc search keywords, `kubectl explain ...`, and `kubectl get ... -o yaml`.
- Right before taking the exam, recheck the Kubernetes version, allowed resources, exam expiration date, and simulator attempts in the Linux Foundation portal.

## Limitations

K3s uses the real Kubernetes API, but its operations model differs from a kubeadm cluster. The Gateway API CRDs here are for YAML and API schema practice only, without a controller for live HTTP routing. The K3s `local-path` StorageClass differs from cloud CSI drivers. Test NetworkPolicy enforcement directly. Without Metrics Server, live HPA scaling cannot be verified. Practice kubeadm, etcd, systemd, and static Pod recovery on a separate Linux VM.

The bundled GitHub docs come from the Kubernetes 1.37 release branch and Helm/Gateway API snapshots at download time. External images, dynamic Hugo widgets, and some links may not work offline. The 105 samples are embedded from each document's `code_sample` shortcode. Files missing from the snapshot (such as `application/deployment.yaml` and some Gateway `readfile` snippets) are omitted. Sources and licenses live in `sources/`, and the viewer bundles Marked with `site/marked-LICENSE.md`.

## Official Online Pages (When Connected)

- https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/
- https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks
- https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad
- https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed
- https://kubernetes.io/docs/
- https://helm.sh/docs/
- https://gateway-api.sigs.k8s.io/
- https://k3d.io/stable/
