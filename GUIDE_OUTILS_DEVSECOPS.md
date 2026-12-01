# Guide détaillé des outils DevSecOps — MaBoutique

**Projet :** Spring Boot + React  
**Pipeline :** `.github/workflows/ci.yml`  
**Repo :** https://github.com/amenbhs/tp-devsecopsexam

---

## Schéma de la pipeline (ordre)

```
git push origin main
        │
        ▼
┌─────────────────────────────────────────────────────────┐
│  GitHub Actions — job security-and-build                │
│                                                         │
│  1. Checkout + JDK 21                                   │
│  2. Gitleaks .............. secrets dans le code        │
│  3. Maven ................. build JAR Java              │
│  4. SpotBugs .............. SAST Java / bugs sécurité   │
│  5. SonarCloud ............ qualité + sécurité code     │
│  6. Docker build .......... image applicative           │
│  7. Health check .......... conteneur démarre ?         │
│  8. Trivy ................. CVE de l'image              │
│  9. Push Docker Hub ....... optionnel                   │
│ 10. Prometheus + Grafana .. monitoring (après push)     │
│ 11. Build frontend ........ npm build React             │
└─────────────────────────────────────────────────────────┘
        │
        ▼ (local — Docker Desktop doit être démarré)
   Actuator → Prometheus (:9090) → Grafana (:3001)
```

Fichier pipeline : **`.github/workflows/ci.yml`**

---

## 1. Git + GitHub

### Qu’est-ce que c’est ?
Système de versioning (Git) + hébergement distant (GitHub).

### Pourquoi l’utiliser ?
- Historique du code  
- Collaboration  
- Déclenche automatiquement la CI à chaque `push`

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce
git add .
git commit -m "mon message"
git push origin main
```

### Emplacement dans la pipeline
**Tout au début** : le `push` **déclenche** le workflow.  
Étape CI : `actions/checkout` récupère le code sur la VM Ubuntu.

---

## 2. Maven

### Qu’est-ce que c’est ?
Outil de build pour les projets **Java** (dépendances, compilation, packaging).

### Pourquoi l’utiliser ?
- Compile le backend Spring Boot  
- Produit le fichier `.jar`  
- Nécessaire avant Docker / SpotBugs / Sonar

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\backend
mvn -B clean package -DskipTests
```

### Emplacement dans la pipeline
**Étape 3** — après Gitleaks, avant SpotBugs / Sonar / Docker.

```yaml
- name: Build Java project with Maven
  working-directory: backend
  run: mvn -B clean package -DskipTests
```

---

## 3. Gitleaks (TP2)

### Qu’est-ce que c’est ?
Outil qui scanne le dépôt à la recherche de **secrets** (tokens, mots de passe, clés API).

### Pourquoi l’utiliser ?
- Empêche de publier un token GitHub / mot de passe par erreur  
- Sécurité « shift-left » (dès le commit)

### Comment l’utiliser ?
**En CI :** automatique dans le pipeline.  
**En local :**
```cmd
gitleaks detect --source . --config .gitleaks.toml -v
```

### Emplacement dans la pipeline
**Étape 2** — juste après le checkout, **avant** le build.

Config : `.gitleaks.toml`  
Rapport : artifact `gitleaks-report`

---

## 4. SpotBugs + FindSecBugs (SAST Java)

### Qu’est-ce que c’est ?
Analyseur statique du **bytecode Java** (bugs + règles sécurité FindSecBugs).

### Pourquoi l’utiliser ?
- Projet = **Spring Boot Java** (pas Python → Bandit ne convient pas)  
- Détecte bugs, null, mauvaises pratiques, risques sécu

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\backend
mvn -B com.github.spotbugs:spotbugs-maven-plugin:4.8.6.2:spotbugs
```
Rapports : `reports/spotbugs/spotbugs-report.html`

### Emplacement dans la pipeline
**Étape 4** — après Maven (il faut le code compilé).

Plugin dans : `backend/pom.xml`

---

## 5. SonarCloud (TP3)

### Qu’est-ce que c’est ?
Plateforme cloud d’analyse de **qualité et sécurité du code** (bugs, vulnerabilities, code smells, couverture…).

### Pourquoi l’utiliser ?
- Vue globale Quality Gate  
- Suivi dans le temps  
- Exigence classique des TPs DevSecOps

### Comment l’utiliser ?
1. Compte + org sur https://sonarcloud.io  
2. Secret GitHub `SONAR_TOKEN`  
3. Analyse via Maven dans la CI  
4. Interface : https://sonarcloud.io/organizations/amenbhs/projects

### Emplacement dans la pipeline
**Étape 5** — après Maven (+ idéalement après compile).

Config : `backend/sonar-project.properties`

---

## 6. Docker (TP1 / TP2)

### Qu’est-ce que c’est ?
Conteneurisation : image isolée qui contient l’application.

### Pourquoi l’utiliser ?
- Même comportement partout (CI, serveur, local)  
- Base pour Trivy et déploiement

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\backend
docker build -t maboutique-backend:latest .
docker run -d -p 8088:8080 -e SPRING_PROFILES_ACTIVE=local maboutique-backend:latest
```

### Emplacement dans la pipeline
**Étapes 6–7** — build image + test health (`/actuator/health`).

Fichier : `backend/Dockerfile`

---

## 7. Trivy (TP2)

### Qu’est-ce que c’est ?
Scanner de **vulnérabilités (CVE)** sur les images Docker (OS + libs).

### Pourquoi l’utiliser ?
- SCA côté image  
- Trouve les paquets vulnérables avant déploiement

### Comment l’utiliser ?
En CI automatique. Équivalent :
```cmd
trivy image --severity CRITICAL,HIGH maboutique-backend:latest
```

### Emplacement dans la pipeline
**Étape 8** — **après** `docker build` (il faut l’image).

Rapport : artifact `trivy-report` (SARIF)

---

## 8. Docker Hub (optionnel)

### Qu’est-ce que c’est ?
Registre public/privé pour stocker les images Docker.

### Pourquoi l’utiliser ?
- Publier l’image pour la partager / déployer

### Comment l’utiliser ?
Secrets GitHub : `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`  
Sans secrets → l’étape est **ignorée** (pas d’erreur).

### Emplacement dans la pipeline
**Étape 9** — après Trivy.

---

## 9. Node / npm (frontend)

### Qu’est-ce que c’est ?
Runtime + gestionnaire de paquets pour **React / Vite**.

### Pourquoi l’utiliser ?
- Vérifier que le frontend **compile** dans la CI

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\frontend
npm ci
npm run build
```

### Emplacement dans la pipeline
**Étape 10** — à la fin (n’altère pas les étapes SCA backend).

---

## 10. Spring Boot Actuator (TP4)

### Qu’est-ce que c’est ?
Endpoints de monitoring intégrés à Spring Boot (`/actuator/health`, `/actuator/prometheus`).

### Pourquoi l’utiliser ?
- Santé de l’API  
- Export des métriques pour Prometheus

### Comment l’utiliser ?
```
http://localhost:8083/actuator/health
http://localhost:8083/actuator/prometheus
```

### Emplacement
**Hors pipeline CI** (runtime local / prod).  
Aussi utilisé dans le **health check Docker** de la CI.

---

## 11. Prometheus (TP4)

### Qu’est-ce que c’est ?
Serveur qui **collecte (scrape)** les métriques à intervalle régulier.

### Pourquoi l’utiliser ?
- Surveiller si le backend est UP  
- Stocker CPU, mémoire JVM, requêtes HTTP…

### Comment l’utiliser ?
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\monitoring
docker compose up -d
```
Interface : http://localhost:9090/targets

### Emplacement
**Dernières étapes CI (11)** — après le build frontend.  
Aussi en local via `monitoring/` (Docker Desktop démarré).

---

## 12. Grafana (TP4)

### Qu’est-ce que c’est ?
Outil de **visualisation** (dashboards) branché sur Prometheus.

### Pourquoi l’utiliser ?
- Graphiques lisibles (JVM, HTTP, UP…)  
- Preuve TP4

### Comment l’utiliser ?
```
http://localhost:3001
Login : admin / admin
Dashboard : MaBoutique - JVM / Spring Boot
```
Datasource Prometheus + dashboard sont **provisionnés** automatiquement  
(`monitoring/grafana/provisioning/` + `monitoring/grafana/dashboards/`).

Pour remplir les courbes au lancement :
```cmd
cd /d C:\Users\yakin\Desktop\ecomerce\monitoring
powershell -File charger-metriques.ps1
```

### Emplacement
**Dernières étapes CI (11)** — health Grafana, datasource, dashboard `maboutique-jvm` ;  
artifact `monitoring-grafana-prometheus`.

**Liens locaux (après `docker compose up -d` dans `monitoring/`) :**
- Grafana : http://127.0.0.1:3001 (admin / admin) — **pas** le port 3000
- Prometheus : http://127.0.0.1:9090/targets
- Script : `monitoring\start-monitoring.ps1`

---

## Tableau récapitulatif

| Outil | Type | Pourquoi | Où dans la pipeline |
|-------|------|----------|---------------------|
| GitHub Actions | CI/CD | Automatiser tout | Conteneur global |
| Gitleaks | Secrets SCA | Pas de fuites de tokens | Début (2) |
| Maven | Build | Compiler Spring Boot | 3 |
| SpotBugs | SAST Java | Bugs / sécu code Java | 4 |
| SonarCloud | Qualité / sécu | Dashboard + Quality Gate | 5 |
| Docker | Conteneurs | Image app | 6–7 |
| Trivy | SCA image | CVE | 8 (après image) |
| Docker Hub | Registry | Publier image | 9 (optionnel) |
| Prometheus | Monitoring | Collecte métriques | **10 (après push)** + local |
| Grafana | Dashboards | Visualisation JVM/HTTP | **10 (après push)** + local |
| npm / Vite | Build front | Front compile | 11 |
| Actuator | Métriques | Health + Prometheus | Runtime / health CI |

---

## Comment lancer toute la chaîne

```cmd
:: 1) App + monitoring local
cd /d C:\Users\yakin\Desktop\ecomerce\backend
java -jar target\ecommerce-backend-1.0.0.jar --spring.profiles.active=local --server.port=8083

cd /d C:\Users\yakin\Desktop\ecomerce\frontend
npm run dev

cd /d C:\Users\yakin\Desktop\ecomerce\monitoring
docker compose up -d
powershell -File charger-metriques.ps1

:: 2) Pipeline CI
cd /d C:\Users\yakin\Desktop\ecomerce
git add .
git commit -m "ci: run pipeline"
git push origin main
```

Puis ouvrir :
- Actions : https://github.com/amenbhs/tp-devsecopsexam/actions  
- Grafana : http://127.0.0.1:3001  
- Sonar : https://sonarcloud.io/organizations/amenbhs/projects  
- Prometheus : http://127.0.0.1:9090/targets  
