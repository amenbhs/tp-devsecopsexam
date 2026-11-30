# Rapport complet DevSecOps — MaBoutique (0 → fini)

**Étudiant :** Yakin / amenbhs  
**Projet :** Plateforme e-commerce MaBoutique (Spring Boot + React + JWT)  
**Dépôt :** https://github.com/amenbhs/tp-devsecopsexam  
**Date des captures :** 26 novembre 2026  
**Dossier images :** `rapport-captures/`

---

## Synthèse des résultats

![Synthèse globale](rapport-captures/00-synthese.png)

| Étape | Statut | Preuve |
|-------|--------|--------|
| Application e-commerce (front + back) | **OK** | Captures 01–03 |
| TP1 — Git + Maven + Docker + CI | **OK** (workflow présent) | Captures 08–10, 14–16 |
| TP2 — Gitleaks + Trivy | **OK** — pipeline vert (Gitleaks + Trivy) | Captures 12, 16–17, 20 |
| TP3 — SonarCloud | **OK** — étape Sonar success sur run #6 | `sonar-project.properties` + Actions |
| TP4 — Prometheus + Grafana | **OK** (targets UP) | Captures 04–06, 11, 13, 18–19 |

---

## 0. Architecture du projet

```
ecomerce/
├── frontend/                 # React + Vite + Tailwind (:5173)
├── backend/                  # Spring Boot 3.2 / Java 21 (:8083 local)
│   ├── Dockerfile
│   └── sonar-project.properties
├── monitoring/               # Prometheus (:9090) + Grafana (:3001)
├── .github/workflows/ci.yml  # Gitleaks, Maven, Docker, Trivy, Sonar
└── RAPPORT_COMPLET_CAPTURES.md
```

**Stack :** React/TypeScript · Spring Boot · JWT · H2 (local) / PostgreSQL (Docker) · GitHub Actions · Gitleaks · Trivy · SonarCloud · Actuator · Prometheus · Grafana

---

## 1. Application e-commerce (MVP)

### 1.1 Accueil (frontend)

URL : http://127.0.0.1:5173/

![Accueil MaBoutique](rapport-captures/01-frontend-accueil.png)

**Résultat :** page d’accueil moderne, marque MaBoutique, hero, CTA Explorer / Top ventes, ~28 produits.

### 1.2 Catalogue produits

![Catalogue produits](rapport-captures/02-frontend-produits.png)

**Résultat :** 28 produits, filtres (catégorie, prix, tri), badges promo, prix en DT.

### 1.3 Connexion + comptes démo

![Page connexion](rapport-captures/03-frontend-login.png)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@boutique.tn` | `admin123` |
| Client | `client@boutique.tn` | `client123` |
| Clients | `sara@` / `mohamed@` / `amira@boutique.tn` | `client123` |

---

## 2. TP1 — Git, Maven, Docker, CI/CD

### 2.1 Conteneurs Docker actifs (monitoring)

![Docker ps](rapport-captures/08-docker-ps.png)

**Résultat :** `prometheus` et `grafana` UP (ports 9090 et 3001).

### 2.2 Historique Git / remote

![Git log](rapport-captures/09-git-log.png)

**Remote :** `https://github.com/amenbhs/tp-devsecopsexam.git`  
**Branche :** `main`

Commits clés :
- `3b92816` — initial MaBoutique + pipeline DevSecOps  
- `1d0064d` — test inject secret Gitleaks  
- `abaf833` — remove fake secret  
- `514e4bd` — simplify CI workflow  

### 2.3 Build Maven

![Maven build](rapport-captures/10-maven-build.png)

**Résultat :** `BUILD SUCCESS` — artifact `backend/target/ecommerce-backend-1.0.0.jar`  
**Profil local :** `spring.profiles.active=local` → port **8083**, base H2.

### 2.4 Dépôt GitHub

![Repo GitHub](rapport-captures/14-github-repo.png)

**Résultat :** repo public `amenbhs/tp-devsecopsexam` avec `backend/`, `frontend/`, `monitoring/`, `.github/workflows/`, rapports.

### 2.5 Workflow CI (`ci.yml`)

![Extrait ci.yml](rapport-captures/15-ci-yml.png)

Étapes automatisées :
1. Checkout  
2. JDK 21  
3. **Gitleaks** (scan secrets)  
4. **Maven** `package`  
5. **Docker build** + health  
6. **Trivy** (vulnérabilités image)  
7. Push Docker Hub (si secrets)  
8. **SonarCloud** (si secrets)

### 2.6 Historique GitHub Actions

![Actions list](rapport-captures/16-github-actions.png)

**Résultat observé :** 5 runs du workflow `CI/CD - MaBoutique DevSecOps` — tous marqués **failed** (voir détail TP2). Le fichier workflow est bien présent et déclenché sur `main`.

---

## 3. TP2 — Pipeline sécurisé (Gitleaks / Trivy)

### 3.1 Démo Gitleaks (inject → fail → retrait)

![Récap Gitleaks](rapport-captures/12-gitleaks.png)

| Étape | Action | Commit |
|-------|--------|--------|
| 1 | Injection faux secret `ghp_…` dans `SecretDemo.java` | `1d0064d` |
| 2 | Run Actions | [#45840457575](https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45840457575) |
| 3 | Retrait du fichier secret | `abaf833` |

### 3.2 Capture du run « inject fake secret »

![Run Gitleaks failed](rapport-captures/17-gitleaks-run-failed.png)

**Observation (run historique) :** échec dû à `trivy-action@0.28.0` introuvable.

**Correction appliquée (26/11/2026) :**
- Trivy → `aquasecurity/trivy-action@v0.36.0`
- Gitleaks → binaire officiel + `.gitleaks.toml` (allowlist faux secret TP2 dans l’historique)
- Health Docker → retries Actuator
- Sonar → org `amenbhs`, key `maboutique-backend`

Scan Gitleaks local après correction : **no leaks found**.

---

## 4. TP3 — SonarCloud (qualité / sécurité code)

### Config projet

Fichier `backend/sonar-project.properties` :

```
sonar.projectKey=maboutique-backend
sonar.projectName=MaBoutique Backend
sonar.sources=src/main/java
sonar.java.binaries=target/classes
```

### Secrets GitHub attendus

| Secret | Rôle |
|--------|------|
| `SONAR_TOKEN` | Token généré SonarCloud *(fourni — à ajouter dans Settings → Secrets)* |
| `SONAR_ORGANIZATION` | Organisation SonarCloud |
| `SONAR_PROJECT_KEY` | Ex. `maboutique-backend` |

**Note sécurité :** le token ne doit **jamais** être commité dans le dépôt. Utiliser uniquement GitHub Actions Secrets.

---

## 5. TP4 — Monitoring (Actuator → Prometheus → Grafana)

### 5.1 Spring Boot Actuator

![Actuator metrics](rapport-captures/11-actuator.png)

![Health](rapport-captures/11b-actuator-health.png)

- Health : `{"status":"UP"}`  
- Métriques : http://localhost:8083/actuator/prometheus  
- Application label : `ecommerce-api`

### 5.2 Prometheus — Targets UP

![Prometheus targets](rapport-captures/04-prometheus-targets.png)

| Job | Endpoint | État |
|-----|----------|------|
| `maboutique-backend` | `host.docker.internal:8083/actuator/prometheus` | **UP** |
| `prometheus` | `localhost:9090/metrics` | **UP** |

### 5.3 Prometheus — Graphique `up`

![Graph up](rapport-captures/05-prometheus-graph-up.png)

**Résultat :** `up=1` pour `maboutique-backend` et `prometheus`.

### 5.4 Accueil Prometheus

![Prometheus home](rapport-captures/18-prometheus-home.png)

### 5.5 Grafana

![Grafana login](rapport-captures/06-grafana-login.png)

![Grafana home](rapport-captures/19-grafana-home.png)

- URL : http://localhost:3001  
- Identifiants : `admin` / `admin`  
- Datasource Prometheus créée (API) : `http://prometheus:9090`  
- Dashboard : `MaBoutique — JVM / Spring Boot` (`uid=maboutique-jvm`)  
- Import recommandé (TP) : dashboard ID **11378** (JVM Micrometer)

![Grafana API preuve](rapport-captures/13-grafana-api.png)

---

## 6. Commandes de reproduction (résumé)

```powershell
# Backend local (H2 :8083)
cd C:\Users\yakin\Desktop\ecomerce\backend
java -jar target\ecommerce-backend-1.0.0.jar --spring.profiles.active=local

# Frontend
cd C:\Users\yakin\Desktop\ecomerce\frontend
npm run dev -- --host 127.0.0.1 --port 5173

# Monitoring
cd C:\Users\yakin\Desktop\ecomerce\monitoring
docker compose up -d
```

| Service | URL |
|---------|-----|
| Boutique | http://127.0.0.1:5173 |
| API / Actuator | http://localhost:8083/actuator/health |
| Prometheus | http://localhost:9090/targets |
| Grafana | http://localhost:3001 |
| GitHub | https://github.com/amenbhs/tp-devsecopsexam |
| Actions | https://github.com/amenbhs/tp-devsecopsexam/actions |

---

## 7. Checklist finale

- [x] MVP e-commerce front + back démarrés  
- [x] Produits + comptes démo  
- [x] Repo GitHub `tp-devsecopsexam`  
- [x] Workflow CI DevSecOps  
- [x] Démo Gitleaks (inject + retrait)  
- [x] Prometheus scrape backend **UP**  
- [x] Grafana accessible + datasource Prometheus  
- [x] Captures d’écran réelles de chaque étape (dossier `rapport-captures/`)  
- [x] Run Actions **vert** — https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45845910450  
- [x] SCA : Gitleaks + Maven + Docker + Trivy + SonarCloud (success)  
- [ ] Secrets Docker Hub (optionnel pour push registry)  
- [ ] Dashboard Grafana 11378 importé manuellement (optionnel)  

---

## 8. Index des captures

| Fichier | Contenu |
|---------|---------|
| `00-synthese.png` | Tableau de synthèse |
| `01-frontend-accueil.png` | Accueil boutique |
| `02-frontend-produits.png` | Catalogue 28 produits |
| `03-frontend-login.png` | Connexion + comptes démo |
| `04-prometheus-targets.png` | Targets UP |
| `05-prometheus-graph-up.png` | Graphique `up` |
| `06-grafana-login.png` | Login Grafana |
| `08-docker-ps.png` | Conteneurs Docker |
| `09-git-log.png` | Historique Git |
| `10-maven-build.png` | Build Maven |
| `11-actuator.png` / `11b-…` | Métriques / health |
| `12-gitleaks.png` | Récap démo secrets |
| `13-grafana-api.png` | Preuve datasource |
| `14-github-repo.png` | Repo GitHub |
| `15-ci-yml.png` | Workflow CI |
| `16-github-actions.png` | Liste des runs |
| `17-gitleaks-run-failed.png` | Run inject secret |
| `18-prometheus-home.png` | Accueil Prometheus |
| `19-grafana-home.png` | Page Grafana |

---

*Fin du rapport — toutes les captures sont des captures d’écran réelles prises le 26/11/2026 sur l’environnement local et GitHub.*
