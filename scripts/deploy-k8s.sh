#!/usr/bin/env bash
# Deploy grupp-5 to the school k3s cluster.
#
# Required env (from GitLab CI/CD variables):
#   KUBE_CONFIG               base64-encoded kubeconfig (or raw YAML)
#   CI_COMMIT_REF_NAME        branch name (main | dev)
#   CI_COMMIT_SHORT_SHA       immutable image tag
#   CI_REGISTRY_IMAGE         registry path for app/socket/migrate images
#   POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB
#   DATABASE_URL_PROD         postgres URL for main
#   DATABASE_URL_DEV          postgres URL for dev
#
# Optional:
#   K8S_NAMESPACE             default: doe25-group-5
#   K8S_IMAGE_PULL_SECRET     default: gitlab-registry-secret
#   APP_HOST_PROD/DEV         override the public Ingress host
#   ALERT_EMAIL_TO            receiver for Alertmanager email alerts
#   K8S_RUN_SEED              "true" to seed the DB after migration

set -euo pipefail

# ---- 1. Resolve environment from branch ------------------------------------
case "${CI_COMMIT_REF_NAME:-}" in
  main)
    APP_PREFIX="grupp-5-prod"
    APP_HOST="${APP_HOST_PROD:-grupp-5-prod.cc.k3s.chas-lab.dev}"
    DATABASE_URL="${DATABASE_URL_PROD:-${DATABASE_URL:-}}"
    ;;
  dev)
    APP_PREFIX="grupp-5-dev"
    APP_HOST="${APP_HOST_DEV:-grupp-5-dev.cc.k3s.chas-lab.dev}"
    DATABASE_URL="${DATABASE_URL_DEV:-${DATABASE_URL:-}}"
    ;;
  *)
    echo "Unsupported branch: '${CI_COMMIT_REF_NAME:-}'. Only main and dev deploy." >&2
    exit 1
    ;;
esac

: "${DATABASE_URL:?Set DATABASE_URL (or DATABASE_URL_PROD/DEV)}"
: "${POSTGRES_USER:?}"; : "${POSTGRES_PASSWORD:?}"; : "${POSTGRES_DB:?}"
: "${SMTP_HOST:?}"; : "${SMTP_PORT:?}"; : "${SMTP_SECURE:?}"
: "${SMTP_USER:?}"; : "${SMTP_PASSWORD:?}"; : "${EMAIL_FROM:?}"
: "${CI_REGISTRY_IMAGE:?}"; : "${CI_COMMIT_SHORT_SHA:?}"
export ALERT_EMAIL_TO="${ALERT_EMAIL_TO:-${EMAIL_FROM}}"

export APP_PREFIX APP_HOST CI_COMMIT_SHORT_SHA
export NAMESPACE="${K8S_NAMESPACE:-doe25-group-5}"
export IMAGE_PULL_SECRET="${K8S_IMAGE_PULL_SECRET:-gitlab-registry-secret}"
export APP_IMAGE="${CI_REGISTRY_IMAGE}:${CI_COMMIT_SHORT_SHA}"
export SOCKET_IMAGE="${CI_REGISTRY_IMAGE}/socket:${CI_COMMIT_SHORT_SHA}"
export MIGRATE_IMAGE="${CI_REGISTRY_IMAGE}/migrate:${CI_COMMIT_SHORT_SHA}"

# ---- 2. Materialize kubeconfig --------------------------------------------
# Supports KUBE_CONFIG_FILE (GitLab File variable) OR KUBE_CONFIG (base64/raw).
KUBECONFIG_PATH="$(mktemp)"
if [[ -n "${KUBE_CONFIG_FILE:-}" && -f "${KUBE_CONFIG_FILE}" ]]; then
  cp "${KUBE_CONFIG_FILE}" "${KUBECONFIG_PATH}"
elif echo "${KUBE_CONFIG:-}" | base64 -d >"${KUBECONFIG_PATH}" 2>/dev/null \
     && head -n1 "${KUBECONFIG_PATH}" | grep -q '^apiVersion'; then
  : # already decoded a base64 blob
elif [[ -n "${KUBE_CONFIG:-}" ]]; then
  printf '%s' "${KUBE_CONFIG}" >"${KUBECONFIG_PATH}"
else
  echo "Missing KUBE_CONFIG or KUBE_CONFIG_FILE" >&2
  exit 1
fi
export KUBECONFIG="${KUBECONFIG_PATH}"

# Collect diagnostics on any failure (kubectl rollout failures, etc).
on_error() {
  echo ""
  echo "✗ Deploy failed. Recent cluster state in namespace ${NAMESPACE}:"
  kubectl -n "${NAMESPACE}" get pods,deploy,sts,job 2>&1 | tail -40 || true
  echo ""
  kubectl -n "${NAMESPACE}" get events --sort-by=.metadata.creationTimestamp 2>&1 | tail -20 || true
}
trap on_error ERR

# ---- 3. Sync Secrets (idempotent) -----------------------------------------
sync_secret() {
  local name=$1; shift
  kubectl create secret generic "$name" \
    --namespace="${NAMESPACE}" \
    --dry-run=client -o yaml "$@" \
    | kubectl apply -f -
}

echo ">>> secrets"
sync_secret "${APP_PREFIX}-postgres-credentials" \
  --from-literal=POSTGRES_USER="${POSTGRES_USER}" \
  --from-literal=POSTGRES_PASSWORD="${POSTGRES_PASSWORD}" \
  --from-literal=POSTGRES_DB="${POSTGRES_DB}"

sync_secret "${APP_PREFIX}-app-env" \
  --from-literal=DATABASE_URL="${DATABASE_URL}" \
  --from-literal=APP_URL="https://${APP_HOST}" \
  --from-literal=SMTP_HOST="${SMTP_HOST}" \
  --from-literal=SMTP_PORT="${SMTP_PORT}" \
  --from-literal=SMTP_SECURE="${SMTP_SECURE}" \
  --from-literal=SMTP_USER="${SMTP_USER}" \
  --from-literal=SMTP_PASSWORD="${SMTP_PASSWORD}" \
  --from-literal=EMAIL_FROM="${EMAIL_FROM}"

sync_secret "${APP_PREFIX}-migrate-env" \
  --from-literal=POSTGRES_USER="${POSTGRES_USER}" \
  --from-literal=POSTGRES_PASSWORD="${POSTGRES_PASSWORD}" \
  --from-literal=POSTGRES_DB="${POSTGRES_DB}" \
  --from-literal=POSTGRES_HOST="${APP_PREFIX}-postgres" \
  --from-literal=DATABASE_URL="${DATABASE_URL}" \
  --from-literal=RUN_SEED="${K8S_RUN_SEED:-false}"

# ---- 4. Apply manifests ----------------------------------------------------
SUBSTS='${APP_PREFIX} ${APP_HOST} ${APP_IMAGE} ${SOCKET_IMAGE} ${MIGRATE_IMAGE} ${IMAGE_PULL_SECRET} ${CI_COMMIT_SHORT_SHA} ${SMTP_HOST} ${SMTP_PORT} ${SMTP_SECURE} ${SMTP_USER} ${SMTP_PASSWORD} ${EMAIL_FROM} ${ALERT_EMAIL_TO}'
apply() {
  envsubst "${SUBSTS}" <"$1" | kubectl apply -n "${NAMESPACE}" -f -
}

echo ">>> postgres"
apply k8s/10-postgres.yml
kubectl rollout status "statefulset/${APP_PREFIX}-postgres" -n "${NAMESPACE}" --timeout=10m

echo ">>> migrate job"
JOB_NAME="${APP_PREFIX}-migrate-${CI_COMMIT_SHORT_SHA}"
kubectl delete job "${JOB_NAME}" -n "${NAMESPACE}" --ignore-not-found
apply k8s/40-migrate-job.yml
kubectl wait --for=condition=complete "job/${JOB_NAME}" -n "${NAMESPACE}" --timeout=15m \
  || { kubectl logs -n "${NAMESPACE}" -l "job-name=${JOB_NAME}" --tail=200 --all-containers; exit 1; }

# Socket rolls out first so the app can resolve APP_INTERNAL_URL on startup.
echo ">>> socket"
apply k8s/30-socket.yml
kubectl rollout status "deployment/${APP_PREFIX}-socket" -n "${NAMESPACE}" --timeout=10m

echo ">>> app"
apply k8s/20-app.yml
kubectl rollout status "deployment/${APP_PREFIX}-app" -n "${NAMESPACE}" --timeout=10m

echo ">>> monitoring"
apply k8s/60-monitoring.yml
kubectl rollout status "deployment/${APP_PREFIX}-prometheus" -n "${NAMESPACE}" --timeout=10m
kubectl rollout status "deployment/${APP_PREFIX}-grafana" -n "${NAMESPACE}" --timeout=10m
kubectl rollout status "deployment/${APP_PREFIX}-alertmanager" -n "${NAMESPACE}" --timeout=10m

echo ">>> ingress"
apply k8s/50-ingress.yml

echo ""
echo "✓ Deployed ${APP_PREFIX} → https://${APP_HOST}"
echo "  Image: ${APP_IMAGE}"
