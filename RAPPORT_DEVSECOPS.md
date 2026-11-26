# Rapport DevSecOps — Projet MaBoutique (E-commerce)

**Étudiant :** Yakin  
**Projet :** Plateforme e-commerce (Spring Boot + React + PostgreSQL)  
**TPs couverts :** TP1, TP2, TP3, TP4 (Amara Balkis)  
**Date :** Novembre 2026

---

## 1. Introduction

Ce rapport présente l’intégration des pratiques **DevSecOps** dans le projet **MaBoutique**.  
L’objectif est d’ajouter la **sécurité** et la **supervision** dès le cycle de développement :

| TP | Thème | Outils |
|----|--------|--------|
| **TP1** | Git, Maven, Docker, CI/CD de base | Git, Maven, Docker, GitHub Actions |
| **TP2** | Pipeline sécurisé | Gitleaks, Trivy, Docker Hub |
| **TP3** | Qualité / sécurité du code | SonarCloud |
| **TP4** | Monitoring | Actuator, Prometheus, Grafana |

### Fichiers ajoutés dans le projet

```
ecomerce/
├── .github/workflows/ci.yml          # Pipeline CI/CD (TP1, TP2, TP3)
├── backend/
│   ├── Dockerfile
│   ├── sonar-project.properties      # Config SonarCloud (TP3)
│   └── src/.../application*.yml      # Actuator Prometheus (TP4)
├── monitoring/
│   ├── docker-compose.yml            # Prometheus + Grafana (TP4)
│   └── prometheus.yml                # Scraping des métriques
└── RAPPORT_DEVSECOPS.md              # Ce rapport
```

---

## 2. TP1 — Git, Maven, Docker et CI/CD de base

### 2.1 Objectifs

- Versionner le projet avec Git et le pousser sur GitHub  
- Construire l’application Java avec Maven  
- Créer / tester / publier une image Docker  
- Automatiser avec GitHub Actions  

### 2.2 Commandes Git (partie 1)

#### Initialiser le dépôt local

```powershell
cd C:\Users\yakin\Desktop\ecomerce
git init
```

**Explication :**  
`git init` crée un dossier caché `.git` qui transforme le répertoire en dépôt Git. Git peut alors suivre l’historique des fichiers.

#### Ajouter les fichiers au staging

```powershell
git add .
```

**Explication :**  
Le point `.` signifie « tous les fichiers ». Cette commande place les fichiers dans la zone de staging (préparation avant commit). Les fichiers listés dans `.gitignore` (ex. `node_modules`, `target`) sont ignorés.

#### Premier commit

```powershell
git commit -m "Initial commit"
```

**Explication :**  
Un **commit** est une photographie (snapshot) de l’état du projet. Le message décrit le contenu du commit.

#### Renommer la branche principale

```powershell
git branch
git branch -M main
```

**Explication :**  
- `git branch` : liste les branches  
- `git branch -M main` : renomme la branche courante en `main` (standard GitHub)

#### Lier le dépôt distant GitHub

```powershell
git remote add origin https://github.com/VOTRE_USERNAME/maboutique.git
```

**Explication :**  
`origin` est le nom conventionnel du dépôt distant. Cette commande ne pousse rien : elle enregistre seulement l’URL.

#### Pousser le code

```powershell
git push -u origin main
```

**Explication :**  
- `push` : envoie les commits locaux vers GitHub  
- `-u` : mémorise `origin/main` comme branche de suivi par défaut  

### 2.3 Vérifier les outils

```powershell
docker --version
java -version
mvn -version
# (Maven portable du projet)
C:\Users\yakin\Desktop\ecomerce\.tools\maven\bin\mvn.cmd -version
```

**Explication :**  
Ces commandes vérifient que Docker, Java et Maven sont installés avant de continuer.

### 2.4 Build et test Maven (partie 2)

```powershell
cd C:\Users\yakin\Desktop\ecomerce\backend
C:\Users\yakin\Desktop\ecomerce\.tools\maven\bin\mvn.cmd clean package -DskipTests
```

**Explication détaillée :**

| Élément | Signification |
|---------|----------------|
| `clean` | Supprime le dossier `target/` (anciens builds) |
| `package` | Compile le code + génère le fichier `.jar` |
| `-DskipTests` | Ignore les tests unitaires pour accélérer le build |

Résultat attendu : `BUILD SUCCESS`  
Fichier généré : `backend/target/ecommerce-backend-1.0.0.jar`

#### Lancer l’application en local (profil H2, sans Docker DB)

```powershell
java -jar target\ecommerce-backend-1.0.0.jar --spring.profiles.active=local --server.port=8083
```

**Explication :**  
- `java -jar` : exécute le JAR Spring Boot  
- `--spring.profiles.active=local` : active la config H2 (mémoire) pour travailler sans PostgreSQL/Docker  
- `--server.port=8083` : force le port 8083 (car 8080 est parfois déjà occupé)

Tester :  
- http://localhost:8083/api/products  
- http://localhost:8083/actuator/health  

### 2.5 Docker (partie 3)

> **Note :** Sur cette machine, Docker Desktop exige l’activation de *Virtual Machine Platform* (WSL). Tant que cette fonctionnalité Windows n’est pas activée, Docker ne démarre pas. Les commandes ci-dessous restent valides une fois Docker réparé.

#### Construire l’image

```powershell
cd C:\Users\yakin\Desktop\ecomerce\backend
docker build -t VOTRE_USERNAME/maboutique-backend:latest .
```

**Explication :**  
- `docker build` : lit le `Dockerfile` et construit une image  
- `-t` : tag (nom:version) de l’image  
- `.` : contexte de build = dossier courant  

Le `Dockerfile` du projet utilise un **multi-stage build** :
1. Stage Maven : compile le JAR  
2. Stage JRE : image légère avec seulement le runtime Java  

#### Tester l’image

```powershell
docker run -p 8080:8080 VOTRE_USERNAME/maboutique-backend:latest
```

**Explication :**  
`-p 8080:8080` mappe le port 8080 du conteneur vers le port 8080 de la machine hôte.

#### Publier sur Docker Hub

```powershell
docker login
docker push VOTRE_USERNAME/maboutique-backend:latest
docker run --pull always -p 8080:8080 VOTRE_USERNAME/maboutique-backend:latest
```

**Explication :**  
- `docker login` : authentification Docker Hub  
- `docker push` : publie l’image  
- `--pull always` : force le téléchargement de la dernière version depuis le Hub  

### 2.6 Secrets GitHub Actions (partie 4)

Dans GitHub : **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Contenu |
|--------|---------|
| `DOCKERHUB_USERNAME` | Votre username Docker Hub |
| `DOCKERHUB_TOKEN` | Personal Access Token Docker Hub |

**Pourquoi un token et pas le mot de passe ?**  
Le token limite les droits, peut être révoqué, et évite d’exposer le mot de passe réel dans le CI.

### 2.7 Pipeline CI de base

Fichier : `.github/workflows/ci.yml`

Déclencheurs :
```yaml
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
```

**Explication :** à chaque push/PR sur `main`, GitHub Actions lance automatiquement le job.

---

## 3. TP2 — Gitleaks + Trivy + Push Docker

### 3.1 Bonnes pratiques de commit

```powershell
git commit -m "feat: add gitleaks security scan"
git commit -m "fix: resolve login issue"
git commit -m "test: inject fake secret"
git commit -m "chore: update dependencies"
git commit -m "docs: update README"
```

| Préfixe | Usage |
|---------|--------|
| `feat:` | Nouvelle fonctionnalité |
| `fix:` | Correction de bug |
| `test:` | Tests |
| `chore:` | Maintenance / config |
| `docs:` | Documentation |

### 3.2 Gitleaks — détection de secrets

#### Étape dans le pipeline

```yaml
- name: Run Gitleaks scan
  uses: gitleaks/gitleaks-action@v2
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Que fait Gitleaks ?**  
Gitleaks scanne le code (et l’historique Git) à la recherche de **secrets** : tokens API, mots de passe, clés AWS, jetons GitHub (`ghp_...`), etc.  
S’il trouve un secret → le pipeline **échoue** → le code dangereux n’est pas déployé.

#### Upload du rapport

```yaml
- name: Upload Gitleaks report
  uses: actions/upload-artifact@v4
  with:
    name: gitleaks-report
    path: results.sarif
```

**Explication :**  
L’artifact permet de télécharger le rapport SARIF depuis l’onglet Actions, même après la fin du job.

#### Test pédagogique (injecter un faux secret)

Dans une classe Java (temporairement) :

```java
// NE PAS GARDER EN PRODUCTION
private static final String GITHUB_TOKEN = "ghp_1234567890abcdef1234567890abcdef1234";
```

```powershell
git add .
git commit -m "test: inject fake secret"
git push origin main
```

**Résultat attendu :** pipeline **FAILED** (Gitleaks détecte le token).

Puis commenter / supprimer la ligne et re-pousser → pipeline **OK**.

**Pourquoi le pipeline a échoué ?**  
Parce qu’un secret (même factice au format GitHub) a été trouvé dans le code.  
**Que prévient Gitleaks ?** L’exposition accidentelle de credentials dans GitHub (fuites, compromission de comptes).

### 3.3 Build / test Docker dans le CI

```yaml
- name: Login to Docker Hub
  uses: docker/login-action@v3
  with:
    username: ${{ secrets.DOCKERHUB_USERNAME }}
    password: ${{ secrets.DOCKERHUB_TOKEN }}

- name: Build Docker image
  run: docker build -t $DOCKER_IMAGE_NAME .

- name: Test Docker image health
  run: |
    docker run -d --name maboutique-test -p 8080:8080 maboutique-backend:latest
    sleep 25
    curl -sf http://localhost:8080/actuator/health
    docker stop maboutique-test
    docker rm maboutique-test
```

**Explication :**  
Avant de pousser l’image, on la démarre et on vérifie qu’elle répond (health check). Cela évite de publier une image cassée.

### 3.4 Trivy — scan de vulnérabilités de l’image

```yaml
- name: Scan Docker image with Trivy
  uses: aquasecurity/trivy-action@0.28.0
  with:
    image-ref: maboutique-backend:latest
    format: 'sarif'
    output: 'trivy-results.sarif'
    severity: 'CRITICAL,HIGH'
    exit-code: '1'
```

**Explication des paramètres :**

| Paramètre | Signification |
|-----------|----------------|
| `image-ref` | Image Docker à analyser |
| `format: sarif` | Format standard de rapport de sécurité |
| `severity: CRITICAL,HIGH` | Ne remonte que les vulnérabilités critiques/élevées |
| `exit-code: 1` | **Échoue le pipeline** si des vulnérabilités de ce niveau sont trouvées |

**Que vérifie Trivy ?**  
Les CVE (failles connues) dans les packages OS et les dépendances présentes dans l’image Docker.

### 3.5 Push Docker Hub

```yaml
- name: Push Docker image
  if: github.ref == 'refs/heads/main'
  run: docker push ${{ secrets.DOCKERHUB_USERNAME }}/maboutique-backend:latest
```

Vérification locale après push :

```powershell
docker pull VOTRE_USERNAME/maboutique-backend:latest
```

---

## 4. TP3 — SonarCloud (qualité et sécurité du code)

### 4.1 Rôle de SonarCloud / SonarQube

SonarCloud analyse le **code source** pour détecter :
- Bugs (Reliability)  
- Vulnérabilités / hotspots (Security)  
- Code smells (Maintainability)  
- Couverture de tests, duplications, etc.  

Dans une pipeline DevSecOps, il agit comme une **Quality Gate** : on peut bloquer le merge si le code n’atteint pas un niveau de qualité.

### 4.2 Configuration

1. Aller sur https://sonarcloud.io et se connecter avec GitHub  
2. Créer / analyser le projet  
3. Générer un token : **My Account → Security → Generate Token**  
4. Ajouter les secrets GitHub :

| Secret | Description |
|--------|-------------|
| `SONAR_TOKEN` | Jeton SonarCloud |
| `SONAR_ORGANIZATION` | Nom de l’organisation |
| `SONAR_PROJECT_KEY` | Clé du projet |

> ⚠️ **Ne jamais committer le token** dans le code ou le rapport versionné. Utiliser uniquement les Secrets GitHub.

### 4.3 Étape pipeline

```yaml
- name: SonarCloud Scan
  uses: SonarSource/sonarcloud-github-action@master
  env:
    SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
  with:
    projectBaseDir: backend
    args: >
      -Dsonar.organization=${{ secrets.SONAR_ORGANIZATION }}
      -Dsonar.projectKey=${{ secrets.SONAR_PROJECT_KEY }}
      -Dsonar.sources=src/main/java
      -Dsonar.java.binaries=target/classes
```

Fichier local : `backend/sonar-project.properties`

### 4.4 Différence entre les outils

| Outil | Cible | Détecte |
|-------|--------|---------|
| **Gitleaks** | Code + historique Git | Secrets / credentials hardcodés |
| **Trivy** | Image Docker / FS / deps | CVE / vulnérabilités packages |
| **SonarCloud** | Code source | Bugs, smells, règles sécurité applicative |

### 4.5 Quality Gate recommandée (si responsable sécurité)

- 0 vulnérabilités **Blocker/Critical**  
- Coverage ≥ 70 %  
- Duplications ≤ 3 %  
- Pas de secrets détectés (Gitleaks)  
- Pas de CVE CRITICAL/HIGH (Trivy)  

---

## 5. TP4 — Monitoring Prometheus & Grafana

### 5.1 Objectifs

- Exposer les métriques Spring Boot via Actuator  
- Faire scraper ces métriques par Prometheus  
- Visualiser JVM / CPU / HTTP dans Grafana  

### 5.2 Dépendances ajoutées dans `pom.xml`

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
  <groupId>io.micrometer</groupId>
  <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

**Explication :**  
- **Actuator** : endpoints d’observabilité (`/actuator/health`, `/actuator/metrics`, …)  
- **Micrometer Prometheus** : formate les métriques au format Prometheus  

### 5.3 Configuration (`application.yml` / `application-local.yml`)

```yaml
management:
  endpoints:
    web:
      exposure:
        include: "*"   # local : tous les endpoints
  endpoint:
    prometheus:
      enabled: true
```

Sécurité : `/actuator/**` est autorisé en lecture dans `SecurityConfig` pour le scraping local.

### 5.4 Vérifier Actuator

Avec le backend démarré :

```powershell
# Santé
curl http://localhost:8083/actuator/health

# Liste des endpoints
curl http://localhost:8083/actuator

# Métriques Prometheus
curl http://localhost:8083/actuator/prometheus
```

**Explication :**  
`/actuator/prometheus` renvoie des lignes du type `http_server_requests_seconds_count`, `jvm_memory_used_bytes`, etc. C’est ce que Prometheus collecte.

### 5.5 Dossier `monitoring/`

#### `monitoring/prometheus.yml`

```yaml
scrape_configs:
  - job_name: "maboutique-backend"
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ["host.docker.internal:8083"]
```

**Explication :**  
- `scrape_interval` : fréquence de collecte  
- `metrics_path` : endpoint Actuator  
- `host.docker.internal` : adresse de la machine Windows depuis le conteneur Docker  

#### `monitoring/docker-compose.yml`

Services :
- **Prometheus** → port **9090**  
- **Grafana** → port **3001** (hôte) → 3000 (conteneur)  

### 5.6 Déployer Prometheus & Grafana

```powershell
# Prérequis : Docker Desktop fonctionnel
cd C:\Users\yakin\Desktop\ecomerce\monitoring
docker compose up -d
```

**Explication :**  
- `docker compose up` : crée et démarre les services définis  
- `-d` : mode détaché (en arrière-plan)  

Arrêter :

```powershell
docker compose down
```

### 5.7 Tester

| Service | URL | Identifiants |
|---------|-----|--------------|
| Prometheus | http://localhost:9090/query | — |
| Grafana | http://localhost:3001 | `admin` / `admin` |

#### Ajouter la source de données dans Grafana

1. **Connections → Data Sources → Prometheus**  
2. URL : `http://prometheus:9090`  
3. **Save & Test**

**Explication :** depuis le réseau Docker, Grafana joint Prometheus via le nom de service `prometheus`, pas via `localhost`.

#### Importer le dashboard Spring Boot

1. **Dashboards → Import**  
2. ID : **11378**  
3. Choisir la datasource Prometheus  

Métriques visibles : mémoire JVM, CPU, requêtes HTTP.

---

## 6. Commandes complètes — récapitulatif opérationnel

### 6.1 Lancer le site **sans Docker** (état actuel de la machine)

```powershell
# Terminal 1 — Backend
cd C:\Users\yakin\Desktop\ecomerce\backend
C:\Users\yakin\Desktop\ecomerce\.tools\maven\bin\mvn.cmd -DskipTests package
java -jar target\ecommerce-backend-1.0.0.jar --spring.profiles.active=local --server.port=8083

# Terminal 2 — Frontend
cd C:\Users\yakin\Desktop\ecomerce\frontend
npm run dev
```

Ouvrir : **http://localhost:5173**

### 6.2 Réparer Docker (Windows)

PowerShell **Administrateur** :

```powershell
Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform
```

Puis **redémarrer Windows**, relancer Docker Desktop, ensuite :

```powershell
cd C:\Users\yakin\Desktop\ecomerce
docker compose up -d postgres
cd monitoring
docker compose up -d
```

### 6.3 Pipeline GitHub

```powershell
cd C:\Users\yakin\Desktop\ecomerce
git add .
git commit -m "feat: integrate DevSecOps pipeline Gitleaks Trivy Sonar monitoring"
git push origin main
```

Puis : GitHub → **Actions** → suivre l’exécution du workflow `CI/CD - MaBoutique DevSecOps`.

---

## 7. Comptes démo application

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@boutique.tn | admin123 |
| Client | client@boutique.tn | client123 |
| Client | sara@boutique.tn | client123 |
| Client | mohamed@boutique.tn | client123 |
| Client | amira@boutique.tn | client123 |

---

## 8. Synthèse DevSecOps du projet

```
Développeur
    │  git push
    ▼
GitHub Actions (ci.yml)
    ├── 1. Gitleaks ........ secrets dans le code
    ├── 2. Maven build ..... compilation Java
    ├── 3. SonarCloud ...... qualité / sécurité code
    ├── 4. Docker build .... image applicative
    ├── 5. Test container .. health check
    ├── 6. Trivy ........... CVE image
    └── 7. Docker push ..... publication Hub
              │
              ▼
         Déploiement
              │
              ▼
   Actuator → Prometheus → Grafana
        (métriques live JVM / HTTP)
```

### Ce qui a été réellement intégré dans le code

| Fonctionnalité TP | Statut dans le projet |
|-------------------|------------------------|
| Structure Maven + Dockerfile | ✅ |
| Workflow GitHub Actions | ✅ `.github/workflows/ci.yml` |
| Gitleaks | ✅ étape pipeline |
| Trivy + artifact | ✅ étape pipeline |
| SonarCloud | ✅ étape + `sonar-project.properties` |
| Actuator + Micrometer | ✅ dépendances + config |
| Prometheus + Grafana | ✅ `monitoring/` |
| Rapport commandes | ✅ ce document |

---

## 9. Captures à ajouter manuellement dans le rapport remis

Selon les consignes des TPs, joindre :

1. YAML du pipeline dans GitHub  
2. Exécution réussie / échouée (Gitleaks avec faux secret)  
3. Artifact Gitleaks  
4. Résultat Trivy + artifact  
5. Image visible sur Docker Hub + `docker pull`  
6. Dashboard SonarCloud (Security / Reliability / Maintainability)  
7. Pages Actuator `/actuator` et `/actuator/prometheus`  
8. Prometheus Targets UP  
9. Grafana dashboard ID 11378  

---

## 10. Conclusion

Le projet MaBoutique intègre désormais une chaîne DevSecOps complète :

- **Shift-left security** : Gitleaks + SonarCloud + Trivy avant déploiement  
- **Automatisation** : CI/CD GitHub Actions  
- **Observabilité** : Actuator → Prometheus → Grafana  

La limitation actuelle de l’environnement local est Docker Desktop (Virtual Machine Platform non activé). L’application fonctionne en mode local (H2 + Vite). Après activation de la fonctionnalité Windows et redémarrage, le monitoring Docker Compose et le build d’images pourront être exécutés intégralement.
