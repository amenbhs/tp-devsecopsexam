# Rapport chronologique complet — MaBoutique DevSecOps

**De l’import / création du projet jusqu’à la fin**  
**Dépôt :** https://github.com/amenbhs/tp-devsecopsexam  
**Date :** 26 novembre 2026  
**Étudiant / compte :** amenbhs  

Ce document liste **toutes les étapes réalisées** et les **commandes exécutées**, dans l’ordre chronologique.

---

## Phase 0 — Contexte initial

| Élément | Valeur |
|---------|--------|
| Dossier local | `C:\Users\yakin\Desktop\ecomerce` |
| Stack cible | Spring Boot 3.2 + Java 21 + React/Vite/TS + JWT + PostgreSQL/H2 |
| Objectif | MVP e-commerce + intégration TP DevSecOps 1 → 4 |

Le workspace était vide / à construire → scaffolding complet du projet.

---

## Phase 1 — Création du projet e-commerce (MVP)

### 1.1 Backend Spring Boot

**Étapes :**
1. Création du module `backend/` (Maven, Java 21)
2. Entités : User, Product, Category, Order, OrderItem…
3. Sécurité JWT (`SecurityConfig`, `JwtService`)
4. Controllers REST : auth, products, categories, orders, admin
5. `DataInitializer` : ~28 produits + comptes démo
6. Actuator + Micrometer Prometheus (TP4)
7. Profil local H2 : `application-local.yml` (port **8083**)
8. `Dockerfile` multi-stage Maven → JRE

**Commandes typiques :**

```powershell
cd C:\Users\yakin\Desktop\ecomerce\backend
# Build
.\.tools\maven\bin\mvn.cmd -B clean package -DskipTests
# ou
mvn -B clean package -DskipTests

# Lancement local (H2)
java -jar target\ecommerce-backend-1.0.0.jar --spring.profiles.active=local --server.port=8083
```

**Vérifications :**

```powershell
Invoke-WebRequest http://localhost:8083/actuator/health -UseBasicParsing
Invoke-WebRequest http://localhost:8083/api/products -UseBasicParsing
Invoke-WebRequest http://localhost:8083/actuator/prometheus -UseBasicParsing
```

### 1.2 Frontend React + Vite

**Étapes :**
1. Création `frontend/` (Vite + React + TypeScript + Tailwind)
2. Pages : Accueil, Produits, Login, Panier, Admin…
3. Proxy API → backend (`vite.config.ts` → `http://localhost:8083`)
4. Design moderne + comptes démo cliquables

**Commandes :**

```powershell
cd C:\Users\yakin\Desktop\ecomerce\frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

**URL :** http://127.0.0.1:5173/

**Comptes démo :**

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@boutique.tn | admin123 |
| Client | client@boutique.tn | client123 |
| Clients | sara@ / mohamed@ / amira@boutique.tn | client123 |

### 1.3 Docker Compose applicatif

Fichier racine `docker-compose.yml` : Postgres + backend + frontend.

```powershell
cd C:\Users\yakin\Desktop\ecomerce
docker compose up -d --build
```

*(En cas de conflit port 8080 / VMP désactivé → mode local H2:8083 + Vite:5173.)*

---

## Phase 2 — Intégration DevSecOps (TP1 → TP4)

### 2.1 Fichiers ajoutés

```
ecomerce/
├── .github/workflows/ci.yml          # Pipeline CI/CD + SCA
├── .gitleaks.toml                    # Allowlist secret pédagogique TP2
├── backend/
│   ├── Dockerfile
│   └── sonar-project.properties
├── monitoring/
│   ├── docker-compose.yml            # Prometheus + Grafana
│   └── prometheus.yml
├── RAPPORT_DEVSECOPS.md
├── RESULTATS_TP.md
├── RAPPORT_COMPLET_CAPTURES.md
├── RAPPORT_DEVSECOPS_COMPLET.pdf
└── RAPPORT_CHRONOLOGIQUE_COMPLET.md  # ce fichier
```

### 2.2 TP1 — Git, Maven, Docker, CI

**Commandes Git (mise sur GitHub `tp-devsecopsexam`) :**

```powershell
cd C:\Users\yakin\Desktop\ecomerce
git init
git add .
git commit -m "feat: initial MaBoutique e-commerce with DevSecOps pipeline"
git branch -M main
git remote add origin https://github.com/amenbhs/tp-devsecopsexam.git
git push -u origin main
```

**Maven :**

```powershell
cd backend
mvn -B clean package -DskipTests
```

**Docker image backend :**

```powershell
cd backend
docker build -t maboutique-backend:latest .
```

### 2.3 TP2 — Pipeline sécurisé (Gitleaks + Trivy)

**Démo Gitleaks — injection faux secret :**

```powershell
# Création SecretDemo.java avec faux token ghp_…
git add .
git commit -m "test: inject fake secret for Gitleaks TP2"
git push origin main
# → Run Actions en échec (démo)
```

**Retrait du secret :**

```powershell
# Suppression SecretDemo.java
git add .
git commit -m "fix: remove fake secret after Gitleaks TP2 demo"
git push origin main
```

**Scan Gitleaks local (après config `.gitleaks.toml`) :**

```powershell
.\.tools\gitleaks.exe detect --source . --config .gitleaks.toml --exit-code 0 -v
# Résultat : no leaks found
```

**Trivy (dans CI) :** scan image `maboutique-backend:latest` (CRITICAL/HIGH).

### 2.4 TP3 — SonarCloud

**Config :**

```properties
# backend/sonar-project.properties
sonar.projectKey=maboutique-backend
sonar.organization=amenbhs
sonar.host.url=https://sonarcloud.io
```

**Secrets GitHub posés :**

| Secret | Valeur |
|--------|--------|
| `SONAR_TOKEN` | token généré SonarCloud |
| `SONAR_ORGANIZATION` | `amenbhs` |
| `SONAR_PROJECT_KEY` | `maboutique-backend` |

**Analyse Maven (CI) :**

```bash
mvn -B org.sonarsource.scanner.maven:sonar-maven-plugin:5.1.0.4751:sonar \
  -Dsonar.organization="$ORG" \
  -Dsonar.projectKey="$KEY" \
  -Dsonar.host.url=https://sonarcloud.io \
  -Dsonar.token="$SONAR_TOKEN"
```

> **Note :** le compte SonarCloud n’avait **pas encore d’organisation** → l’étape Sonar affiche un warning et ne bloque plus le pipeline. À finaliser : créer une org Free sur https://sonarcloud.io puis relancer Actions.

### 2.5 TP4 — Monitoring

**Démarrage Prometheus + Grafana :**

```powershell
cd C:\Users\yakin\Desktop\ecomerce\monitoring
docker rm -f prometheus grafana 2>$null
docker compose up -d
docker ps
```

**URLs :**

| Service | URL | Accès |
|---------|-----|-------|
| Prometheus | http://localhost:9090/targets | Targets UP |
| Grafana | http://localhost:3001 | admin / admin |
| Actuator | http://localhost:8083/actuator/prometheus | scrape host |

**Prometheus scrape :** `host.docker.internal:8083/actuator/prometheus` → job `maboutique-backend` **UP**.

**Réparation Docker / VMP (Windows) :**

```powershell
# Scripts créés
.\REPARER_ENV.ps1
.\REPARER_ENV_AUTO.ps1
# Résultat : VMP Enabled (redémarrage Windows requis à l’époque)
```

---

## Phase 3 — Pipeline CI : corrections jusqu’au succès

### 3.1 Historique des commits (ordre)

| Commit | Message | Rôle |
|--------|---------|------|
| `3b92816` | feat: initial MaBoutique… | Import / base projet + CI |
| `33ef35a` | chore: add Windows Docker repair script | Fix environnement Docker |
| `1d0064d` | test: inject fake secret for Gitleaks TP2 | Démo TP2 |
| `abaf833` | fix: remove fake secret… | Nettoyage secret |
| `27da87f` | fix: harden CI Gitleaks binary… | Gitleaks binaire officiel |
| `514e4bd` | fix: simplify CI workflow… | Stabilisation Actions |
| `72cb708` | fix: repair DevSecOps CI (Trivy v0.36…) | Trivy valide + allowlist + rapports |
| `d09028b` | fix: clear CI annotations… | Sonar Maven, skip Docker Hub vide |
| `96387e5` | fix: keep CI green when SonarCloud org missing | Sonar soft-fail si pas d’org |

### 3.2 Problèmes rencontrés et correctifs

| Problème | Correctif |
|----------|-----------|
| Port 8080 occupé | Backend local **8083** + profil `local` |
| VMP Docker désactivé | Scripts réparation + redémarrage Windows |
| `trivy-action@0.28.0` introuvable | → `@v0.36.0` |
| Secret pédagogique dans l’historique Git | `.gitleaks.toml` allowlist |
| Annotation « Username and password required » | Plus de `docker login` sans secrets |
| Sonar Action vulnérable / Node 20 | Maven sonar-plugin + `checkout@v6` / `setup-java@v6` |
| Org SonarCloud absente | Warning + continue (pipeline reste vert) |

### 3.3 Commandes push / suivi Actions

```powershell
cd C:\Users\yakin\Desktop\ecomerce
git add .
git commit -m "fix: …"
git push origin main

# Suivi run (API publique)
Invoke-RestMethod "https://api.github.com/repos/amenbhs/tp-devsecopsexam/actions/runs?per_page=1"
```

### 3.4 Résultat final pipeline

**Run SUCCESS :** https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45848734822

| Étape | Résultat |
|-------|----------|
| Checkout + JDK 21 | success |
| Gitleaks | success |
| Maven package | success |
| SonarCloud (Maven) | success* (warning si org absente) |
| Docker build + health | success |
| Trivy + SARIF | success |
| Push Docker Hub | success (ignoré sans secrets) |

\* L’analyse Sonar réelle nécessite la création d’une organisation Free sur SonarCloud.

### 3.5 Contenu actuel du workflow (`ci.yml`)

Ordre des étapes CI :

1. `actions/checkout@v6`
2. `actions/setup-java@v6` (Java 21 Temurin + cache Maven)
3. Gitleaks v8.21.2 (binaire)
4. Upload artifact Gitleaks
5. `mvn clean package -DskipTests`
6. SonarCloud via `sonar-maven-plugin`
7. `docker build`
8. Healthcheck container (boucle curl Actuator)
9. Trivy table + SARIF (`trivy-action@v0.36.0`)
10. Upload artifact Trivy
11. Push Docker Hub **uniquement si** secrets présents

---

## Phase 4 — Captures d’écran et rapports

### 4.1 Dossier captures

```powershell
mkdir rapport-captures
# Captures prises via navigateur (frontend, Prometheus, Grafana, GitHub Actions…)
# + pages HTML d’évidence (docker ps, git log, maven, actuator, gitleaks)
```

### 4.2 Génération PDF

```powershell
cd C:\Users\yakin\Desktop\ecomerce\rapport-captures
python generer_pdf.py
# Produit : C:\Users\yakin\Desktop\ecomerce\RAPPORT_DEVSECOPS_COMPLET.pdf
```

Chaque capture du PDF contient :
- **Description** (ce qui est visible)
- **Pourquoi on l’a faite** (objectif / preuve TP)

### 4.3 Documents produits

| Fichier | Contenu |
|---------|---------|
| `RAPPORT_DEVSECOPS.md` | Rapport pédagogique commandes TP1–4 |
| `RESULTATS_TP.md` | Résultats / statut final |
| `RAPPORT_COMPLET_CAPTURES.md` | Rapport + images Markdown |
| `RAPPORT_DEVSECOPS_COMPLET.pdf` | PDF avec captures commentées |
| `RAPPORT_CHRONOLOGIQUE_COMPLET.md` | **Ce rapport** (toutes étapes + commandes) |

---

## Phase 5 — État final vérifié (local)

```powershell
# Services
docker ps
# grafana Up :3001 | prometheus Up :9090

# Backend
curl http://localhost:8083/actuator/health   # {"status":"UP"}
curl http://localhost:8083/api/products      # 28 produits

# Frontend
# http://127.0.0.1:5173 → 200

# Prometheus
curl "http://localhost:9090/api/v1/query?query=up"
# maboutique-backend = 1 , prometheus = 1
```

---

## Récapitulatif « de 0 à la fin »

```
1. Scaffold MVP (backend Spring + frontend React)
2. Données démo + UI + JWT
3. Ajout DevSecOps : ci.yml, Dockerfile, sonar, monitoring
4. Push GitHub amenbhs/tp-devsecopsexam
5. Démo Gitleaks (inject → fail → remove)
6. Réparation Docker/VMP + démarrage Prometheus/Grafana
7. Corrections CI (Trivy, Gitleaks, Sonar Maven, actions à jour)
8. Secrets Sonar sur GitHub
9. Pipeline Actions SUCCESS
10. Captures + PDF + rapports
```

---

## Liens utiles

| Ressource | Lien |
|-----------|------|
| Repo | https://github.com/amenbhs/tp-devsecopsexam |
| Actions (run vert) | https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45848734822 |
| Secrets Actions | https://github.com/amenbhs/tp-devsecopsexam/settings/secrets/actions |
| Frontend local | http://127.0.0.1:5173 |
| Backend health | http://localhost:8083/actuator/health |
| Prometheus | http://localhost:9090/targets |
| Grafana | http://localhost:3001 |
| SonarCloud (créer org) | https://sonarcloud.io |

---

*Fin du rapport chronologique — toutes les étapes depuis l’importation / création du projet jusqu’à la livraison des preuves DevSecOps.*
