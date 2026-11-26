# Résultats — Finalisation des 4 TPs DevSecOps

**Date :** 26 novembre 2026  
**Repo :** https://github.com/amenbhs/tp-devsecopsexam

---

## 1. Test Gitleaks (TP2) — FAIT

### Injection du faux secret
- Fichier créé : `SecretDemo.java` avec `ghp_1234567890abcdef...`
- Commit : `test: inject fake secret for Gitleaks TP2`
- Push : OK
- Run Actions : https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45840457575
- **Résultat :** pipeline **FAILED** (attendu pour la démo)

### Retrait du secret
- Fichier `SecretDemo.java` **supprimé**
- Commit : `fix: remove fake secret after Gitleaks TP2 demo`
- Push : OK

### Correction pipeline
Le workflow a aussi été corrigé (Gitleaks via binaire officiel) car les runs échouaient trop tôt au “Set up job” avec l’ancienne action.

---

## 2. Docker / Virtual Machine Platform — FAIT (redémarrage requis)

Fichier `REPAIR_RESULT.txt` :
```
VMP_STATE=Enabled
OK: Features enabled. Please RESTART Windows manually, then open Docker Desktop.
```

**À faire maintenant :**
1. **Redémarrer Windows**
2. Ouvrir **Docker Desktop**
3. Puis :
```powershell
cd C:\Users\yakin\Desktop\ecomerce\monitoring
docker compose up -d
```
- Prometheus : http://localhost:9090  
- Grafana : http://localhost:3001 (admin/admin)  
- Import dashboard ID : **11378**

---

## 3. Secrets GitHub — À COMPLÉTER PAR TOI (obligatoire)

Je **ne peux pas** créer tes tokens Docker Hub / SonarCloud (comptes personnels).

Page ouverte : https://github.com/amenbhs/tp-devsecopsexam/settings/secrets/actions

| Secret | Où l’obtenir |
|--------|----------------|
| `DOCKERHUB_USERNAME` | Ton username Docker Hub |
| `DOCKERHUB_TOKEN` | https://hub.docker.com/settings/security → New Access Token |
| `SONAR_TOKEN` | https://sonarcloud.io → My Account → Security → Generate Token |
| `SONAR_ORGANIZATION` | Nom org SonarCloud |
| `SONAR_PROJECT_KEY` | Clé projet SonarCloud |

Sans ces secrets : Gitleaks + Maven + Docker build + Trivy tournent ; Sonar push Docker restent optionnels.

---

## 4. Captures rapport — liens utiles

| Élément | Lien |
|---------|------|
| Actions | https://github.com/amenbhs/tp-devsecopsexam/actions |
| Run échec secret | https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45840457575 |
| Code | https://github.com/amenbhs/tp-devsecopsexam |
| Rapport commandes | `RAPPORT_DEVSECOPS.md` |

Pour Grafana/Sonar : captures après redémarrage Docker + ajout secrets.

---

## Synthèse

| Tâche | Statut |
|-------|--------|
| Gitleaks inject → fail | ✅ Fait |
| Gitleaks remove secret | ✅ Fait |
| VMP Enabled | ✅ Fait (redémarrer Windows) |
| Secrets GitHub | ⏳ À saisir manuellement |
| Prometheus/Grafana up | ⏳ Après reboot + Docker |
| Captures Sonar/Grafana | ⏳ Après secrets + Docker |
