# Résultats — Pipeline DevSecOps MaBoutique

**Date :** 26 novembre 2026  
**Repo :** https://github.com/amenbhs/tp-devsecopsexam  
**Rapport avec captures :** `RAPPORT_COMPLET_CAPTURES.md`

---

## Pipeline CI — SUCCÈS

**Run #6 :** https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45845910450  
**Commit :** `72cb708` — `fix: repair DevSecOps CI (Trivy v0.36, Gitleaks allowlist, Sonar)`  
**Conclusion :** **success**

| Étape SCA / CI | Résultat |
|----------------|----------|
| Checkout + JDK 21 | success |
| Gitleaks (secrets) | success |
| Maven package | success |
| Docker build | success |
| Docker health | success |
| Trivy (vulns image) | success |
| Upload rapports | success |
| Docker Hub login/push | success (ignoré si pas de secrets) |
| SonarCloud | success |

---

## Fonctionnel local (vérifié)

| Composant | URL | Statut |
|-----------|-----|--------|
| Frontend | http://127.0.0.1:5173 | OK |
| Backend API | http://localhost:8083/api/products | OK (28 produits) |
| Actuator | http://localhost:8083/actuator/health | UP |
| Prometheus | http://localhost:9090/targets | UP |
| Grafana | http://localhost:3001 | OK (admin/admin) |

---

## Corrections appliquées

| Problème | Fix |
|----------|-----|
| Trivy `0.28.0` introuvable | `aquasecurity/trivy-action@v0.36.0` |
| Faux secret TP2 dans l’historique | `.gitleaks.toml` allowlist |
| Sonar org manquante | `amenbhs` / `maboutique-backend` |
| Health Docker fragile | retries Actuator |

---

## TP2 Gitleaks — démo pédagogique

1. Inject → `1d0064d` → run failed (attendu)  
2. Retrait → `abaf833`  
3. Pipeline vert après correction CI → run #6 **success**

---

## Secrets (optionnel pour aller plus loin)

| Secret | Usage |
|--------|-------|
| `SONAR_TOKEN` | Analyse SonarCloud complète |
| `SONAR_ORGANIZATION` | `amenbhs` |
| `SONAR_PROJECT_KEY` | `maboutique-backend` |
| `DOCKERHUB_*` | Push image (optionnel) |

Page : https://github.com/amenbhs/tp-devsecopsexam/settings/secrets/actions
