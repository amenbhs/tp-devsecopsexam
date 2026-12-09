# -*- coding: utf-8 -*-
"""Restyle léger TP2/TP3 au format des rapports VPN (cover + en-têtes EPI)."""
from pathlib import Path
import io
import pymupdf
from reportlab.lib.pagesizes import A4 as RL_A4
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor, white, black
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image
import numpy as np

pdfmetrics.registerFont(TTFont("ArialFR", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("ArialFR-Bold", r"C:\Windows\Fonts\arialbd.ttf"))

BLUE = HexColor("#1a365d")
ACCENT = HexColor("#2b6cb0")
LIGHT = HexColor("#edf2f7")
GRAY = HexColor("#4a5568")

STUDENT = "Amen Allah BEN HADJ SLAMA"
TEACHER = "Emna Fekih"
PAGE_W, PAGE_H = pymupdf.paper_rect("a4").width, pymupdf.paper_rect("a4").height


def make_cover(path: Path, tp_num: str, subtitle: str, machines: str, extras: list):
    c = canvas.Canvas(str(path), pagesize=RL_A4)
    w, h = RL_A4
    # bandeau
    c.setFillColor(BLUE)
    c.rect(0, h - 2.2 * cm, w, 2.2 * cm, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont("ArialFR-Bold", 11)
    c.drawString(1.8 * cm, h - 1.3 * cm, f"VPN - TP{tp_num} - EPI Sousse")
    c.setFont("ArialFR", 9)
    c.drawRightString(w - 1.8 * cm, h - 1.3 * cm, "Semestre 1 2026/2027")

    y = h - 4.2 * cm
    c.setFillColor(BLUE)
    c.setFont("ArialFR", 12)
    c.drawCentredString(w / 2, y, "EPI Sousse — Parcours Cybersécurité — Niveau 5A")
    y -= 0.7 * cm
    c.setFont("ArialFR", 11)
    c.drawCentredString(w / 2, y, "Virtual Private Network (VPN)")
    y -= 1.0 * cm
    c.setStrokeColor(ACCENT)
    c.setLineWidth(1.5)
    c.line(3 * cm, y, w - 3 * cm, y)
    y -= 1.1 * cm
    c.setFillColor(BLUE)
    c.setFont("ArialFR-Bold", 18)
    c.drawCentredString(w / 2, y, f"Rapport du TP n°{tp_num}")
    y -= 0.85 * cm
    c.setFont("ArialFR-Bold", 13)
    c.drawCentredString(w / 2, y, subtitle)
    y -= 0.7 * cm
    c.line(3 * cm, y, w - 3 * cm, y)
    y -= 1.3 * cm

    rows = [
        ("Étudiant", STUDENT),
        ("Enseignante", TEACHER),
        ("Module", "Virtual Private Network (VPN)"),
        ("Machines", machines),
    ] + extras

    box_top = y + 0.4 * cm
    row_h = 0.72 * cm
    box_h = row_h * len(rows) + 0.3 * cm
    c.setFillColor(LIGHT)
    c.roundRect(2.2 * cm, box_top - box_h, w - 4.4 * cm, box_h, 6, fill=1, stroke=0)
    c.setStrokeColor(ACCENT)
    c.setLineWidth(0.8)
    c.roundRect(2.2 * cm, box_top - box_h, w - 4.4 * cm, box_h, 6, fill=0, stroke=1)

    yy = box_top - 0.55 * cm
    for label, val in rows:
        c.setFillColor(BLUE)
        c.setFont("ArialFR-Bold", 10)
        c.drawString(2.6 * cm, yy, label)
        c.setFillColor(black)
        c.setFont("ArialFR", 10)
        c.drawString(6.4 * cm, yy, val)
        yy -= row_h

    c.setFillColor(GRAY)
    c.setFont("ArialFR", 8.5)
    c.drawCentredString(
        w / 2,
        2.2 * cm,
        "Mise en page alignée sur les rapports TP4/TP5 — contenu d’origine conservé, style unifié.",
    )
    c.showPage()
    c.save()


def restyle(src: Path, out: Path, tp_num: str, subtitle: str, machines: str, extras: list):
    cover = out.with_suffix(".cover.pdf")
    make_cover(cover, tp_num, subtitle, machines, extras)

    src_doc = pymupdf.open(str(src))
    # petit changement de contenu : nom étudiant unifié
    for page in src_doc:
        for old in ("Mohamed Wala Chebil", "Mohamed Wala", "Wala Chebil"):
            hits = page.search_for(old)
            for r in hits:
                page.add_redact_annot(r, text="Amen Allah BEN HADJ SLAMA", fill=(1, 1, 1), text_color=(0, 0, 0))
        page.apply_redactions()

    cover_doc = pymupdf.open(str(cover))
    out_doc = pymupdf.open()
    out_doc.insert_pdf(cover_doc)

    for i, page in enumerate(src_doc):
        # Create a fresh A4 page with black background
        new_page = out_doc.new_page(width=PAGE_W, height=PAGE_H)
        new_page.draw_rect(
            pymupdf.Rect(0, 0, PAGE_W, PAGE_H),
            color=None,
            fill=(0, 0, 0),
        )
        # header bar
        new_page.draw_rect(
            pymupdf.Rect(0, 0, PAGE_W, 28),
            color=None,
            fill=(26 / 255, 54 / 255, 93 / 255),
        )
        new_page.insert_text(
            (40, 18),
            f"VPN - TP{tp_num} - EPI Sousse",
            fontsize=9,
            fontname="helv",
            color=(1, 1, 1),
        )
        new_page.insert_text(
            (PAGE_W - 70, 18),
            f"Page {i + 2}",
            fontsize=9,
            fontname="helv",
            color=(1, 1, 1),
        )

        # render original page: fond clair -> noir, texte noir -> clair (lisible)
        pix = page.get_pixmap(matrix=pymupdf.Matrix(1.6, 1.6), alpha=False)
        arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, 3).copy()
        r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
        # fond quasi blanc / gris très clair
        white_mask = (r >= 230) & (g >= 230) & (b >= 230)
        light_gray = (r >= 200) & (g >= 200) & (b >= 200) & (np.abs(r.astype(int) - g) < 12) & (np.abs(g.astype(int) - b) < 12)
        # texte / traits quasi noirs
        black_mask = (r <= 45) & (g <= 45) & (b <= 45)
        arr[white_mask | light_gray] = (0, 0, 0)
        arr[black_mask] = (235, 235, 240)
        img = Image.fromarray(arr, mode="RGB")
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=90, optimize=True)
        buf.seek(0)

        margin_x = 28
        top = 40
        bottom = 36
        avail_w = PAGE_W - 2 * margin_x
        avail_h = PAGE_H - top - bottom
        ratio = pix.width / pix.height
        draw_w = avail_w
        draw_h = draw_w / ratio
        if draw_h > avail_h:
            draw_h = avail_h
            draw_w = draw_h * ratio
        x0 = (PAGE_W - draw_w) / 2
        y0 = top
        new_page.insert_image(
            pymupdf.Rect(x0, y0, x0 + draw_w, y0 + draw_h),
            stream=buf.getvalue(),
        )

        # footer (clair sur fond noir)
        new_page.insert_text(
            (40, PAGE_H - 18),
            f"{STUDENT} — TP{tp_num} VPN",
            fontsize=8,
            fontname="helv",
            color=(0.85, 0.85, 0.88),
        )

    # Try text replacement on a searchable copy isn't needed since pages are images.
    n_pages = out_doc.page_count
    out_doc.save(str(out), deflate=True, garbage=3)
    out_doc.close()
    src_doc.close()
    cover_doc.close()
    cover.unlink(missing_ok=True)
    print("OK", out, "pages", n_pages, "size_kb", round(out.stat().st_size / 1024, 1))


restyle(
    Path(r"C:\Users\yakin\Downloads\TP2VPN.pdf"),
    Path(r"C:\Users\yakin\Desktop\TP2_BENHADJSLAMA_AmenAllah_noir.pdf"),
    "2",
    "Découverte OpenVPN — réseau de transport et tunnel",
    "VPN-SERVER (vpnserver) et VPN-CLIENT (osboxes)",
    [
        ("Réseau transport", "192.168.56.0/24 (VPN-WAN)"),
        ("Réseau logique VPN", "10.8.0.0/24 (tun0)"),
    ],
)

restyle(
    Path(r"C:\Users\yakin\Downloads\TP3VPN.pdf"),
    Path(r"C:\Users\yakin\Desktop\TP3_BENHADJSLAMA_AmenAllah_noir.pdf"),
    "3",
    "Tunnel OpenVPN opérationnel — TLS, captures et encapsulation",
    "VPN-SERVER (cybersec@vpnserver) et VPN-CLIENT (osboxes@osboxes)",
    [
        ("Réseau transport", "192.168.56.0/24 — UDP/1194"),
        ("Jetons / preuves", "CLAIR vs TUNNEL (AES-256-GCM)"),
    ],
)

print("DONE")
