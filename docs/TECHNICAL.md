# grupp-5

A Next.js (App Router) social activities app with a Socket.io chat sidecar
and a Postgres database. CI/CD via GitLab → containers on the school k3s
cluster.

## Project layout

```
src/
  app/(auth)/          # Public auth pages (login, register)
  app/(main)/          # Protected app shell (explore, profile, …)
  app/api/(auth)/      # Auth-related API routes
  app/api/(domain)/    # Domain API routes (bucket, categories, …)
  components/features/ # Domain-specific UI
  components/layout/   # App layout/providers
  components/ui/       # Reusable primitives
  hooks/, lib/, types/ # Shared utilities
docker/                # Dockerfiles + migration entrypoint
k8s/                   # Kubernetes manifests (envsubst templates)
scripts/deploy-k8s.sh  # CI deploy script (kubectl + envsubst)
.gitlab-ci.yml         # Pipeline (lint → build → deploy)
```

## Local development

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create `.env` in the repo root:

   ```env
   POSTGRES_USER=postgres

   POSTGRES_PASSWORD=postgres

   POSTGRES_DB=grupp5

   DATABASE_URL="postgres://postgres:postgres@localhost:5432/grupp5"

   CI_REGISTRY_IMAGE=local

   image_tag=dev

   stack_name=local

   ADMIN_EMAIL=admin@example.com

   ADMIN_PASSWORD=your-admin-password

   ADMIN_JWT_SECRET=your-admin-jwt-secret

   # Email (SMTP) - Mailpit dev: host=localhost, port=1025, no auth

   SMTP_HOST=smtp-relay.brevo.com

   SMTP_PORT=587

   SMTP_SECURE=false

   SMTP_USER=your-smtp-user

   SMTP_PASSWORD=your-smtp-password

   EMAIL_FROM=your-email@example.com
   ```

3. Start Postgres, apply schema and seed:

   ```bash
   pnpm db
   ```

4. Run the app (Next.js + socket server):

   ```bash
   pnpm dev
   ```

   Open <http://localhost:3000>.

5. Optional: Drizzle Studio:

   ```bash
   pnpm db:studio
   ```

6. Stop / wipe the local database container:

   ```bash
   docker compose down       # keeps data
   docker compose down -v    # wipes the volume
   ```

## Deployment

The pipeline (`.gitlab-ci.yml`) has three stages:

| Stage      | What it does                                                                                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **lint**   | Runs ESLint on every branch.                                                                                                                                                                                                                                                        |
| **build**  | Builds and pushes three images to the GitLab registry (`app`, `socket`, `migrate`), tagged with both the branch (`dev` / `latest`) and the immutable commit SHA.                                                                                                                    |
| **deploy** | `dev` → staging, `main` → production. `scripts/deploy-k8s.sh` decodes the kubeconfig, syncs Secrets, applies the manifests in `k8s/` via `envsubst`, runs the Drizzle migration Job, rolls out the socket + app Deployments, and brings up the per-environment observability stack. |

### Public URLs

- Staging: <https://grupp-5-dev.cc.k3s.chas-lab.dev>
- Production: <https://grupp-5-prod.cc.k3s.chas-lab.dev>

### Observability

Each environment now ships with Prometheus, Grafana, and Alertmanager from [k8s/60-monitoring.yml](./k8s/60-monitoring.yml).

- App metrics: `GET /api/metrics`
- Socket metrics: `GET /metrics`
- Socket health: `GET /health`

Grafana is provisioned with Prometheus as its datasource. Alertmanager can send email alerts using the same SMTP variables already required by the app.

### GitOps shape

The repo is still synced by GitLab CI today, but the desired state is now declared as environment-specific Kubernetes manifests, which makes it straightforward to hand the same repo to a GitOps controller later without restructuring the application.

### Required GitLab CI/CD variables

| Variable                                              | Purpose                                             |
| ----------------------------------------------------- | --------------------------------------------------- |
| `KUBE_CONFIG`                                         | Cluster credentials (base64 or raw kubeconfig YAML) |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Database credentials                                |
| `DATABASE_URL_DEV`                                    | Postgres URL with host `grupp-5-dev-postgres`       |
| `DATABASE_URL_PROD`                                   | Postgres URL with host `grupp-5-prod-postgres`      |
| `CI_REGISTRY_*` (auto)                                | GitLab registry login                               |

Optional knobs are documented at the top of [.gitlab-ci.yml](./.gitlab-ci.yml)
and [scripts/deploy-k8s.sh](./scripts/deploy-k8s.sh).

### Local diagnostics

To investigate a failed pipeline deploy:

```bash
kubectl -n doe25-group-5 get pods,deploy,sts,job,ingress
kubectl -n doe25-group-5 logs deployment/grupp-5-dev-app --tail=200
kubectl -n doe25-group-5 describe deployment grupp-5-dev-app
kubectl -n doe25-group-5 get events --sort-by=.metadata.creationTimestamp
```

The deploy script also dumps a tail of pods/events on any failure.
