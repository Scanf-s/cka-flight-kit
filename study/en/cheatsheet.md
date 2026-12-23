# Command Quick Reference

This file is a personal practice summary. Use only officially allowed resources during the real exam.

## Context Before Starting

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

## Imperative Creation and YAML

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

## Troubleshooting (30% Weight)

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

Symptoms:
- `Pending`: scheduling events, resource requests, taints, or PVC binding.
- `ImagePullBackOff`: image name, tag, registry auth, or network access.
- `CrashLoopBackOff`: `logs --previous`, command, env, or probes.
- `Running` but not `Ready`: readiness probe.
- Service failure: selector, EndpointSlice, `targetPort`, DNS, or NetworkPolicy.
- Node `NotReady`: node conditions, kubelet, CRI, or networking.

## Lifecycle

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

`drain` affects running workloads. Use it only in practice clusters and run `uncordon` when finished.

## Linux and kubeadm (Separate Linux VM)

```bash
sudo systemctl status kubelet
sudo journalctl -u kubelet -n 100 --no-pager
sudo crictl ps -a
sudo crictl logs <container-id>
sudo ls /etc/kubernetes/manifests
sudo kubeadm certs check-expiration
sudo kubeadm upgrade plan
```

Check the official docs for your exact version and target cluster before running etcd backup/restore or kubeadm upgrade/apply/node commands. These commands do not run directly on K3s.

## Vim and Shell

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

`alias k=kubectl` is for local convenience. JSONPath example: `kubectl get pods -o=jsonpath='{.items[*].metadata.name}'`.
