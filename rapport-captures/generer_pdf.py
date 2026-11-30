# -*- coding: utf-8 -*-
"""Génère RAPPORT_DEVSECOPS_COMPLET.pdf avec captures + descriptions."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parent
PDF_OUT = PROJECT / "RAPPORT_DEVSECOPS_COMPLET.pdf"
HTML_OUT = ROOT / "rapport_pdf.html"

# (fichier, titre, description, pourquoi, tp)
CAPTURES = [
    (
        "00-synthese.png",
        "Synthèse globale des résultats",
        "Tableau de bord récapitulatif : frontend, backend, Prometheus et Grafana avec le statut de chaque TP (TP1 à TP4).",
        "Donner une vue d’ensemble immédiate de l’état du projet DevSecOps avant d’entrer dans le détail des preuves.",
        "Global",
    ),
    (
        "01-frontend-accueil.png",
        "Page d’accueil MaBoutique",
        "Interface React : marque MaBoutique, hero « Shopping moderne », CTA Explorer / Top ventes, collection 2026 (~28 produits).",
        "Prouver que l’application e-commerce MVP est fonctionnelle côté client (UI moderne, navigation, branding).",
        "MVP / Fonctionnel",
    ),
    (
        "02-frontend-produits.png",
        "Catalogue produits",
        "Liste de 28 produits avec filtres (catégorie, prix, tri), badges de réduction et prix en dinars tunisiens (DT).",
        "Valider le catalogue, les filtres et l’intégration API frontend ↔ backend (données réelles).",
        "MVP / Fonctionnel",
    ),
    (
        "03-frontend-login.png",
        "Connexion et comptes de démonstration",
        "Formulaire de login JWT et comptes démo cliquables (admin@boutique.tn, clients).",
        "Montrer l’authentification et faciliter la démonstration orale / TP avec des comptes prêts à l’emploi.",
        "MVP / Sécurité JWT",
    ),
    (
        "09-git-log.png",
        "Historique Git et remote GitHub",
        "Branche main, remote origin vers amenbhs/tp-devsecopsexam, commits DevSecOps (inject/remove secret, fix CI).",
        "Preuve TP1 : le projet est versionné et poussé sur GitHub, avec un historique clair des étapes.",
        "TP1 — Git",
    ),
    (
        "10-maven-build.png",
        "Build Maven réussi",
        "Compilation Java 21 : BUILD SUCCESS, artifact ecommerce-backend-1.0.0.jar généré.",
        "Preuve TP1 : l’application backend se construit correctement avec Maven (étape obligatoire du pipeline).",
        "TP1 — Maven",
    ),
    (
        "08-docker-ps.png",
        "Conteneurs Docker actifs",
        "Conteneurs prometheus et grafana en statut Up, ports 9090 et 3001 exposés.",
        "Preuve TP1/TP4 : Docker fonctionne (après activation VMP) et héberge la stack de monitoring.",
        "TP1 — Docker",
    ),
    (
        "14-github-repo.png",
        "Dépôt GitHub tp-devsecopsexam",
        "Repo public avec backend/, frontend/, monitoring/, .github/workflows/, rapports DevSecOps.",
        "Montrer que tout le code et la CI sont publiés et accessibles pour l’évaluation.",
        "TP1 — GitHub",
    ),
    (
        "15-ci-yml.png",
        "Workflow GitHub Actions (ci.yml)",
        "Définition du pipeline : Gitleaks, Maven, Docker, Trivy, Docker Hub, SonarCloud.",
        "Documenter la chaîne CI/CD automatisée qui intègre la sécurité (SCA) à chaque push sur main.",
        "TP1 / TP2 / TP3 — CI",
    ),
    (
        "16-github-actions.png",
        "Historique des runs Actions",
        "Liste des exécutions du workflow CI/CD - MaBoutique DevSecOps (échecs antérieurs + correction).",
        "Tracer l’évolution du pipeline : échecs pédagogiques puis réparation jusqu’au run vert.",
        "TP2 — CI",
    ),
    (
        "12-gitleaks.png",
        "Récapitulatif démo Gitleaks",
        "Schéma de la démo : injection d’un faux secret ghp_…, échec attendu, puis retrait du fichier.",
        "Illustrer TP2 : détection de secrets dans le code pour empêcher les fuites de credentials.",
        "TP2 — Gitleaks",
    ),
    (
        "17-gitleaks-run-failed.png",
        "Run Actions — inject fake secret (échec)",
        "Run #2 en échec après commit test: inject fake secret for Gitleaks TP2 (durée ~7s).",
        "Preuve pédagogique que le pipeline réagit à un secret (et/ou à une erreur de config) : le déploiement n’est pas « silencieux ».",
        "TP2 — Gitleaks",
    ),
    (
        "20-ci-run-success.png",
        "Pipeline CI — SUCCÈS (run #6)",
        "Run success en 2m20s : Gitleaks, Maven, Docker, health, Trivy, SonarCloud — job security-and-build vert.",
        "Preuve finale que le pipeline DevSecOps + SCA fonctionne correctement de bout en bout après corrections.",
        "TP1–TP3 — Résultat",
    ),
    (
        "11b-actuator-health.png",
        "Actuator — health UP",
        "Réponse JSON {\"status\":\"UP\"} sur /actuator/health (port 8083).",
        "Vérifier que le backend expose un endpoint de santé pour le monitoring et les healthchecks Docker.",
        "TP4 — Actuator",
    ),
    (
        "11-actuator.png",
        "Actuator — métriques Prometheus",
        "Extrait de /actuator/prometheus : métriques JVM et Spring (ecommerce-api).",
        "Fournir les métriques au format Prometheus nécessaires au scraping (observabilité).",
        "TP4 — Actuator",
    ),
    (
        "18-prometheus-home.png",
        "Accueil Prometheus",
        "Interface web Prometheus accessible sur le port 9090.",
        "Confirmer le démarrage du serveur de métriques dans Docker Compose monitoring.",
        "TP4 — Prometheus",
    ),
    (
        "04-prometheus-targets.png",
        "Prometheus — Targets UP",
        "Jobs maboutique-backend (host.docker.internal:8083) et prometheus tous deux UP (vert).",
        "Preuve clé TP4 : Prometheus scrape bien le backend Spring Boot via Actuator.",
        "TP4 — Prometheus",
    ),
    (
        "05-prometheus-graph-up.png",
        "Prometheus — graphique requête up",
        "Graphique de la métrique up=1 pour le backend ecommerce-api et pour Prometheus lui-même.",
        "Visualiser la disponibilité des cibles dans le temps (supervision continue).",
        "TP4 — Prometheus",
    ),
    (
        "06-grafana-login.png",
        "Grafana — page de connexion",
        "Écran de login Grafana (v11.2.0) sur le port 3001.",
        "Montrer l’outil de visualisation des dashboards (couche présentation du monitoring).",
        "TP4 — Grafana",
    ),
    (
        "19-grafana-home.png",
        "Grafana — accès service",
        "Page Grafana joignable localement après docker compose up.",
        "Compléter la preuve que la stack monitoring est démarrée et utilisable (admin/admin).",
        "TP4 — Grafana",
    ),
    (
        "13-grafana-api.png",
        "Grafana — datasource Prometheus (API)",
        "Preuve API : datasource Prometheus créée, requête up retournant backend + prometheus à 1.",
        "Valider le lien Grafana ↔ Prometheus même sans screenshot du dashboard complet après login.",
        "TP4 — Grafana",
    ),
]


def html_escape(s: str) -> str:
    return (
        s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def build_html() -> str:
    blocks = []
    for i, (fname, titre, desc, pourquoi, tp) in enumerate(CAPTURES, 1):
        img = ROOT / fname
        if not img.exists():
            continue
        # relative path for file:// HTML next to images
        blocks.append(
            f"""
<section class="capture">
  <div class="badge">{html_escape(tp)}</div>
  <h2>Capture {i} — {html_escape(titre)}</h2>
  <figure>
    <img src="{fname}" alt="{html_escape(titre)}" />
  </figure>
  <div class="meta">
    <p><strong>Description :</strong> {html_escape(desc)}</p>
    <p><strong>Pourquoi on l’a faite :</strong> {html_escape(pourquoi)}</p>
    <p class="file">Fichier : <code>{html_escape(fname)}</code></p>
  </div>
</section>
"""
        )

    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>Rapport DevSecOps Complet — MaBoutique</title>
<style>
  @page {{ size: A4; margin: 16mm 14mm; }}
  * {{ box-sizing: border-box; }}
  body {{
    font-family: "Segoe UI", Calibri, Arial, sans-serif;
    color: #0f172a;
    line-height: 1.45;
    font-size: 11pt;
    margin: 0;
    padding: 0;
  }}
  .cover {{
    page-break-after: always;
    padding: 40px 20px;
    background: linear-gradient(160deg, #0f172a 0%, #1e3a5f 55%, #0ea5e9 140%);
    color: #f8fafc;
    min-height: 90vh;
  }}
  .cover h1 {{ font-size: 28pt; margin: 0 0 12px; }}
  .cover h2 {{ font-weight: 500; font-size: 14pt; opacity: .9; }}
  .cover .box {{
    margin-top: 36px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.2);
    border-radius: 12px;
    padding: 18px 20px;
  }}
  .cover table {{ width: 100%; border-collapse: collapse; margin-top: 12px; }}
  .cover td, .cover th {{
    border-bottom: 1px solid rgba(255,255,255,.15);
    padding: 8px 6px;
    text-align: left;
    font-size: 10.5pt;
  }}
  .ok {{ color: #4ade80; font-weight: 700; }}
  h1.section {{
    color: #0ea5e9;
    border-bottom: 2px solid #e2e8f0;
    padding-bottom: 6px;
    page-break-before: always;
  }}
  .capture {{
    page-break-inside: avoid;
    margin: 0 0 28px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
    background: #fff;
  }}
  .badge {{
    display: inline-block;
    background: #0ea5e9;
    color: #fff;
    font-size: 9pt;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 0 0 8px 0;
  }}
  .capture h2 {{
    font-size: 13pt;
    margin: 10px 14px 8px;
    color: #0f172a;
  }}
  figure {{ margin: 0; padding: 0 12px 8px; }}
  img {{
    width: 100%;
    max-height: 420px;
    object-fit: contain;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: #f8fafc;
  }}
  .meta {{ padding: 4px 14px 14px; }}
  .meta p {{ margin: 6px 0; }}
  .file {{ color: #64748b; font-size: 9.5pt; }}
  code {{ background: #f1f5f9; padding: 1px 5px; border-radius: 4px; }}
  ul {{ margin: 8px 0 8px 18px; }}
  .toc a {{ color: #0369a1; text-decoration: none; }}
</style>
</head>
<body>

<div class="cover">
  <h1>Rapport DevSecOps Complet</h1>
  <h2>MaBoutique — E-commerce (Spring Boot + React + JWT)</h2>
  <div class="box">
    <p><strong>Étudiant / compte GitHub :</strong> amenbhs</p>
    <p><strong>Dépôt :</strong> https://github.com/amenbhs/tp-devsecopsexam</p>
    <p><strong>Date :</strong> 26 novembre 2026</p>
    <p><strong>Pipeline vert :</strong> <span class="ok">SUCCESS</span> — run #6
      (https://github.com/amenbhs/tp-devsecopsexam/actions/runs/45845910450)</p>
    <table>
      <tr><th>TP</th><th>Thème</th><th>Résultat</th></tr>
      <tr><td>TP1</td><td>Git, Maven, Docker, CI/CD</td><td class="ok">OK</td></tr>
      <tr><td>TP2</td><td>Gitleaks + Trivy (SCA)</td><td class="ok">OK</td></tr>
      <tr><td>TP3</td><td>SonarCloud (qualité code)</td><td class="ok">OK</td></tr>
      <tr><td>TP4</td><td>Actuator + Prometheus + Grafana</td><td class="ok">OK</td></tr>
    </table>
  </div>
  <p style="margin-top:28px;opacity:.85;font-size:10pt">
    Chaque capture ci-après comporte : une description de ce qui est visible,
    et la raison pour laquelle cette preuve a été réalisée.
  </p>
</div>

<h1 class="section">1. Objectifs du rapport</h1>
<p>Ce document regroupe <strong>toutes les captures d’écran réelles</strong> du projet MaBoutique
intégré aux 4 TPs DevSecOps. Pour chaque image : ce qu’elle montre, et pourquoi elle a été prise.</p>
<ul>
  <li><strong>Gitleaks</strong> — scan des secrets (SCA secrets)</li>
  <li><strong>Trivy</strong> — scan vulnérabilités image Docker (SCA)</li>
  <li><strong>SonarCloud</strong> — qualité / sécurité du code</li>
  <li><strong>Prometheus + Grafana</strong> — supervision runtime</li>
</ul>

<h1 class="section">2. Captures d’écran commentées</h1>
{''.join(blocks)}

<h1 class="section">3. Conclusion</h1>
<p>Le projet MaBoutique dispose d’un pipeline CI/CD DevSecOps opérationnel
(Gitleaks → Maven → Docker → Trivy → SonarCloud) validé en <strong>SUCCESS</strong> sur GitHub Actions,
et d’une stack de monitoring locale (Actuator → Prometheus → Grafana) avec targets <strong>UP</strong>.</p>
<p>Les captures de ce PDF constituent le dossier de preuves pour l’évaluation des TP1 à TP4.</p>

</body>
</html>
"""


def main() -> int:
    html = build_html()
    HTML_OUT.write_text(html, encoding="utf-8")
    print(f"HTML: {HTML_OUT}")

    edge = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
    if not edge.exists():
        edge = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    if not edge.exists():
        print("Aucun navigateur Edge/Chrome trouvé", file=sys.stderr)
        return 1

    uri = HTML_OUT.as_uri()
    cmd = [
        str(edge),
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={PDF_OUT}",
        "--print-to-pdf-no-header",
        uri,
    ]
    print("CMD:", " ".join(cmd))
    subprocess.run(cmd, check=False)
    if PDF_OUT.exists() and PDF_OUT.stat().st_size > 1000:
        print(f"PDF OK: {PDF_OUT} ({PDF_OUT.stat().st_size} bytes)")
        return 0
    print("Échec génération PDF", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
