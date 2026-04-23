# Heart Rate Detection App — FA23-BCS-013
## DevOps Lab Mid Exam — COMSATS University

---

## ✅ STEP-BY-STEP COMMANDS (Do in order)

### PART 1 — DOCKER

```bash
# 1. Verify Docker installed
docker --version
docker info

# 2. Go into backend folder
cd FA23-BCS-013/backend

# 3. Build image with YOUR REG NO as tag
docker build -t FA23-BCS-013 .

# 4. Run container locally
docker run -d -p 5000:5000 --name heartrate-app FA23-BCS-013

# 5. Verify it works
curl http://localhost:5000/api/health
# Or open browser: http://localhost:5000

# 6. Check running containers
docker ps

# Screenshot: docker ps output ✓
```

---

### PART 2 — DOCKER HUB PUSH

```bash
# Login to Docker Hub
docker login

# Tag image with your Docker Hub username
docker tag FA23-BCS-013 hannan3012/FA23-BCS-013:latest

# Push to Docker Hub
docker push hannan3012/FA23-BCS-013:latest

# Screenshot: successful push output ✓
```

---

### PART 3 — GIT & GITHUB

```bash
# In root project folder
cd FA23-BCS-013

# Initialize git
git init

# Add remote (create repo on github.com first named: FA23-BCS-013)
git remote add origin https://github.com/hannan3012/FA23-BCS-013.git

# First commit
git add .
git commit -m "Initial commit: Heart Rate Detection App with Docker setup"
git push -u origin main

# Make a small fix (e.g. edit README)
echo "## Updated" >> README.md
git add README.md
git commit -m "Fix: update documentation and improve README"
git push

# Screenshot: git log --oneline ✓
git log --oneline
```

---

### PART 4 — KUBERNETES (Azure AKS)

```bash
# Install Azure CLI if needed
# az login

# Create Resource Group
az group create --name HeartRateRG --location eastus

# Create AKS Cluster
az aks create --resource-group HeartRateRG --name HeartRateCluster \
  --node-count 2 --enable-addons monitoring --generate-ssh-keys

# Get credentials
az aks get-credentials --resource-group HeartRateRG --name HeartRateCluster

# Deploy to Kubernetes
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# Check pods running
kubectl get pods
kubectl get deployments

# Get public IP (wait 2-3 mins)
kubectl get service heartrate-service

# Screenshot: kubectl get pods, kubectl get svc ✓

# Scale demo (change replicas)
kubectl scale deployment heartrate-deployment --replicas=4
kubectl get pods

# Screenshot: 4 pods running ✓
```

---

### PART 5 — TROUBLESHOOTING EXAMPLE

**Issue: Image Pull Error (ImagePullBackOff)**

```bash
# Diagnose
kubectl describe pod <pod-name>
# Error: Failed to pull image "hannan3012/FA23-BCS-013:latest": unauthorized

# Fix: Make Docker Hub repo public OR re-login
docker login
docker push hannan3012/FA23-BCS-013:latest

# Or create K8s secret for private registry:
kubectl create secret docker-registry regcred \
  --docker-username=hannan3012 \
  --docker-password=YOUR_PASSWORD \
  --docker-email=YOUR_EMAIL

# After fix, restart deployment
kubectl rollout restart deployment heartrate-deployment
kubectl get pods

# Screenshot: pods now Running ✓
```

---

## File Structure
```
FA23-BCS-013/
├── backend/
│   ├── server.js          ← Express API
│   ├── package.json
│   ├── Dockerfile         ← Multi-stage optimized
│   └── .dockerignore
├── frontend/
│   └── index.html         ← Heart Rate UI
├── k8s/
│   ├── deployment.yaml    ← K8s Deployment (2 replicas)
│   └── service.yaml       ← LoadBalancer Service
└── README.md
```

## Docker Best Practices Applied
1. **Multi-stage build** — builder stage installs deps, production stage copies only what's needed (smaller image)
2. **.dockerignore** — excludes node_modules, .git, test files from image context
3. **Non-root user** — runs as `appuser` not root (security)
4. **HEALTHCHECK** — Kubernetes can detect unhealthy containers

## Azure Architecture
- **Resource Group**: HeartRateRG
- **AKS Cluster**: HeartRateCluster (2 nodes)
- **LoadBalancer Service**: exposes app on public IP port 80
- **Deployment**: 2 replicas → scaled to 4 for demo
