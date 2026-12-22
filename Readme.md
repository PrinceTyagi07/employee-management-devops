# Employee Management System -- DevOps Project

A full-stack Employee Management System used to practice and demonstrate
an end-to-end DevOps workflow: containerization, Kubernetes deployment,
Helm-based configuration, CI/CD with GitHub Actions, and GitOps-based
delivery with Argo CD.

> **Deployment environment:** Local Kubernetes cluster on Minikube. This
> project is not currently deployed on AWS EKS.

------------------------------------------------------------------------

## Table of Contents

-   [Project Overview](#project-overview)
-   [Application Architecture](#application-architecture)
-   [Technology Stack](#technology-stack)
-   [What I Implemented](#what-i-implemented)
-   [CI/CD and GitOps Workflow](#cicd-and-gitops-workflow)
-   [Kubernetes Setup](#kubernetes-setup)
-   [Repository Structure](#repository-structure)
-   [How to Verify the Deployment](#how-to-verify-the-deployment)
-   [Configuration and Secrets](#configuration-and-secrets)
-   [Current Scope and Future
    Improvements](#current-scope-and-future-improvements)

------------------------------------------------------------------------

## Project Overview

The project contains:

-   **Frontend:** Next.js application running on port `3001`.
-   **Backend:** Node.js and Express REST API running on port `5000`.
-   **Database:** MongoDB, connected by the backend.

The main goal was not only to run the application, but to build an
automated delivery process around it.

I worked on packaging the frontend and backend into Docker images,
publishing those images to Docker Hub, deploying the application to
Kubernetes, managing Kubernetes resources with Helm, and automating
deployment updates through GitHub Actions and Argo CD.

## Application Architecture

``` mermaid
flowchart TD
    U[User / Browser] --> I[NGINX Ingress]
    I -->|/| F[Frontend Service]
    I -->|/api| B[Backend Service]
    F --> FP[Frontend Pod]
    B --> BP1[Backend Pod 1]
    B --> BP2[Backend Pod 2]
    BP1 --> M[(MongoDB)]
    BP2 --> M
```

The application runs in the `employee-management` namespace inside a
local Minikube Kubernetes cluster.

-   The frontend is exposed through a Kubernetes NodePort Service.
-   The backend is exposed internally through a ClusterIP Service.
-   NGINX Ingress routes browser traffic to the frontend and `/api`
    requests to the backend.
-   The backend connects to MongoDB running outside the Kubernetes
    cluster on the host machine.

## Technology Stack

  Area                             Technology
  -------------------------------- --------------------------------------
  Frontend                         Next.js, TypeScript
  Backend                          Node.js, Express
  Database                         MongoDB
  Containerization                 Docker
  Image Registry                   Docker Hub
  Orchestration                    Kubernetes
  Local Kubernetes                 Minikube
  Package Management               Helm
  CI/CD                            GitHub Actions
  GitOps / Continuous Deployment   Argo CD
  Ingress                          NGINX Ingress Controller
  Autoscaling                      Kubernetes Horizontal Pod Autoscaler
  Source Control                   Git and GitHub

## What I Implemented

### 1. Docker -- Containerization

-   Created separate Docker images for the frontend and backend.
-   Built the images so the two application components can run as
    containers.
-   Used Docker Compose during local application setup.
-   Published the application images to Docker Hub.

Image repositories:

-   Backend: `princetyagi07/employee-management-backend`
-   Frontend: `princetyagi07/employee-management-frontend`

### 2. Kubernetes -- Application Deployment

Deployed the frontend and backend into the `employee-management`
namespace.

**Backend** - Kubernetes Deployment: `ems-backend` - Kubernetes Service:
`ems-backend` - Service type: `ClusterIP` - Application port: `5000` -
Configured two backend replicas as the baseline.

**Frontend** - Kubernetes Deployment: `ems-frontend` - Kubernetes
Service: `ems-frontend` - Service type: `NodePort` - Application port:
`3001` - NodePort: `30081`

This separates the application workloads and provides Kubernetes-managed
Pod replacement and service discovery.

### 3. ConfigMaps and Secrets

-   Used a ConfigMap named `ems-backend-config` for non-sensitive
    backend configuration.
-   Used a Kubernetes Secret named `ems-backend-secret` for the MongoDB
    connection string.
-   Kept secret manifests and sensitive values out of the Git
    repository.

**Important:** Never commit real passwords, tokens, database
credentials, or populated Secret files to GitHub.

### 4. Horizontal Pod Autoscaler (HPA)

Configured an HPA for the backend Deployment:

  Setting                    Value
  ------------------------ -------
  Minimum replicas               2
  Maximum replicas               5
  CPU utilization target       50%

Practiced generating CPU load and observed the backend replica count
increase and later scale down.

### 5. NGINX Ingress

Configured an Ingress resource named `ems-ingress`.

-   Host: `ems.local`
-   `/` routes to the frontend Service.
-   `/api` routes to the backend Service.

This provides a single application entry point and routes requests to
the correct application component.

### 6. Helm -- Kubernetes Package Management

Created a Helm chart under `helm/employee-management`.

The chart manages the application's Kubernetes resources, including:

-   Frontend and backend Deployments
-   Frontend and backend Services
-   Backend ConfigMap
-   Backend HPA
-   Ingress

Used `values.yaml` to manage image repositories, image tags, ports,
replica settings, resource requests and limits, autoscaling settings,
and Ingress configuration.

Validated the chart using `helm lint` and inspected the generated
manifests using `helm template`.

### 7. GitHub Actions -- CI and Image Publishing

Created a GitHub Actions workflow at:

`.github/workflows/docker-build.yml`

The workflow is configured to run for relevant pushes to the `main`
branch and can also be started manually.

The workflow performs these steps:

1.  Checks out the source code.
2.  Sets up Node.js.
3.  Installs backend dependencies and runs backend tests.
4.  Installs frontend dependencies and runs the frontend lint check.
5.  Builds the backend and frontend Docker images.
6.  Authenticates to Docker Hub using GitHub repository secrets.
7.  Pushes `latest` and commit-SHA image tags to Docker Hub.
8.  Updates the image tags in the Helm `values.yaml` file to the current
    commit SHA.
9.  Commits and pushes the Helm image-tag update back to the repository.

Docker Hub credentials are stored as GitHub Actions secrets, not
hardcoded in the workflow.

### 8. Argo CD -- GitOps and Automatic Deployment

Configured Argo CD to monitor this GitHub repository.

  -------------------------------------------------------------------------------------------------------
  Setting                             Value
  ----------------------------------- -------------------------------------------------------------------
  Application                         `employee-management`

  Namespace                           `argocd`

  Repository                          `https://github.com/PrinceTyagi07/employee-management-devops.git`

  Branch                              `main`

  Manifest path                       `helm/employee-management`

  Destination namespace               `employee-management`
  -------------------------------------------------------------------------------------------------------

Argo CD watches the Helm chart in Git and automatically synchronizes
changes to the Minikube cluster.

Configured automated sync and self-healing. Automatic pruning is
disabled to avoid deleting resources simply because they are removed
from Git.

The Argo CD Application was verified with `Synced` and `Healthy` status.

## CI/CD and GitOps Workflow

The automated delivery flow is:

``` mermaid
flowchart TD
    A[Developer pushes code to GitHub] --> B[GitHub Actions starts]
    B --> C[Backend tests and frontend lint]
    C --> D[Build frontend and backend Docker images]
    D --> E[Push images to Docker Hub]
    E --> F[Update image tags in Helm values.yaml]
    F --> G[Commit and push Helm change to GitHub]
    G --> H[Argo CD detects Git change]
    H --> I[Argo CD syncs Helm chart]
    I --> J[Kubernetes performs application rollout]
    J --> K[Application runs on Minikube]
```

This creates a GitOps-based deployment process: Git is the source of
truth for the Kubernetes deployment configuration, and Argo CD
reconciles the cluster with the configuration stored in the repository.

## Kubernetes Setup

The main Kubernetes resources are deployed in:

`employee-management`

Useful commands:

``` bash
# Check application Pods
kubectl get pods -n employee-management

# Check Deployments
kubectl get deployments -n employee-management

# Check Services
kubectl get services -n employee-management

# Check Ingress
kubectl get ingress -n employee-management

# Check backend autoscaling
kubectl get hpa -n employee-management

# Check Argo CD Application status
kubectl get application employee-management -n argocd
```

To inspect the deployed image versions:

``` bash
kubectl get deployments -n employee-management \
  -o jsonpath="{range .items[*]}{.metadata.name}{': '}{.spec.template.spec.containers[0].image}{'\n'}{end}"
```

## Repository Structure

The repository is organized around application code, automation, and
deployment configuration. The main paths include:

``` text
employee-management-devops/
├── .github/
│   └── workflows/
│       └── docker-build.yml
├── backend/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── helm/
│   └── employee-management/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
└── .gitignore
```

Additional local Kubernetes manifests and practice files may exist under
`k8s/`. The Argo CD deployment source is the Helm chart at
`helm/employee-management`.

## How to Verify the Deployment

After starting the local Docker Desktop and Minikube environment, use:

``` bash
minikube status
kubectl get nodes
kubectl get pods -n employee-management
kubectl get services -n employee-management
kubectl get ingress -n employee-management
kubectl get hpa -n employee-management
kubectl get application employee-management -n argocd
```

Expected Argo CD Application health after a successful reconciliation:

``` text
SYNC STATUS:   Synced
HEALTH STATUS: Healthy
```

The application can be accessed through the configured local Ingress
setup. The `ems.local` hostname must resolve to the local
Minikube/Ingress endpoint on the machine being used.

## Configuration and Secrets

This repository intentionally does not include real credentials.

Before running the project in another environment, configure:

-   MongoDB connection string in the Kubernetes Secret
    `ems-backend-secret`.
-   Docker Hub username and access token in GitHub repository Actions
    secrets:
    -   `DOCKERHUB_USERNAME`
    -   `DOCKERHUB_TOKEN`

Use your own values and keep them private. Do not paste credentials into
README files, source code, screenshots, or public commits.

## Current Scope and Future Improvements

### Implemented

-   Dockerized frontend and backend.
-   Docker Hub image publishing.
-   Kubernetes deployment on local Minikube.
-   Services, Ingress, ConfigMap and Secret integration.
-   Backend HPA.
-   Helm chart and validation.
-   GitHub Actions CI and image publishing workflow.
-   Argo CD GitOps synchronization and automatic deployment.
-   Verified Argo CD Application health as `Synced` and `Healthy`.

### Planned / Future Work

-   Add Prometheus and Grafana for metrics dashboards and monitoring.
-   Improve centralized logging and alerting.
-   Add more automated integration and end-to-end tests.
-   Add detailed operational and troubleshooting documentation.
-   Provision cloud infrastructure using Terraform.
-   Deploy to AWS EKS in a future phase.

**Current limitation:** The Kubernetes deployment demonstrated here runs
locally on Minikube. Terraform-based AWS infrastructure provisioning and
AWS EKS deployment are future work and are not claimed as completed.

------------------------------------------------------------------------

## Author

**Prince Tyagi**

GitHub: [PrinceTyagi07](https://github.com/PrinceTyagi07)

Repository:
[employee-management-devops](https://github.com/PrinceTyagi07/employee-management-devops)
