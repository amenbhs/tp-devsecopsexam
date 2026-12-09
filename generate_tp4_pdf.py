# -*- coding: utf-8 -*-
"""Compte rendu TP4 — placement exact des captures + style Rapport_TP5_amen.pdf"""
from pathlib import Path
import re
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.colors import HexColor, black, white
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Image,
    PageBreak,
    Table,
    TableStyle,
    KeepTogether,
    HRFlowable,
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image as PILImage

ASSETS = Path(r"C:\Users\yakin\.cursor\projects\c-Users-yakin-Desktop-ecomerce\assets")
OUT = Path(r"C:\Users\yakin\Desktop\TP4_BENHADJSLAMA_AmenAllah.pdf")

shots = sorted(
    ASSETS.glob("*Screenshot_2026-11-28*.png"),
    key=lambda p: re.search(r"_(\d{6})-", p.name).group(1),
)
by_time = {re.search(r"_(\d{6})-", s.name).group(1): s for s in shots}
print("shots:", sorted(by_time))

pdfmetrics.registerFont(TTFont("ArialFR", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("ArialFR-Bold", r"C:\Windows\Fonts\arialbd.ttf"))

BLUE = HexColor("#1a365d")
ACCENT = HexColor("#2b6cb0")
LIGHT = HexColor("#edf2f7")
GREEN = HexColor("#276749")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", fontName="ArialFR-Bold", fontSize=18, leading=24, alignment=TA_CENTER, textColor=BLUE, spaceAfter=8))
styles.add(ParagraphStyle(name="CoverSub", fontName="ArialFR", fontSize=11, leading=15, alignment=TA_CENTER, textColor=black, spaceAfter=4))
styles.add(ParagraphStyle(name="H1", fontName="ArialFR-Bold", fontSize=12.5, leading=16, textColor=BLUE, spaceBefore=10, spaceAfter=6))
styles.add(ParagraphStyle(name="H2", fontName="ArialFR-Bold", fontSize=10.5, leading=13, textColor=ACCENT, spaceBefore=8, spaceAfter=4))
styles.add(ParagraphStyle(name="Body", fontName="ArialFR", fontSize=9.2, leading=12.5, alignment=TA_JUSTIFY, spaceAfter=5))
styles.add(ParagraphStyle(name="Small", fontName="ArialFR", fontSize=8.2, leading=11, alignment=TA_LEFT, spaceAfter=3))
styles.add(ParagraphStyle(name="Caption", fontName="ArialFR-Bold", fontSize=8, leading=10.5, alignment=TA_LEFT, textColor=HexColor("#2d3748"), spaceBefore=3, spaceAfter=8))
styles.add(ParagraphStyle(name="CmdCode", fontName="ArialFR", fontSize=7.8, leading=10, textColor=HexColor("#1a202c"), backColor=LIGHT, spaceBefore=1, spaceAfter=3, leftIndent=3, rightIndent=3))
styles.add(ParagraphStyle(name="Hdr", fontName="ArialFR", fontSize=8, textColor=HexColor("#4a5568")))


def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("ArialFR", 8)
    canvas.setFillColor(HexColor("#4a5568"))
    canvas.drawString(1.7 * cm, A4[1] - 1.1 * cm, "VPN - TP4 - EPI Sousse")
    canvas.drawRightString(A4[0] - 1.7 * cm, A4[1] - 1.1 * cm, f"Page {doc.page}")
    canvas.setStrokeColor(HexColor("#cbd5e0"))
    canvas.line(1.7 * cm, A4[1] - 1.25 * cm, A4[0] - 1.7 * cm, A4[1] - 1.25 * cm)
    canvas.drawString(1.7 * cm, 1.0 * cm, "Amen Allah BEN HADJ SLAMA — Accès LAN distant (OpenVPN)")
    canvas.restoreState()


def img_block(tm, caption, max_w=17.2 * cm, max_h=10.2 * cm):
    path = by_time.get(tm)
    if not path:
        return [Paragraph(f"[Capture {tm} manquante]", styles["Small"])]
    with PILImage.open(path) as im:
        w, h = im.size
    ratio = w / float(h)
    width = max_w
    height = width / ratio
    if height > max_h:
        height = max_h
        width = height * ratio
    return KeepTogether([
        Image(str(path), width=width, height=height),
        Paragraph(caption, styles["Caption"]),
    ])


story = []

# ===== COVER (style TP5) =====
story.append(Spacer(1, 1.8 * cm))
story.append(Paragraph("EPI Sousse - Semestre 1 2026/2027", styles["CoverSub"]))
story.append(Paragraph("Parcours Cybersécurité - Niveau 5A", styles["CoverSub"]))
story.append(Paragraph("Virtual Private Network (VPN)", styles["CoverSub"]))
story.append(Spacer(1, 0.5 * cm))
story.append(HRFlowable(width="85%", thickness=1.5, color=BLUE, spaceBefore=2, spaceAfter=10, hAlign="CENTER"))
story.append(Paragraph("Rapport / Fiche de preuves du TP n°4", styles["CoverTitle"]))
story.append(Paragraph("Routage et accès au LAN distant (OpenVPN)", styles["CoverTitle"]))
story.append(HRFlowable(width="85%", thickness=1.5, color=BLUE, spaceBefore=8, spaceAfter=14, hAlign="CENTER"))

info = [
    ["Étudiant", "Amen Allah BEN HADJ SLAMA"],
    ["Enseignante", "Emna Fekih"],
    ["Date des manipulations", "28 novembre 2026"],
    ["Machines", "VPN-SERVER, VPN-CLIENT, SERVEUR-LAN, CLIENT-LAN"],
    ["Tunnel / LAN", "10.8.0.0/24 (tun0) — 192.168.50.0/24"],
    ["Jetons individualisés", "SERVEUR_LAN_amen / CLIENT_LAN_amen"],
]
t = Table(info, colWidths=[4.8 * cm, 11.2 * cm])
t.setStyle(TableStyle([
    ("FONTNAME", (0, 0), (0, -1), "ArialFR-Bold"),
    ("FONTNAME", (1, 0), (1, -1), "ArialFR"),
    ("FONTSIZE", (0, 0), (-1, -1), 9.5),
    ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
    ("BOX", (0, 0), (-1, -1), 0.6, ACCENT),
    ("INNERGRID", (0, 0), (-1, -1), 0.25, HexColor("#cbd5e0")),
    ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
]))
story.append(t)
story.append(Spacer(1, 0.7 * cm))
story.append(Paragraph(
    "Ce dépôt 1 suit le modèle du rapport TP5 : chaque figure est une capture réelle du 28/11/2026, "
    "placée dans le niveau correspondant (échec → route → forwarding → NAT → HTTP → FORWARD → full tunnel).",
    styles["Body"],
))
story.append(PageBreak())

# ===== NIVEAU 1 =====
story.append(Paragraph("1. Niveau 1 — Le ping qui part mais ne revient pas", styles["H1"]))
story.append(Paragraph("1.1 Constat : aucune route LAN (VPN-CLIENT)", styles["H2"]))
story.append(Paragraph(
    "Avant toute correction : <b>ip route | grep 192.168.50</b> ne renvoie rien. "
    "<b>ping -c 3 192.168.50.10</b> → 100 % de perte. "
    "<b>ip route get 192.168.50.10</b> → via 10.0.2.2 dev <b>enp0s3</b> (NAT), pas via tun0. "
    "Le tunnel ping 10.8.0.1 fonctionne pourtant (0 % loss).",
    styles["Body"],
))
story.append(img_block(
    "132826",
    "Figure 1 — Niveau 1.1 : pas de route 192.168.50 ; ping 100 % loss ; ip route get via 10.0.2.2 enp0s3 (tunnel OK vers 10.8.0.1).",
))
story.append(PageBreak())

story.append(Paragraph("1.2 Route poussée + restart client : le paquet part dans le tunnel, mais échoue encore", styles["H2"]))
story.append(Paragraph(
    "Après push route et <b>systemctl restart openvpn-client@client</b> : "
    "<b>192.168.50.0/24 via 10.8.0.1 dev tun0</b>. Le ping reste à <b>100 % loss</b> → il manque le forwarding / retour.",
    styles["Body"],
))
story.append(img_block(
    "133015",
    "Figure 2 — Niveau 1.2 : restart OpenVPN client ; route LAN via tun0 ; ping toujours 100 % loss.",
))
story.append(PageBreak())

story.append(Paragraph(
    "Vue 4 VM : SERVEUR-LAN écoute icmp ; VPN-SERVER a <b>ip_forward = 0</b> ; CLIENT-LAN sans défaut ; "
    "client a la bonne route mais ping KO.",
    styles["Body"],
))
story.append(img_block(
    "133221",
    "Figure 3 — Niveau 1.2 (4 VM) : tcpdump prêt sur .10 ; sysctl ip_forward=0 ; route client via tun0 ; ping 100 % loss.",
))
story.append(PageBreak())

story.append(Paragraph("1.3 Activation du forwarding", styles["H2"]))
story.append(Paragraph(
    "Sur VPN-SERVER : <b>sudo sysctl -w net.ipv4.ip_forward=1</b>. "
    "tcpdump sur SERVEUR-LAN montre alors des ICMP echo request depuis <b>10.8.0.2</b>.",
    styles["Body"],
))
story.append(Paragraph("sudo sysctl -w net.ipv4.ip_forward=1", styles["CmdCode"]))
story.append(img_block(
    "133417",
    "Figure 4 — Niveau 1.3 : ip_forward=1 ; tcpdump SERVEUR-LAN reçoit ICMP 10.8.0.2 → 192.168.50.10.",
))
story.append(PageBreak())

story.append(Paragraph(
    "État intermédiaire encore visible côté client (échecs) pendant l’activation — la passerelle commence à forwarder.",
    styles["Body"],
))
story.append(img_block(
    "133519",
    "Figure 5 — Niveau 1.3 : forwarding activé sur vpnserver ; SERVEUR-LAN n’a pas de route vers 10.8.0.2 ; pings client encore en échec.",
))
story.append(PageBreak())

story.append(Paragraph(
    "Dès que le chemin de retour est possible, le ping devient <b>0 % loss</b> et tcpdump montre request + reply "
    "entre 10.8.0.2 et 192.168.50.10.",
    styles["Body"],
))
story.append(img_block(
    "133611",
    "Figure 6 — Niveau 1.3 : ping 192.168.50.10 = 0 % loss ; tcpdump echo request/reply 10.8.0.2 ↔ 192.168.50.10.",
))
story.append(PageBreak())

story.append(Paragraph("1.4 Solution B : MASQUERADE (chemin de retour)", styles["H2"]))
story.append(Paragraph(
    "Choix retenu : NAT MASQUERADE pour que le LAN voie une source 192.168.50.1.",
    styles["Body"],
))
story.append(Paragraph(
    "sudo iptables -t nat -A POSTROUTING -s 10.8.0.0/24 -o enp0s9 -j MASQUERADE",
    styles["CmdCode"],
))
story.append(img_block(
    "133727",
    "Figure 7 — Niveau 1.4 : commande MASQUERADE sur enp0s9 ; ping client OK ; trafic ICMP visible côté LAN.",
))
story.append(PageBreak())

story.append(img_block(
    "133849",
    "Figure 8 — Niveau 1.4 : vérification iptables -t nat -L POSTROUTING (compteurs MASQUERADE) ; "
    "route client 192.168.50.0/24 via 10.8.0.1 tun0 ; ping OK.",
))
story.append(PageBreak())

# ===== NIVEAU 2 HTTP =====
story.append(Paragraph("2. Niveau 2 — Service HTTP et jetons (amen)", styles["H1"]))
story.append(Paragraph("2.1 Création des panneaux token_lan.txt", styles["H2"]))
story.append(Paragraph(
    "SERVEUR-LAN (.10) : LAN_TOKEN=SERVEUR_LAN_amen. CLIENT-LAN (.20) : LAN_TOKEN=CLIENT_LAN_amen. "
    "python3 -m http.server 8080. Depuis le client VPN : curl .10 OK ; curl .20 encore timeout "
    "(ufw / firewall local pas encore ouvert).",
    styles["Body"],
))
story.append(img_block(
    "134144",
    "Figure 9 — Niveau 2.1 : HTTP .10/.20 démarrés ; curl SERVEUR_LAN_amen OK ; curl .20 timeout ; NAT/forwarding actifs.",
))
story.append(PageBreak())

story.append(Paragraph("2.2 Ouverture UFW sur CLIENT-LAN", styles["H2"]))
story.append(Paragraph("sudo ufw allow 8080/tcp", styles["CmdCode"]))
story.append(img_block(
    "134257",
    "Figure 10 — Niveau 2.2 : ufw allow 8080/tcp sur CLIENT-LAN ; curl .10 OK ; curl .20 encore KO depuis vpnserver/client.",
))
story.append(PageBreak())

story.append(Paragraph(
    "Après correction locale, le client obtient les <b>deux</b> jetons (preuve avant filtrage FORWARD strict).",
    styles["Body"],
))
story.append(img_block(
    "134333",
    "Figure 11 — Niveau 2.2 : curl .10 → SERVEUR_LAN_amen et curl .20 → CLIENT_LAN_amen (les deux OK).",
))
story.append(PageBreak())

# ===== FORWARD =====
story.append(Paragraph("2.3 Politique FORWARD : seul SERVEUR-LAN:8080", styles["H2"]))
story.append(Paragraph(
    "Règles sur VPN-SERVER puis policy DROP :",
    styles["Body"],
))
story.append(Paragraph(
    "sudo iptables -A FORWARD -i tun0 -o enp0s9 -d 192.168.50.10 -p tcp --dport 8080 -j ACCEPT",
    styles["CmdCode"],
))
story.append(Paragraph(
    "sudo iptables -A FORWARD -i enp0s9 -o tun0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT",
    styles["CmdCode"],
))
story.append(Paragraph("sudo iptables -P FORWARD DROP", styles["CmdCode"]))
story.append(img_block(
    "134454",
    "Figure 12 — Niveau 2.3 : règles FORWARD ACCEPT .10:8080 + ESTABLISHED ; policy DROP ; listing iptables -L FORWARD -n -v.",
))
story.append(PageBreak())

story.append(Paragraph(
    "Preuve d’accès contrôlé : curl .10 renvoie le jeton ; curl .20 timeout (non autorisé par FORWARD).",
    styles["Body"],
))
story.append(img_block(
    "134545",
    "Figure 13 — Niveau 2.3 : curl http://192.168.50.10:8080/token_lan.txt → SERVEUR_LAN_amen ; curl .20 → timeout.",
))
story.append(PageBreak())

story.append(Paragraph(
    "Test complémentaire : REJECT explicite vers .20 ; curl .20 échoue immédiatement (Couldn't connect / refused).",
    styles["Body"],
))
story.append(Paragraph(
    "sudo iptables -A FORWARD -i tun0 -o enp0s9 -d 192.168.50.20 -j REJECT",
    styles["CmdCode"],
))
story.append(img_block(
    "134703",
    "Figure 14 — Niveau 2.3 : iptables REJECT vers 192.168.50.20 ; curl .10 timeout/KO selon règle ; curl .20 refused.",
))
story.append(PageBreak())

# ===== NIVEAU 3 =====
story.append(Paragraph("3. Niveau 3 — Split tunnel vs full tunnel", styles["H1"]))
story.append(Paragraph("3.1 Split tunnel (état observé)", styles["H2"]))
story.append(Paragraph(
    "Avec seulement push route 192.168.50.0/24 : <b>ip route get 1.1.1.1</b> reste via la passerelle NAT locale ; "
    "<b>ip route get 192.168.50.10</b> via 10.8.0.1 tun0.",
    styles["Body"],
))
story.append(img_block(
    "134813",
    "Figure 15 — Niveau 3.1 (split) : 1.1.1.1 via passerelle locale ; 192.168.50.10 via tun0 ; FORWARD encore visible.",
))
story.append(PageBreak())

story.append(Paragraph("3.2 Full tunnel : redirect-gateway", styles["H2"]))
story.append(Paragraph(
    "Backup conf, push \"redirect-gateway def1\" / \"def1 local\", restart openvpn-server. "
    "Ensuite <b>ip route get 1.1.1.1</b> passe par <b>tun0</b>.",
    styles["Body"],
))
story.append(img_block(
    "135029",
    "Figure 16 — Niveau 3.2 : grep push route + redirect-gateway ; restart openvpn-server ; 1.1.1.1 via tun0.",
))
story.append(PageBreak())

story.append(img_block(
    "135151",
    "Figure 17 — Niveau 3.2 : confirmation redirect-gateway ; ping 10.8.0.1 OK ; 1.1.1.1 routé via tun0.",
))
story.append(PageBreak())

story.append(Paragraph(
    "tcpdump -i tun0 -nn icmp montre les echo request 10.8.0.2 → 1.1.1.1. "
    "Le ping Internet peut échouer (NAT sortant / DNS) : cela prouve que le full tunnel change bien le chemin.",
    styles["Body"],
))
story.append(img_block(
    "135244",
    "Figure 18 — Niveau 3.2 : tcpdump tun0 ICMP vers 1.1.1.1 ; ping 10.8.0.1 OK ; ping 1.1.1.1 100 % loss (full tunnel).",
))
story.append(PageBreak())

# ===== SYNTHESE =====
story.append(Paragraph("4. Synthèse des preuves E1–E5", styles["H1"]))
e_rows = [
    ["Preuve", "Capture / résultat"],
    ["E1 Accès LAN", "Fig. 9–11, 13 : curl .10 → LAN_TOKEN=SERVEUR_LAN_amen"],
    ["E2 Filtrage", "Fig. 12–14 : FORWARD DROP/REJECT ; curl .20 échoue"],
    ["E3 Forwarding", "Fig. 4–6 : sysctl net.ipv4.ip_forward = 1"],
    ["E4 NAT", "Fig. 7–8 : MASQUERADE -s 10.8.0.0/24 -o enp0s9"],
    ["E5 Route client", "Fig. 2, 8, 15 : 192.168.50.0/24 via 10.8.0.1 tun0"],
]
te = Table(e_rows, colWidths=[3.3 * cm, 13.2 * cm])
te.setStyle(TableStyle([
    ("FONTNAME", (0, 0), (-1, 0), "ArialFR-Bold"),
    ("FONTNAME", (0, 1), (-1, -1), "ArialFR"),
    ("FONTSIZE", (0, 0), (-1, -1), 8),
    ("BACKGROUND", (0, 0), (-1, 0), GREEN),
    ("TEXTCOLOR", (0, 0), (-1, 0), white),
    ("BACKGROUND", (0, 1), (-1, -1), HexColor("#f0fff4")),
    ("BOX", (0, 0), (-1, -1), 0.5, GREEN),
    ("INNERGRID", (0, 0), (-1, -1), 0.25, HexColor("#9ae6b4")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 4),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ("LEFTPADDING", (0, 0), (-1, -1), 5),
]))
story.append(te)

story.append(Paragraph("5. Tableau de correspondance capture → place", styles["H1"]))
map_rows = [
    ["Heure", "Figure", "Place exacte dans le CR"],
    ["13:28:26", "Fig. 1", "1.1 Constat sans route (via enp0s3)"],
    ["13:30:15", "Fig. 2", "1.2 Route via tun0, ping encore KO"],
    ["13:32:21", "Fig. 3", "1.2 ip_forward=0 (4 VM)"],
    ["13:34:17", "Fig. 4", "1.3 Activation forwarding + tcpdump"],
    ["13:35:19", "Fig. 5", "1.3 État pendant activation"],
    ["13:36:11", "Fig. 6", "1.3 Ping OK + replies"],
    ["13:37:27", "Fig. 7", "1.4 Ajout MASQUERADE"],
    ["13:38:49", "Fig. 8", "1.4 Vérif NAT + route"],
    ["13:41:44", "Fig. 9", "2.1 HTTP jetons ( .20 encore KO )"],
    ["13:42:57", "Fig. 10", "2.2 ufw allow 8080"],
    ["13:43:33", "Fig. 11", "2.2 Les deux jetons OK"],
    ["13:44:54", "Fig. 12", "2.3 Règles FORWARD + DROP"],
    ["13:45:45", "Fig. 13", "2.3 Preuve .10 OK / .20 timeout"],
    ["13:47:03", "Fig. 14", "2.3 REJECT .20"],
    ["13:48:13", "Fig. 15", "3.1 Split tunnel (1.1.1.1 hors VPN)"],
    ["13:50:29", "Fig. 16", "3.2 redirect-gateway"],
    ["13:51:51", "Fig. 17", "3.2 Full tunnel confirmé"],
    ["13:52:44", "Fig. 18", "3.2 tcpdump 1.1.1.1 sur tun0"],
]
tm = Table(map_rows, colWidths=[2.2 * cm, 1.8 * cm, 12.5 * cm])
tm.setStyle(TableStyle([
    ("FONTNAME", (0, 0), (-1, 0), "ArialFR-Bold"),
    ("FONTNAME", (0, 1), (-1, -1), "ArialFR"),
    ("FONTSIZE", (0, 0), (-1, -1), 7.5),
    ("BACKGROUND", (0, 0), (-1, 0), BLUE),
    ("TEXTCOLOR", (0, 0), (-1, 0), white),
    ("BACKGROUND", (0, 1), (-1, -1), LIGHT),
    ("BOX", (0, 0), (-1, -1), 0.4, BLUE),
    ("INNERGRID", (0, 0), (-1, -1), 0.2, HexColor("#a0aec0")),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ("LEFTPADDING", (0, 0), (-1, -1), 3),
]))
story.append(tm)

story.append(PageBreak())
story.append(Paragraph("6. Réponses aux questions du TP4", styles["H1"]))

story.append(Paragraph("Niveau 0 — Questions de rappel", styles["H2"]))
story.append(Paragraph(
    "<b>Q1.</b> On vérifie le LAN depuis VPN-SERVER avant de toucher au VPN pour isoler un problème "
    "local (IP, câble virtuel LAN-DISTANT, machine éteinte) : si le serveur n’atteint pas 192.168.50.10, "
    "ce n’est pas la faute du tunnel.<br/>"
    "<b>Q2.</b> Au départ, VPN-CLIENT <b>n’a aucune route</b> vers 192.168.50.0/24 (Fig.1). "
    "Après push + restart : <b>192.168.50.0/24 via 10.8.0.1 dev tun0</b> (Fig.2).<br/>"
    "<b>Q3.</b> Non, SERVEUR-LAN ne connaît pas 10.8.0.0/24 (<b>ip route get 10.8.0.2 → Network is unreachable</b>). "
    "Sans route retour ni MASQUERADE, les réponses ne savent pas rejoindre le client VPN.<br/>"
    "<b>Prédiction 0.3.</b> « Le paquet partira par <b>enp0s3</b>, car aucune route LAN via tun0. "
    "Je m’attends à <b>ne pas recevoir</b> de réponse, parce qu’il n’y a ni route VPN ni forwarding. » "
    "— confirmée par Fig.1.",
    styles["Body"],
))

story.append(Paragraph("Niveau 1 — Route, forwarding, retour", styles["H2"]))
story.append(Paragraph(
    "<b>Q4.</b> Le paquet part par <b>enp0s3</b> (via 10.0.2.2). Le tunnel fonctionne (ping 10.8.0.1 OK) "
    "mais n’est pas choisi faute de route vers 192.168.50.0/24 — conforme à la prédiction 0.3.<br/>"
    "<b>Q5.</b> Ligne apparue : <b>192.168.50.0/24 via 10.8.0.1 dev tun0</b>. Elle est installée par le "
    "client OpenVPN grâce au <b>push \"route ...\"</b> du serveur (via 10.8.0.1).<br/>"
    "<b>Q6.</b> Non, le ping échoue encore (Fig.2–3). Il reste à vérifier <b>ip_forward</b> et le "
    "chemin de retour sur VPN-SERVER / SERVEUR-LAN.<br/>"
    "<b>Q7.</b> Un serveur Linux a <b>ip_forward=0</b> par défaut par sécurité : une machine n’est pas "
    "un routeur tant qu’on ne l’a pas explicitement décidé.<br/>"
    "<b>Q8.</b> Les requêtes arrivent (forwarding=1) mais SERVEUR-LAN répond vers 10.8.0.2 alors qu’il "
    "n’a pas de route vers 10.8.0.0/24 → pas de chemin de retour (Fig.5).<br/>"
    "<b>Q9.</b> En production je choisis <b>MASQUERADE (B)</b> : une seule config sur la passerelle, "
    "scalable si le LAN grandit, sans toucher chaque hôte.<br/>"
    "<b>Q10.</b> Non, l’IP source n’est pas une preuve d’authentification. Avec B on perd l’identité "
    "individuelle du client VPN dans les logs LAN (tous apparaissent comme 192.168.50.1).<br/>"
    "<b>Q11.</b> Ordre du ping (solution B) : <b>(g) → (c) → (h) → (b) → (a) → (e) → (d) → (f)</b>.<br/>"
    "<b>Q12.</b> <b>Encapsulation</b> : chiffrement OpenVPN UDP/1194 (client) et injection/déchiffrement "
    "dans tun0 (serveur). <b>Traduction d’adresses</b> : MASQUERADE netfilter (10.8.0.2 → 192.168.50.1) "
    "et rétablissement au retour — ce n’est pas de l’encapsulation.",
    styles["Body"],
))

story.append(Paragraph("Niveau 2 — Contrôle d’accès FORWARD", styles["H2"]))
story.append(Paragraph(
    "<b>Q13.</b> Avant filtrage strict, les deux curl peuvent réussir (Fig.11) : l’admin VPN atteint tout le LAN. "
    "Si son poste est compromis, l’attaquant pivote vers CLIENT-LAN et SERVEUR-LAN.<br/>"
    "<b>Q14.</b> <b>ping 10.8.0.1</b> fonctionne avec FORWARD DROP car le paquet est <b>destiné à la machine "
    "elle-même</b> : chaîne <b>INPUT</b>, pas FORWARD.<br/>"
    "<b>Q15.</b> Si on supprime la règle ESTABLISHED/RELATED (règle 2), les requêtes peuvent partir mais "
    "les <b>réponses</b> sont droppées → curl vers SERVEUR-LAN casse. Il faut la règle retour.<br/>"
    "<b>Q16.</b> DROP → timeout côté client ; REJECT → erreur rapide (Couldn't connect / refused, Fig.14). "
    "Sur un pare-feu exposé on préfère souvent <b>DROP</b> (moins d’information à l’attaquant).",
    styles["Body"],
))

story.append(Paragraph("Niveau 3 — Split tunnel / full tunnel", styles["H2"]))
story.append(Paragraph(
    "<b>Q17.</b> Avec redirect-gateway, OpenVPN ajoute typiquement deux routes <b>0.0.0.0/1</b> et "
    "<b>128.0.0.0/1</b> via tun0. Deux /1 couvrent tout l’espace IPv4 avec un préfixe plus spécifique "
    "que la default /0, sans l’effacer brutalement.<br/>"
    "<b>Q18.</b> La route vers <b>192.168.100.10</b> (peer VPN-WAN / serveur de transport) doit rester "
    "hors tunnel sinon le client boucle : le trafic UDP OpenVPN essaierait de passer dans le tunnel "
    "qu’il construit.<br/>"
    "<b>Q19.</b> Prédiction confirmée (Fig.18) : ping 1.1.1.1 <b>échoue</b> ; tcpdump voit les requêtes "
    "sur tun0. Les paquets s’arrêtent faute de <b>FORWARD</b> vers l’interface Internet (enp0s3) et de "
    "<b>MASQUERADE</b> sortant sur cette interface.<br/>"
    "<b>Q20.</b> Admin sur Wi-Fi public → <b>full tunnel</b> (tout le trafic protégé). Employé qui "
    "regarde des vidéos → <b>split tunnel</b> (seul le LAN pro via VPN, Internet en local pour le débit).",
    styles["Body"],
))

doc = SimpleDocTemplate(
    str(OUT),
    pagesize=A4,
    leftMargin=1.6 * cm,
    rightMargin=1.6 * cm,
    topMargin=1.6 * cm,
    bottomMargin=1.5 * cm,
    title="TP4_BENHADJSLAMA_AmenAllah",
    author="Amen Allah BEN HADJ SLAMA",
)
doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
print("OK", OUT, "KB", round(OUT.stat().st_size / 1024, 1))
