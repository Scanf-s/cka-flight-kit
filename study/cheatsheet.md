# 실전 명령어 빠른 참조
이 파일은 개인 연습용 요약이다. 실제 시험에서는 시험 허용 자료만 사용한다.

## 작업 전 컨텍스트
```bash
kubectl config current-context
kubectl config get-contexts
kubectl config use-context <task-context>
kubectl get ns
kubectl -n <namespace> get pods
kubectl config set-context --current --namespace=<namespace>
kubectl api-resources
kubectl explain deployment.spec.template.spec
```

## 명령형 생성 / YAML 변환
```bash
kubectl create ns practice
kubectl run web --image=nginx:1.27-alpine --dry-run=client -o yaml > pod.yaml
kubectl create deploy web --image=nginx:1.27-alpine --replicas=2 --dry-run=client -o yaml > deploy.yaml
kubectl expose deploy web --port=80 --target-port=80 --dry-run=client -o yaml
kubectl apply -f deploy.yaml
kubectl diff -f deploy.yaml
kubectl get pod <name> -o yaml
kubectl edit deploy web
kubectl label pod <name> app=web --overwrite
kubectl patch svc web --type=merge -p '{"spec":{"selector":{"app":"web"}}}'
```

## Troubleshooting (배점 30%)
```bash
kubectl get pods -A -o wide
kubectl describe pod <pod>
kubectl get events --sort-by=.metadata.creationTimestamp
kubectl logs <pod> -c <container> --previous
kubectl exec <pod> -- sh
kubectl get nodes -o wide
kubectl describe node <node>
kubectl get svc,endpointslices -n <ns>
kubectl -n kube-system get pods -o wide
kubectl -n kube-system logs deploy/coredns
kubectl auth can-i get pods --as=system:serviceaccount:<ns>:<sa> -n <ns>
kubectl get pvc,pv,sc
```
증상: Pending → scheduling 이벤트, resource requests, taints, PVC; ImagePullBackOff → 이름/태그/인증/접속. CrashLoopBackOff → logs --previous + command/env/probe. Running but not Ready → readiness probe. Service 장애 → selector, EndpointSlice, targetPort, DNS, NetworkPolicy. Node NotReady → 상태 조건, kubelet/CRI/network.

## 라이프사이클
```bash
kubectl rollout status deployment/web
kubectl rollout history deployment/web
kubectl rollout undo deployment/web
kubectl scale deployment/web --replicas=3
kubectl set image deployment/web nginx=nginx:1.27-alpine
kubectl cordon <node>
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data
kubectl uncordon <node>
```
drain은 기존 서비스에 영향을 준다. 실습 클러스터에서만 사용하고 작업이 끝나면 uncordon 한다.

## Linux / kubeadm (별도 Linux VM)
```bash
sudo systemctl status kubelet
sudo journalctl -u kubelet -n 100 --no-pager
sudo crictl ps -a
sudo crictl logs <container-id>
sudo ls /etc/kubernetes/manifests
sudo kubeadm certs check-expiration
sudo kubeadm upgrade plan
```
etcd 백업/복구 및 kubeadm upgrade/apply/node는 현재 버전의 공식 문서와 작업 대상 클러스터를 확인한 후 실시한다. K3s에서는 이 명령들을 그대로 실행할 수 없다.

## Vim / 셸
```vim
:set number
:set expandtab tabstop=2 shiftwidth=2
:set paste
/keyword
dd
yy
p
u
:wq
```
`alias k=kubectl`은 개인 실습 편의용. JSONPath: `kubectl get pods -o=jsonpath='{.items[*].metadata.name}'`. 
