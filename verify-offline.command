#!/bin/bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
source "$ROOT/bin/local-env"
guard
docker info >/dev/null 2>&1 || die "Docker Desktop is unavailable. Start it first."
check_nodes
kubectl -n kube-system rollout status deployment/coredns --timeout=90s
kubectl -n kube-system rollout status deployment/local-path-provisioner --timeout=90s
kubectl get sc local-path
kubectl get crd gatewayclasses.gateway.networking.k8s.io gateways.gateway.networking.k8s.io httproutes.gateway.networking.k8s.io
helm template check labs/chart >/dev/null
kubectl kustomize labs/kustomize/overlay >/dev/null
NS="cka-check-$(date +%s)-$RANDOM"
kubectl create namespace "$NS"
kcheck(){ kubectl -n "$NS" "$@"; }
cleanup(){
  local code=$?
  trap - EXIT
  if ((code)); then
    kcheck get pods,pvc,svc -o wide || true
    kcheck get events --sort-by=.metadata.creationTimestamp | tail -25 || true
  fi
  kubectl delete namespace "$NS" --wait=false || { echo "Check temporary namespace $NS"; exit 1; }
  exit "$code"
}
trap cleanup EXIT
# Require each exact tag AND start each image on every specific node, even offline.
for i in 0 1 2; do
  node="${NODES[$i]}"
  docker exec "$node" crictl images -o json | python3 -c '
import json,sys
tags={tag for im in json.load(sys.stdin)["images"] for tag in im.get("repoTags",[])}
missing=set(sys.argv[2:])-tags
if missing: sys.exit(sys.argv[1]+" missing "+str(sorted(missing))+"; run ./prepare-online.command online")
print(sys.argv[1],"3/3 exact tags")' "$node" "${IMAGES[@]}"
  kcheck create -f - <<YAML
apiVersion: v1
kind: Pod
metadata: {name: cache-$i}
spec:
  nodeName: $node
  terminationGracePeriodSeconds: 1
  containers:
  - {name: web, image: "${IMAGES[0]}", imagePullPolicy: Never}
  - {name: client, image: "${IMAGES[1]}", imagePullPolicy: Never, command: ["sleep","600"]}
  - {name: cache, image: "${IMAGES[2]}", imagePullPolicy: Never}
YAML
done
kcheck apply --dry-run=server -f labs/gateway.yaml >/dev/null
kcheck create -f labs/smoke.yaml
kcheck wait --for=condition=Ready pod/cache-0 pod/cache-1 pod/cache-2 pod/web pod/client pod/redis pod/disk --timeout=180s
kcheck exec client -- nslookup "web.$NS.svc.cluster.local"
for attempt in {1..10}; do
  if kcheck exec client -- wget -T 3 -qO- http://web | grep -i 'welcome to nginx'; then break; fi
  (( attempt < 10 )) || die "Service HTTP failed"
  sleep 2
done
kcheck exec redis -- redis-cli ping | grep -x PONG
kcheck exec disk -- sh -ec 'echo flight-ready > /data/check; test "$(cat /data/check)" = flight-ready'
kcheck get pods,pvc,svc -o wide
echo "PASS • 9/9 image starts (Never), DNS, HTTP, Redis, PVC read/write, Gateway schema, Helm & Kustomize rendering."
echo "This tests workloads only. Confirm Wi-Fi, Ethernet and tethering are OFF for a flight rehearsal."
