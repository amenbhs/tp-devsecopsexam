# Résultats — Pipeline DevSecOps MaBoutique

**Date :** 26 novembre 2026  
**Repo :** https://github.com/amenbhs/tp-devsecopsexam  
**Rapport avec captures :** `RAPPORT_COMPLET_CAPTURES.md`

---

## État fonctionnel local (vérifié)

| Composant | URL | Statut |
|-----------|-----|--------|
| Frontend | http://127.0.0.1:5173 | OK |
| Backend API | http://localhost:8083/api/products | OK (28 produits) |
| Actuator health | http://localhost:8083/actuator/health | UP |
| Prometheus | http://localhost:9090/targets | UP (backend + self) |
| Grafana | http://localhost:3001 | OK (admin/admin) |

**Maven :** `mvn -DskipTests package` → BUILD SUCCESS  
**Gitleaks local :** `no leaks found` (avec `.gitleaks.toml`)

---

## Corrections pipeline (CI)

| Problème | Correction |
|----------|------------|
| `trivy-action@0.28.0` introuvable | → `aquasecurity/trivy-action@v0.36.0` |
| Secret pédagogique dans l’historique Git | → `.gitleaks.toml` allowlist du faux `ghp_…` TP2 |
| Sonar sans org | → `sonar.organization=amenbhs` + `projectKey=maboutique-backend` |
| Health check Docker trop fragile | → retry boucle 40×3s sur `/actuator/health` |

Workflow : `.github/workflows/ci.yml`  
Étapes SCA : **Gitleaks** → **Maven** → **Docker** → **Trivy** → (Docker Hub) → **SonarCloud**

---

## TP2 Gitleaks — démo

1. Inject faux secret → commit `1d0064d` → run Actions failed  
2. Retrait → commit `abaf833`  
3. Config allowlist pédagogique pour ne pas bloquer le pipeline sur l’historique de démo  

Run historique : https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45840457575

---

## Secrets GitHub à avoir

| Secret | Valeur attendue |
|--------|-----------------|
| `SONAR_TOKEN` | Token SonarCloud (déjà généré) |
| `SONAR_ORGANIZATION` | `amenbhs` |
| `SONAR_PROJECT_KEY` | `maboutique-backend` |
| `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` | Optionnel (push ignore si absent) |

Créer aussi le projet sur https://sonarcloud.io/projects/create (org `amenbhs`, key `maboutique-backend`).

Connexion CLI : code device affiché par `gh auth login` → https://github.com/login/device  
Puis : `.\APPLY_SONAR_SECRET.ps1 -Token "VOTRE_TOKEN"`

---

## Captures

Dossier `rapport-captures/` + document `RAPPORT_COMPLET_CAPTURES.md`.
