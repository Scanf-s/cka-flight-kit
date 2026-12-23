#!/bin/bash
# Intentionally run from Terminal on an internet-connected Mac before boarding.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
source "$ROOT/bin/local-env"
mkdir -p runtime
trap 'echo "Setup stopped at line $LINENO. Fix the error, then rerun." >&2' ERR
NAME=cka-flight
if ! docker info >/dev/null 2>&1; then
  echo "Starting Docker Desktop; wait for its engine..."
  open -a Docker
  for i in {1..90}; do docker info >/dev/null 2>&1 && break; sleep 2; done
  docker info >/dev/null
fi
command -v brew >/dev/null || { echo "Homebrew required: https://brew.sh"; exit 1; }
for f in k3d helm; do
  if ! command -v "$f" >/dev/null; then brew install "$f"; fi
done
if ! command -v kubectl >/dev/null; then brew install kubectl; fi
echo "Using Docker Desktop, $(k3d version | head -1)"
# Prefer a released Kubernetes 1.37 k3s build.
# If unavailable, stop rather than pretending latest matches the exam.
clusters="$(k3d cluster list --no-headers)"
if ! printf "%s\n" "$clusters" | awk '{print $1}' | grep -qx "$NAME"; then
  if [[ -z "${K3S_IMAGE:-}" ]]; then
    RELEASE="$(curl --fail --silent --show-error --location 'https://api.github.com/repos/k3s-io/k3s/releases?per_page=100' | python3 -c 'import json,sys,re; a=[r["tag_name"] for r in json.load(sys.stdin) if not r["draft"] and not r["prerelease"] and re.fullmatch(r"v1\.37\.\d+\+k3s\d+",r["tag_name"])]; print(max(a,key=lambda t:tuple(map(int,re.findall(r"\d+",t)))) if a else "")')"
    if [[ -z "$RELEASE" ]]; then
      echo "No released v1.37 K3s tag found in the latest release list."
      echo "Set K3S_IMAGE to a verified image or use a nearby supported version explicitly."
      echo "See https://github.com/k3s-io/k3s/releases"; exit 1
    fi
    K3S_IMAGE="rancher/k3s:${RELEASE/+/-}"
  fi
  echo "Creating isolated practice cluster with $K3S_IMAGE"
  docker pull "$K3S_IMAGE"
  k3d cluster create "$NAME" --image "$K3S_IMAGE" --servers 1 --agents 2 \
    --api-port "127.0.0.1:6550" --kubeconfig-update-default=false --kubeconfig-switch-context=false \
    --k3s-arg "--disable=traefik@server:*" --k3s-arg "--disable=servicelb@server:*" --wait --timeout 300s
else
  echo "Reusing existing CKA flight cluster."
  if ! docker ps --format '{{.Names}}' | grep -x 'k3d-cka-flight-server-0' >/dev/null || [[ "$(docker ps --format '{{.Names}}' | grep -Ec '^k3d-cka-flight-agent-[01]$')" != 2 ]]; then
    k3d cluster start "$NAME"
  fi
fi
connect
check_nodes
for node in "${NODES[@]}"; do
  for image in "${IMAGES[@]}"; do
    echo "Prewarming $node: $image"
    docker exec "$node" crictl pull "$image"
  done
done
# Obtain Gateway API CRDs, using the latest non-prerelease upstream release.
# The API is available for schema practice, but there is no Gateway controller in this base cluster.
if kubectl get crd httproutes.gateway.networking.k8s.io >/dev/null 2>&1; then
  echo "Gateway API CRDs already installed by K3s; keeping existing version."
else
GW_URL="$(curl --fail --silent --show-error --location https://api.github.com/repos/kubernetes-sigs/gateway-api/releases/latest | python3 -c 'import json,sys; r=json.load(sys.stdin); print(next((a["browser_download_url"] for a in r.get("assets",[]) if a["name"]=="standard-install.yaml"), ""))')"
if [[ -n "$GW_URL" ]]; then
  curl --fail --silent --show-error --location "$GW_URL" -o runtime/gateway-standard-install.yaml
  kubectl create -f runtime/gateway-standard-install.yaml
else
  die "Gateway CRDs missing"
fi
fi
{
  date
  k3d version
  kubectl version
  helm version
  kubectl get nodes -o wide
} > runtime/versions.txt
"$ROOT/verify-offline.command"
echo
echo "Online preparation done. Turn Wi-Fi OFF, then rerun verify-offline.command NOW."
echo "Do not delete the cluster or prune Docker images before the trip."
