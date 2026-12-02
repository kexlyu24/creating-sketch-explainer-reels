"""Render a Storyboard Artist JSON plan into an interactive visual HTML/SVG storyboard board.

Usage:
  python render_storyboard.py --input storyboard.json --output storyboard.html [--mode inline|standalone] [--print-markdown]

Features:
  - Authentic hand-drawn graph-paper panels (#eee8dd, 80px grid, SVG wobble filter, zero brown shelf line)
  - Supports both 9:16 (1080x1920 Reels/Shorts) and 16:9 (1920x1080 Long Video) aspect ratios
  - Auto-draws SVG sketches for all 7 built-in scenes + renders customSvg / wireframes for custom scenes
  - Inline mode uses a compact horizontal filmstrip + click-to-inspect bar (<= 430px tall, ideal for chat embed)
  - Standalone mode uses a responsive multi-column grid (ideal for side-pane artifact or browser review)
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

COLORS = {
    "paper": "#eee8dd",
    "grid": "rgba(150, 138, 118, 0.28)",
    "ink": "#16161a",
    "inkMuted": "#6f6b64",
    "pillBg": "rgba(250, 247, 241, 0.96)",
    "yellow": "#fbc50f",
    "bannerGreen": "#9bd628",
    "nvidiaGreen": "#6da003",
    "chartGreen": "#24993f",
    "red": "#ef462b",
    "orange": "#f7a015",
    "purple": "#7651d6",
    "blue": "#406bfb",
    "metalLight": "#d5d7dc",
    "metalDark": "#2d3138",
    "gold": "#d8a454",
    "white": "#faf7f1",
}


def esc(text: Any) -> str:
    return html.escape(str(text or ""), quote=True)


def sanitize_custom_svg(raw: str) -> str:
    """Strip scripts and inline event handlers from customSvg snippets."""
    cleaned = re.sub(r"<\s*script[^>]*>.*?<\s*/\s*script\s*>", "", raw, flags=re.I | re.S)
    cleaned = re.sub(r"\son[a-z]+\s*=\s*(\"[^\"]*\"|'[^']*'|[^\s>]+)", "", cleaned, flags=re.I)
    cleaned = re.sub(r"javascript\s*:", "", cleaned, flags=re.I)
    return cleaned.strip()


def truncate(text: str, max_len: int) -> str:
    text = str(text or "").strip()
    return text if len(text) <= max_len else text[: max_len - 1].rstrip() + "…"


# ---------------------------------------------------------------------------
# SVG Sketch Primitives (exact 1080x1920 or 1920x1080 canvas coordinates)
# ---------------------------------------------------------------------------

def svg_gpu(
    cx: float,
    cy: float,
    accent: str = "#f7a015",
    scale: float = 1.0,
    dual: bool = False,
    eyes: bool = False,
    label: str = "",
) -> str:
    w = 360 if dual else 440
    h = 165
    x0 = -w / 2
    y0 = -h / 2
    fans = [-85, 85] if dual else [-130, 0, 130]
    body_fill = COLORS["metalDark"] if dual else COLORS["metalLight"]
    parts = [
        f'<g transform="translate({cx},{cy}) scale({scale})" filter="url(#sb-wobble)">',
        # IO bracket
        f'<rect x="{x0 - 20}" y="{y0 - 16}" width="18" height="{h + 32}" rx="4" fill="#5b5d63" stroke="{COLORS["ink"]}" stroke-width="7"/>',
        # PCIe fingers
        f'<rect x="{x0 + 36}" y="{y0 + h}" width="180" height="18" rx="4" fill="{COLORS["yellow"]}" stroke="{COLORS["ink"]}" stroke-width="6"/>',
        # Shroud
        f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="18" fill="{body_fill}" stroke="{COLORS["ink"]}" stroke-width="8"/>',
    ]
    for i, fx in enumerate(fans):
        ring = accent if (not dual and i == 1) or (dual and i == 0) else COLORS["ink"]
        parts.append(
            f'<circle cx="{fx}" cy="0" r="52" fill="#181a20" stroke="{ring}" stroke-width="7"/>'
        )
        parts.append(f'<circle cx="{fx}" cy="0" r="14" fill="{COLORS["white"]}" stroke="{COLORS["ink"]}" stroke-width="4"/>')
    if eyes:
        parts.append(
            f'<circle cx="-18" cy="-8" r="14" fill="#ffffff" stroke="{COLORS["ink"]}" stroke-width="5"/>'
            f'<circle cx="18" cy="-8" r="14" fill="#ffffff" stroke="{COLORS["ink"]}" stroke-width="5"/>'
            f'<circle cx="-16" cy="-8" r="5" fill="{COLORS["ink"]}"/>'
            f'<circle cx="20" cy="-8" r="5" fill="{COLORS["ink"]}"/>'
            f'<path d="M -18 22 Q 0 38 18 22" fill="none" stroke="{COLORS["ink"]}" stroke-width="6" stroke-linecap="round"/>'
        )
    if label:
        parts.append(
            f'<text x="0" y="{y0 + h + 74}" text-anchor="middle" fill="{COLORS["ink"]}" '
            f'font-family="\'Comic Sans MS\', \'Segoe Print\', cursive" font-size="48" font-weight="700">{esc(truncate(label, 22))}</text>'
        )
    parts.append("</g>")
    return "".join(parts)


def svg_chip(
    cx: float,
    cy: float,
    fill: str = "#7651d6",
    size: float = 240,
    label: str = "CHIP",
    smiling: bool = False,
    radiating: bool = False,
) -> str:
    half = size / 2
    parts = [f'<g transform="translate({cx},{cy})" filter="url(#sb-wobble)">']
    pin_offsets = [-0.62, -0.31, 0.0, 0.31, 0.62]
    for off in pin_offsets:
        p = off * half
        parts.append(
            f'<line x1="{p}" y1="{-half - 26}" x2="{p}" y2="{-half}" stroke="{COLORS["ink"]}" stroke-width="8" stroke-linecap="round"/>'
            f'<line x1="{p}" y1="{half}" x2="{p}" y2="{half + 26}" stroke="{COLORS["ink"]}" stroke-width="8" stroke-linecap="round"/>'
            f'<line x1="{-half - 26}" y1="{p}" x2="{-half}" y2="{p}" stroke="{COLORS["ink"]}" stroke-width="8" stroke-linecap="round"/>'
            f'<line x1="{half}" y1="{p}" x2="{half + 26}" y2="{p}" stroke="{COLORS["ink"]}" stroke-width="8" stroke-linecap="round"/>'
        )
    if radiating:
        for deg in (0, 45, 90, 135, 180, 225, 270, 315):
            parts.append(
                f'<line x1="{half + 38}" y1="0" x2="{half + 70}" y2="0" stroke="{fill}" stroke-width="8" '
                f'stroke-linecap="round" transform="rotate({deg})"/>'
            )
    parts.append(
        f'<rect x="{-half}" y="{-half}" width="{size}" height="{size}" rx="22" '
        f'fill="{fill}" stroke="{COLORS["ink"]}" stroke-width="9"/>'
    )
    text_color = COLORS["ink"] if fill.lower() in ("#d5d7dc", "#d6d4cf", "#faf7f1", "#fbc50f", "#9bd628") else COLORS["white"]
    lbl_y = -18 if smiling else 14
    lbl_txt = truncate(label, 14)
    lbl_fs = max(24, min(int(size * 0.24), int((size * 0.84) / max(1, len(lbl_txt) * 0.62))))
    parts.append(
        f'<text x="0" y="{lbl_y}" text-anchor="middle" fill="{text_color}" '
        f'font-family="\'Comic Sans MS\', \'Segoe Print\', cursive" font-size="{lbl_fs}" font-weight="700">{esc(lbl_txt)}</text>'
    )
    if smiling:
        parts.append(
            f'<circle cx="-30" cy="24" r="11" fill="#ffffff" stroke="{COLORS["ink"]}" stroke-width="5"/>'
            f'<circle cx="30" cy="24" r="11" fill="#ffffff" stroke="{COLORS["ink"]}" stroke-width="5"/>'
            f'<circle cx="-28" cy="24" r="4" fill="{COLORS["ink"]}"/>'
            f'<circle cx="32" cy="24" r="4" fill="{COLORS["ink"]}"/>'
            f'<path d="M -20 54 Q 0 72 20 54" fill="none" stroke="{COLORS["ink"]}" stroke-width="6" stroke-linecap="round"/>'
        )
    parts.append("</g>")
    return "".join(parts)


def svg_banner(text: str, bg: str, cy: float, canvas_w: int, font_size: int = 50) -> str:
    txt = truncate(text.upper(), 34)
    bw = min(canvas_w - 160, max(360, len(txt) * int(font_size * 0.62) + 84))
    bh = font_size + 46
    x = (canvas_w - bw) / 2
    y = cy - bh / 2
    return (
        f'<g filter="url(#sb-wobble)">'
        f'<rect x="{x + 6}" y="{y + 7}" width="{bw}" height="{bh}" rx="12" fill="rgba(22,22,26,0.16)"/>'
        f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="12" fill="{bg}" stroke="{COLORS["ink"]}" stroke-width="7"/>'
        f'<text x="{canvas_w / 2}" y="{cy + font_size * 0.34}" text-anchor="middle" fill="{COLORS["ink"]}" '
        f'font-family="\'Comic Sans MS\', \'Segoe Print\', cursive" font-size="{font_size}" font-weight="700">{esc(txt)}</text>'
        f"</g>"
    )


def svg_stamp(text: str, bg: str, cx: float, cy: float, rot: float = -7, font_size: int = 72) -> str:
    txt = truncate(text.upper(), 18)
    bw = max(280, len(txt) * int(font_size * 0.62) + 80)
    bh = font_size + 46
    return (
        f'<g transform="translate({cx},{cy}) rotate({rot})" filter="url(#sb-wobble)">'
        f'<rect x="{-bw / 2 + 7}" y="{-bh / 2 + 8}" width="{bw}" height="{bh}" rx="12" fill="rgba(22,22,26,0.22)"/>'
        f'<rect x="{-bw / 2}" y="{-bh / 2}" width="{bw}" height="{bh}" rx="12" fill="{bg}" stroke="{COLORS["ink"]}" stroke-width="8"/>'
        f'<text x="0" y="{font_size * 0.34}" text-anchor="middle" fill="{COLORS["white"]}" '
        f'font-family="\'Comic Sans MS\', \'Segoe Print\', cursive" font-size="{font_size}" font-weight="700">{esc(txt)}</text>'
        f"</g>"
    )


def svg_pricetag(text: str, bg: str, x: float, y: float, rot: float = -6) -> str:
    return (
        f'<g transform="translate({x},{y}) rotate({rot})" filter="url(#sb-wobble)">'
        f'<path d="M 40 0 L 220 0 L 220 84 L 40 84 L 8 42 Z" fill="{bg}" stroke="{COLORS["ink"]}" stroke-width="6" stroke-linejoin="round"/>'
        f'<circle cx="40" cy="42" r="8" fill="{COLORS["paper"]}" stroke="{COLORS["ink"]}" stroke-width="5"/>'
        f'<text x="134" y="57" text-anchor="middle" fill="{COLORS["ink"]}" '
        f'font-family="\'Comic Sans MS\', \'Segoe Print\', cursive" font-size="44" font-weight="700">{esc(truncate(text, 10))}</text>'
        f"</g>"
    )


def svg_caption_pill(narration: str, highlight_words: list[str], landscape: bool) -> str:
    words = narration.split()
    snippet = " ".join(words[:10]) + ("…" if len(words) > 10 else "")
    w = 1920 if landscape else 1080
    pill_w = min(w - 180, max(460, len(snippet) * (24 if landscape else 26) + 90))
    pill_h = 84 if landscape else 106
    px = (w - pill_w) / 2
    py = 950 if landscape else 305
    clean_hl = [re.sub(r"[,.;:!?]+$", "", str(x)).strip() for x in highlight_words if str(x).strip()]
    hl_note = f'★ {", ".join(clean_hl[:2])}' if clean_hl else ""
    display = truncate(snippet, 48 if landscape else 32)
    return (
        f'<g>'
        f'<rect x="{px}" y="{py + 6}" width="{pill_w}" height="{pill_h}" rx="18" fill="rgba(22,22,26,0.09)"/>'
        f'<rect x="{px}" y="{py}" width="{pill_w}" height="{pill_h}" rx="18" fill="{COLORS["pillBg"]}" stroke="rgba(22,22,26,0.12)" stroke-width="2"/>'
        f'<text x="{w / 2}" y="{py + pill_h * 0.62}" text-anchor="middle" fill="{COLORS["ink"]}" '
        f'font-family="Inter, system-ui, sans-serif" font-size="{34 if landscape else 36}" font-weight="800">{esc(display)}</text>'
        + (
            f'<rect x="{px + pill_w - 220}" y="{py - 22}" width="210" height="32" rx="8" fill="{COLORS["yellow"]}" stroke="{COLORS["ink"]}" stroke-width="3"/>'
            f'<text x="{px + pill_w - 115}" y="{py - 1}" text-anchor="middle" fill="{COLORS["ink"]}" '
            f'font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="800">{esc(truncate(hl_note, 22))}</text>'
            if clean_hl
            else ""
        )
        + "</g>"
    )


# ---------------------------------------------------------------------------
# Scene Renderers (all 7 built-in + custom)
# ---------------------------------------------------------------------------

def render_scene_svg(scene: dict[str, Any], landscape: bool, show_captions: bool) -> str:
    w, h = (1920, 1080) if landscape else (1080, 1920)
    stype = scene.get("type", "custom")
    props = scene.get("props") or {}
    body: list[str] = []

    if stype == "shelf_hook":
        banner = props.get("bannerText", scene.get("id", "HOOK"))
        bcol = props.get("bannerColor", COLORS["bannerGreen"])
        items = props.get("items") or [{"label": "HERO", "kind": "gpu-triple", "accentColor": COLORS["orange"]}]
        hero = items[-1]
        body.append(svg_banner(banner, bcol, 100 if landscape else 540, w, 50))
        cy = 480 if landscape else 940
        kind = hero.get("kind", "gpu-triple")
        if kind == "chip":
            body.append(svg_chip(w / 2, cy, hero.get("chipFill") or hero.get("accentColor", COLORS["metalLight"]), 260, hero.get("label", "CHIP")))
        else:
            body.append(svg_gpu(w / 2, cy, hero.get("accentColor", COLORS["orange"]), 1.38 if landscape else 1.25, dual=(kind == "gpu-dual"), label=hero.get("label", "")))
        if hero.get("showQuestionMark"):
            body.append(
                f'<text x="{w / 2 + (410 if landscape else 340)}" y="{cy - 40}" fill="{COLORS["orange"]}" '
                f'font-family="\'Comic Sans MS\', cursive" font-size="132" font-weight="700">?</text>'
            )
        if len(items) > 1:
            trail = " → ".join(truncate(it.get("label", ""), 14) for it in items[:5])
            body.append(
                f'<text x="{w / 2}" y="{cy + (250 if landscape else 260)}" text-anchor="middle" fill="{COLORS["inkMuted"]}" '
                f'font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="700">PAN: {esc(trail)}</text>'
            )

    elif stype == "stamp_reveal":
        cy = 480 if landscape else 940
        badge_col = props.get("badgeTopColor", COLORS["red"])
        badge_emoji = props.get("badgeTopEmoji", "⚡")
        body.append(
            f'<g filter="url(#sb-wobble)">'
            f'<rect x="{w / 2 - 140}" y="{cy - 270}" width="280" height="160" rx="12" fill="{badge_col}" stroke="{COLORS["ink"]}" stroke-width="7"/>'
            f'<text x="{w / 2}" y="{cy - 164}" text-anchor="middle" font-size="76">{esc(badge_emoji)}</text>'
            f"</g>"
        )
        kind = props.get("cardKind", "gpu-triple")
        if kind == "chip":
            body.append(svg_chip(w / 2, cy, props.get("accentColor", COLORS["orange"]), 260, props.get("cardLabel", "CHIP")))
        else:
            body.append(svg_gpu(w / 2, cy, props.get("accentColor", COLORS["orange"]), 1.38 if landscape else 1.32, dual=(kind == "gpu-dual"), label=props.get("cardLabel", "")))
        body.append(svg_stamp(props.get("stampText", "STAMP"), props.get("stampColor", COLORS["red"]), w / 2, cy, -7, 74))

    elif stype == "compare_bars":
        top = props.get("topCard") or {"name": "A", "price": "$199", "metricLabel": "A", "metricValue": 40, "barColor": COLORS["orange"], "accentColor": COLORS["orange"], "kind": "gpu-triple"}
        bot = props.get("bottomCard") or {"name": "B", "price": "$999", "metricLabel": "B", "metricValue": 100, "barColor": COLORS["chartGreen"], "accentColor": COLORS["nvidiaGreen"], "kind": "gpu-dual"}
        max_m = max(float(top.get("metricValue", 1) or 1), float(bot.get("metricValue", 1) or 1), 1.0)
        if landscape:
            # Side-by-side cards + VS + wide bars below
            if top.get("kind") == "chip":
                body.append(svg_chip(510, 290, top.get("accentColor", COLORS["orange"]), 210, top.get("name", "A")))
            else:
                body.append(svg_gpu(510, 290, top.get("accentColor", COLORS["orange"]), 0.96, dual=(top.get("kind") == "gpu-dual")))
            body.append(svg_pricetag(top.get("price", ""), top.get("priceColor", COLORS["yellow"]), 620, 125, -6))
            body.append(f'<text x="960" y="315" text-anchor="middle" fill="{COLORS["red"]}" font-family="\'Comic Sans MS\', cursive" font-size="82" font-weight="700" transform="rotate(-6 960 290)">VS</text>')
            if bot.get("kind") == "chip":
                body.append(svg_chip(1410, 290, bot.get("accentColor", COLORS["nvidiaGreen"]), 210, bot.get("name", "B"), smiling=True))
            else:
                body.append(svg_gpu(1410, 290, bot.get("accentColor", COLORS["nvidiaGreen"]), 1.02, dual=(bot.get("kind") == "gpu-dual"), eyes=True))
            body.append(svg_pricetag(bot.get("price", ""), bot.get("priceColor", COLORS["white"]), 1500, 125, 5))
            bars_x, bars_y, max_bw = 200, 565, 1460
        else:
            if top.get("kind") == "chip":
                body.append(svg_chip(540, 710, top.get("accentColor", COLORS["orange"]), 195, top.get("name", "A")))
            else:
                body.append(svg_gpu(540, 710, top.get("accentColor", COLORS["orange"]), 0.95, dual=(top.get("kind") == "gpu-dual")))
            body.append(svg_pricetag(top.get("price", ""), top.get("priceColor", COLORS["yellow"]), 670, 560, -6))
            if bot.get("kind") == "chip":
                body.append(svg_chip(540, 990, bot.get("accentColor", COLORS["nvidiaGreen"]), 200, bot.get("name", "B"), smiling=True))
            else:
                body.append(svg_gpu(540, 990, bot.get("accentColor", COLORS["nvidiaGreen"]), 0.98, dual=(bot.get("kind") == "gpu-dual"), eyes=True))
            body.append(svg_pricetag(bot.get("price", ""), bot.get("priceColor", COLORS["white"]), 670, 845, 5))
            bars_x, bars_y, max_bw = 115, 1225, 830

        for idx, card in enumerate((bot, top)):
            by = bars_y + idx * 140
            bw = max(60, (float(card.get("metricValue", 1) or 1) / max_m) * max_bw)
            body.append(
                f'<text x="{bars_x}" y="{by}" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="40" font-weight="700">{esc(truncate(card.get("metricLabel", card.get("name", "")), 36))}</text>'
                f'<rect x="{bars_x}" y="{by + 16}" width="{bw}" height="48" rx="10" fill="{card.get("barColor", COLORS["chartGreen"])}" stroke="{COLORS["ink"]}" stroke-width="6" filter="url(#sb-wobble)"/>'
            )

    elif stype == "pivot_chip":
        cy = 450 if landscape else 940
        body.append(
            f'<g opacity="0.35" transform="translate({w / 2 + 120},{cy + 160}) rotate(22) scale(0.75)">'
            + svg_gpu(0, 0, props.get("outgoingAccent", COLORS["orange"]), 1.0)
            + "</g>"
        )
        body.append(
            svg_chip(
                w / 2,
                cy,
                props.get("incomingColor", COLORS["purple"]),
                300,
                props.get("incomingLabel", "AI"),
                smiling=True,
                radiating=True,
            )
        )

    elif stype == "curtain_teaser":
        body.append(svg_banner(props.get("titleBadge", "NEXT FLAGSHIP"), props.get("titleBadgeColor", COLORS["yellow"]), 96 if landscape else 560, w, 50))
        # Red stage curtains on left & right
        curtain_top = 0 if landscape else 460
        curtain_h = 840 if landscape else 1040
        for side_x in (20, w - 120):
            for dx in (0, 28, 56, 84):
                body.append(
                    f'<line x1="{side_x + dx}" y1="{curtain_top + 20}" x2="{side_x + dx}" y2="{curtain_top + curtain_h}" '
                    f'stroke="{COLORS["red"]}" stroke-width="20" stroke-linecap="round" filter="url(#sb-wobble)"/>'
                )
        # Shrouded '?' card
        sx, sy = (230, 310) if landscape else (210, 690)
        body.append(
            f'<g transform="translate({sx},{sy})" filter="url(#sb-wobble)">'
            f'<path d="M 55 246 Q 26 140 68 56 Q 180 20 330 22 Q 480 20 592 56 Q 634 140 605 246 Q 460 224 330 242 Q 200 224 55 246 Z" '
            f'fill="{COLORS["white"]}" stroke="{COLORS["ink"]}" stroke-width="8"/>'
            f'<text x="330" y="182" text-anchor="middle" fill="{COLORS["orange"]}" font-family="\'Comic Sans MS\', cursive" font-size="140" font-weight="700">?</text>'
            f"</g>"
        )
        claims = props.get("claims") or []
        cx0, cy0, max_cw = (950, 310, 700) if landscape else (175, 1080, 720)
        for idx, cl in enumerate(claims[:3]):
            yy = cy0 + idx * 145
            cw = max(60, (float(cl.get("widthPct", 50)) / 100.0) * max_cw)
            body.append(
                f'<text x="{cx0}" y="{yy}" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="40" font-weight="700">{esc(truncate(cl.get("label", ""), 28))}</text>'
                f'<rect x="{cx0}" y="{yy + 16}" width="{cw}" height="44" rx="10" fill="{cl.get("color", COLORS["purple"])}" stroke="{COLORS["ink"]}" stroke-width="6" filter="url(#sb-wobble)"/>'
            )
        if props.get("stampText"):
            st_x, st_y = (560, 565) if landscape else (710, 915)
            body.append(svg_stamp(props["stampText"], COLORS["red"], st_x, st_y, -8, 56))

    elif stype == "growth_payoff":
        axis_y = 805 if landscape else 1370
        body.append(
            f'<text x="{180 if landscape else 110}" y="{150 if landscape else 610}" fill="{COLORS["ink"]}" '
            f'font-family="\'Comic Sans MS\', cursive" font-size="96" font-weight="700">{esc(truncate(props.get("heading", "GROWTH"), 16))}</text>'
        )
        # Coins + callout
        coin_x = 200 if landscape else 100
        body.append(
            f'<rect x="{coin_x}" y="{axis_y - 220}" width="280" height="62" rx="8" fill="{COLORS["yellow"]}" stroke="{COLORS["ink"]}" stroke-width="5" filter="url(#sb-wobble)"/>'
            f'<text x="{coin_x + 140}" y="{axis_y - 175}" text-anchor="middle" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="38" font-weight="700">{esc(truncate(props.get("coinLabel", "$1B"), 14))}</text>'
        )
        for ci in range(3):
            ccx = coin_x + 48 + ci * 90
            body.append(
                f'<circle cx="{ccx}" cy="{axis_y - 76}" r="48" fill="{COLORS["gold"]}" stroke="{COLORS["ink"]}" stroke-width="7" filter="url(#sb-wobble)"/>'
                f'<text x="{ccx}" y="{axis_y - 58}" text-anchor="middle" fill="{COLORS["chartGreen"]}" font-family="\'Comic Sans MS\', cursive" font-size="52" font-weight="700">$</text>'
            )
        # Left & right bars
        lx = 840 if landscape else 450
        rx = 1220 if landscape else 670
        bw = 190 if landscape else 160
        rh = 410 if landscape else 560
        body.append(
            f'<rect x="{lx}" y="{axis_y - 115}" width="{bw}" height="115" rx="8" fill="#a9aaa4" stroke="{COLORS["ink"]}" stroke-width="7" filter="url(#sb-wobble)"/>'
            f'<text x="{lx + bw / 2}" y="{axis_y + 52}" text-anchor="middle" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="40" font-weight="700">{esc(truncate(props.get("leftBarLabel", "BEFORE"), 10))}</text>'
            f'<rect x="{rx}" y="{axis_y - rh}" width="{bw}" height="{rh}" rx="8" fill="{COLORS["chartGreen"]}" stroke="{COLORS["ink"]}" stroke-width="7" filter="url(#sb-wobble)"/>'
            f'<text x="{rx + bw / 2}" y="{axis_y + 52}" text-anchor="middle" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="40" font-weight="700">{esc(truncate(props.get("rightBarLabel", "AFTER"), 10))}</text>'
        )
        body.append(svg_gpu(rx + bw / 2, axis_y - rh - 85, props.get("cardAccent", COLORS["orange"]), 0.72))
        pct = props.get("surgePercent", 300)
        px = 735 if landscape else 430
        py = 420 if landscape else 985
        body.append(
            f'<rect x="{px}" y="{py}" width="250" height="98" rx="14" fill="{COLORS["pillBg"]}" stroke="rgba(22,22,26,0.12)" stroke-width="3"/>'
            f'<text x="{px + 125}" y="{py + 70}" text-anchor="middle" fill="{COLORS["chartGreen"]}" font-family="\'Comic Sans MS\', cursive" font-size="68" font-weight="700">+{esc(pct)}%</text>'
        )
        # Black ink chart X-axis (never brown!)
        body.append(
            f'<line x1="0" y1="{axis_y}" x2="{w}" y2="{axis_y}" stroke="{COLORS["ink"]}" stroke-width="9" filter="url(#sb-wobble)"/>'
        )

    elif stype == "outro_cta":
        body.append(svg_banner(props.get("headline", "WANT MORE TECH STORIES?"), COLORS["bannerGreen"], 100 if landscape else 560, w, 48))
        cy = 395 if landscape else 885
        if props.get("cardKind") == "chip":
            body.append(svg_chip(w / 2, cy, props.get("cardAccent", COLORS["orange"]), 230, props.get("cardModel", "TECH")))
        else:
            body.append(svg_gpu(w / 2, cy, props.get("cardAccent", COLORS["orange"]), 1.15 if landscape else 1.22))
        # Red heart
        hx, hy = w / 2 + 230, cy - 120
        body.append(
            f'<g transform="translate({hx},{hy}) rotate(10) scale(0.85)" filter="url(#sb-wobble)">'
            f'<path d="M 70 112 C 30 82 14 58 14 38 C 14 20 28 10 44 10 C 56 10 65 18 70 28 C 75 18 84 10 96 10 C 112 10 126 20 126 38 C 126 58 110 82 70 112 Z" '
            f'fill="{COLORS["red"]}" stroke="{COLORS["ink"]}" stroke-width="8"/>'
            f"</g>"
        )
        # Bold yellow CTA badge (ZERO stickman)
        cta_y = 650 if landscape else 1170
        body.append(svg_banner(props.get("ctaBadge", "FOLLOW · LIKE · COMMENT"), COLORS["yellow"], cta_y, w, 50))
        if props.get("sublabel"):
            body.append(
                f'<text x="{w / 2}" y="{cta_y + 92}" text-anchor="middle" fill="{COLORS["inkMuted"]}" '
                f'font-family="\'Comic Sans MS\', cursive" font-size="38">{esc(truncate(props["sublabel"], 40))}</text>'
            )

    else:
        # Custom scene: render Storyboard Artist's customSvg OR clean annotated wireframe fallback
        custom_svg = sanitize_custom_svg(str(scene.get("customSvg") or ""))
        if props.get("bannerText") and (
            not custom_svg or str(props["bannerText"]).upper() not in custom_svg.upper()
        ):
            body.append(svg_banner(props["bannerText"], props.get("bannerColor", COLORS["yellow"]), 100 if landscape else 550, w, 46))
        if custom_svg:
            body.append(f'<g filter="url(#sb-wobble)">{custom_svg}</g>')
        else:
            bx, by, bw, bh = (220, 200, 1480, 620) if landscape else (120, 620, 840, 680)
            cname = scene.get("customName") or scene.get("id") or "custom_scene"
            summary = truncate(scene.get("visualSummary", "Custom visual diagram"), 90)
            body.append(
                f'<g filter="url(#sb-wobble)">'
                f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="24" fill="{COLORS["white"]}" stroke="{COLORS["ink"]}" stroke-width="7" stroke-dasharray="18 12"/>'
                f'<rect x="{bx + 36}" y="{by + 36}" width="320" height="58" rx="10" fill="{COLORS["purple"]}" stroke="{COLORS["ink"]}" stroke-width="5"/>'
                f'<text x="{bx + 196}" y="{by + 74}" text-anchor="middle" fill="{COLORS["white"]}" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="800">CUSTOM: {esc(truncate(cname, 18))}</text>'
                f'<text x="{w / 2}" y="{by + bh / 2 + 20}" text-anchor="middle" fill="{COLORS["ink"]}" font-family="\'Comic Sans MS\', cursive" font-size="42">{esc(truncate(summary, 42))}</text>'
                f"</g>"
            )

    if show_captions and scene.get("narration"):
        body.append(svg_caption_pill(scene["narration"], scene.get("highlightWords") or [], landscape))

    # Optional safe-zone overlay (toggled via CSS class .safe-zone-layer)
    if landscape:
        safe_overlay = (
            f'<g class="safe-zone-layer" style="display:none">'
            f'<rect x="40" y="45" width="1840" height="835" rx="16" fill="rgba(36,153,63,0.06)" stroke="#24993f" stroke-width="5" stroke-dasharray="16 10"/>'
            f'<rect x="180" y="895" width="1560" height="150" rx="14" fill="rgba(251,197,15,0.12)" stroke="#f7a015" stroke-width="4" stroke-dasharray="12 8"/>'
            f"</g>"
        )
    else:
        safe_overlay = (
            f'<g class="safe-zone-layer" style="display:none">'
            f'<rect x="72" y="280" width="936" height="190" rx="16" fill="rgba(251,197,15,0.12)" stroke="#f7a015" stroke-width="5" stroke-dasharray="12 8"/>'
            f'<rect x="44" y="480" width="992" height="940" rx="16" fill="rgba(36,153,63,0.06)" stroke="#24993f" stroke-width="5" stroke-dasharray="16 10"/>'
            f"</g>"
        )

    pat_id = f'grid-{scene.get("index", 0)}'
    return (
        f'<svg viewBox="0 0 {w} {h}" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">'
        f"<defs>"
        f'<pattern id="{pat_id}" width="80" height="80" patternUnits="userSpaceOnUse" x="20" y="20">'
        f'<path d="M 80 0 L 0 0 0 80" fill="none" stroke="{COLORS["grid"]}" stroke-width="2.5"/>'
        f"</pattern>"
        f"</defs>"
        f'<rect width="{w}" height="{h}" fill="{COLORS["paper"]}"/>'
        f'<rect width="{w}" height="{h}" fill="url(#{pat_id})"/>'
        + "".join(body)
        + safe_overlay
        + "</svg>"
    )


# ---------------------------------------------------------------------------
# HTML Document Assembly
# ---------------------------------------------------------------------------

def render_html(data: dict[str, Any], mode: str = "inline") -> str:
    fmt = str(data.get("format", "16:9")).strip()
    landscape = fmt == "16:9"
    show_captions = data.get("showCaptions", True) is not False
    scenes = data.get("scenes") or []
    version = data.get("version", 1)
    title = data.get("title") or "Visual Storyboard"
    total_dur = sum(float(s.get("durationSec", 0) or 0) for s in scenes)

    cards_html: list[str] = []
    meta_records: list[dict[str, Any]] = []

    for i, sc in enumerate(scenes):
        idx = sc.get("index", i + 1)
        stype = sc.get("type", "custom")
        type_badge = f"custom: {sc.get('customName', 'scene')}" if stype == "custom" else stype
        dur = float(sc.get("durationSec", 4.0) or 4.0)
        svg = render_scene_svg(sc, landscape, show_captions)
        sfx_list = ", ".join(sc.get("sfx") or []) or "—"
        trans = sc.get("transitionIn") or "cut"
        visual_sum = sc.get("visualSummary") or ""
        narration = sc.get("narration") or ""
        hl_words = sc.get("highlightWords") or []

        meta_records.append(
            {
                "index": idx,
                "id": sc.get("id", f"scene_{idx:02d}"),
                "type": type_badge,
                "durationSec": dur,
                "narration": narration,
                "highlightWords": hl_words,
                "visualSummary": visual_sum,
                "transitionIn": trans,
                "sfx": sfx_list,
                "svg": svg,
            }
        )

        if mode == "standalone":
            cards_html.append(
                f'<div class="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden flex flex-col">'
                f'<div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--card-border)] text-xs">'
                f'<span class="font-semibold text-[var(--foreground)]">#{idx} · {esc(sc.get("id", ""))}</span>'
                f'<span class="font-mono px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)]">{esc(type_badge)} · {dur:.1f}s</span>'
                f"</div>"
                f'<div class="w-full" style="aspect-ratio:{"16/9" if landscape else "9/16"};">{svg}</div>'
                f'<div class="p-3 space-y-1.5 text-xs border-t border-[var(--card-border)]">'
                f'<div class="text-[var(--foreground)] font-medium">"{esc(narration)}"</div>'
                f'<div class="text-[var(--muted-foreground)]">{esc(visual_sum)}</div>'
                f'<div class="flex flex-wrap gap-2 pt-1 font-mono text-[var(--muted-foreground)]">'
                f'<span>trans: {esc(trans)}</span><span>·</span><span>sfx: {esc(sfx_list)}</span>'
                f"</div></div></div>"
            )

    body_cls = (
        "bg-transparent text-[var(--foreground)] antialiased p-0 m-0"
        if mode == "inline"
        else "bg-[var(--background)] text-[var(--foreground)] antialiased p-4 m-0"
    )

    grid_cls = (
        "grid gap-4 " + ("grid-cols-1 md:grid-cols-2" if landscape else "grid-cols-2 md:grid-cols-3")
    )

    if mode == "inline":
        stage_box_style = (
            "width:520px;max-width:100%;aspect-ratio:16/9;"
            if landscape
            else "width:220px;height:390px;"
        )
        layout_cls = "flex flex-col gap-3" if landscape else "flex flex-col sm:flex-row gap-4 items-start"
        list_cls = (
            "flex gap-1.5 overflow-x-auto pb-1"
            if landscape
            else "space-y-1 max-h-[195px] overflow-y-auto pr-0.5"
        )
        nav_controls = (
            '<div class="inline-flex items-center gap-1">'
            '<button id="prevBtn" type="button" class="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] font-medium">◀ Prev</button>'
            f'<span id="counter" class="font-mono px-1.5 text-[var(--muted-foreground)]">1 / {max(1, len(scenes))}</span>'
            '<button id="nextBtn" type="button" class="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] font-medium">Next ▶</button>'
            "</div>"
        )
        content_area = f"""
    <div class="{layout_cls}">
      <div class="shrink-0 rounded-xl overflow-hidden border border-[var(--border)] shadow-sm" style="{stage_box_style}">
        <div id="stage" class="w-full h-full"></div>
      </div>

      <div class="flex-1 min-w-0 space-y-2.5 text-xs">
        <div id="sceneList" class="{list_cls}"></div>
        <div class="pt-2 border-t border-[var(--card-border)] space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span id="ins-title" class="text-sm font-semibold text-[var(--foreground)]"></span>
            <span id="ins-meta" class="font-mono text-[var(--muted-foreground)]"></span>
          </div>
          <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)]">
            <div id="ins-narration" class="text-sm font-medium text-[var(--foreground)] leading-snug"></div>
            <div id="ins-hl" class="mt-1 font-mono text-[var(--muted-foreground)]"></div>
          </div>
          <div>
            <span class="font-semibold text-[var(--foreground)]">Visual: </span>
            <span id="ins-visual" class="text-[var(--muted-foreground)]"></span>
          </div>
        </div>
      </div>
    </div>
"""
    else:
        nav_controls = ""
        content_area = f'<div class="{grid_cls}">{"".join(cards_html)}</div>'

    meta_json = json.dumps(meta_records, ensure_ascii=False).replace("</", "<\\/")
    is_land_js = "true" if landscape else "false"
    is_inline_js = "true" if mode == "inline" else "false"

    return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>{esc(title)} — Storyboard v{version}</title>
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
</head>
<body class="{body_cls}">
  <svg width="0" height="0" style="position:absolute;pointer-events:none">
    <defs>
      <filter id="sb-wobble" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>

  <div class="py-1.5 space-y-2.5">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--card-border)] text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-semibold text-[var(--foreground)]">{esc(title)}</span>
        <span class="font-mono px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)]">v{version} · {esc(fmt)} · {len(scenes)} scenes · ~{total_dur:.1f}s</span>
        <span class="text-[var(--muted-foreground)]">{"Caption ON" if show_captions else "Caption OFF"}</span>
      </div>
      <div class="flex items-center gap-3">
        <label class="inline-flex items-center gap-1.5 cursor-pointer select-none text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
          <input id="toggleSafe" type="checkbox" class="accent-[var(--primary)]" />
          <span>Safe Zone</span>
        </label>
        {nav_controls}
      </div>
    </div>

    {content_area}
  </div>

  <script>
    const SCENES = {meta_json};
    const IS_LANDSCAPE = {is_land_js};
    const IS_INLINE = {is_inline_js};
    const safeCb = document.getElementById("toggleSafe");
    let active = 0;

    function syncSafeOverlay() {{
      document.querySelectorAll(".safe-zone-layer").forEach((el) => {{
        el.style.display = safeCb.checked ? "inline" : "none";
      }});
    }}
    safeCb.addEventListener("change", syncSafeOverlay);

    if (IS_INLINE && SCENES.length) {{
      const list = document.getElementById("sceneList");
      const stage = document.getElementById("stage");
      SCENES.forEach((sc, i) => {{
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = IS_LANDSCAPE
          ? "sb-item shrink-0 px-2.5 py-1 rounded-lg border text-left transition-all border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]"
          : "sb-item w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]";
        btn.innerHTML = IS_LANDSCAPE
          ? `<span class="font-semibold text-[var(--foreground)]">#${{sc.index}}</span> <span class="font-mono text-[var(--muted-foreground)]">${{sc.type}}</span> <span class="font-mono text-[var(--muted-foreground)]">${{sc.durationSec.toFixed(1)}}s</span>`
          : `<div class="flex items-center gap-2 min-w-0"><span class="font-semibold text-[var(--foreground)] shrink-0">#${{sc.index}}</span><span class="font-mono text-[var(--muted-foreground)] truncate">${{sc.type}}</span></div><span class="font-mono text-[var(--muted-foreground)] shrink-0">${{sc.durationSec.toFixed(1)}}s</span>`;
        btn.addEventListener("click", () => selectScene(i));
        list.appendChild(btn);
      }});

      function selectScene(i) {{
        active = (i + SCENES.length) % SCENES.length;
        const sc = SCENES[active];
        stage.innerHTML = sc.svg;
        syncSafeOverlay();
        document.querySelectorAll(".sb-item").forEach((el, j) => {{
          el.style.borderColor = j === active ? "var(--primary)" : "var(--border)";
          el.style.backgroundColor = j === active ? "var(--secondary)" : "var(--card)";
        }});
        document.getElementById("counter").textContent = `${{active + 1}} / ${{SCENES.length}}`;
        document.getElementById("ins-title").textContent = `#${{sc.index}} · ${{sc.id}}`;
        document.getElementById("ins-meta").textContent = `${{sc.type}} · ${{sc.durationSec.toFixed(1)}}s · ${{sc.transitionIn}} · sfx: ${{sc.sfx}}`;
        document.getElementById("ins-narration").textContent = `"${{sc.narration}}"`;
        const hl = sc.highlightWords && sc.highlightWords.length ? "Highlight: " + sc.highlightWords.join(", ") : "";
        document.getElementById("ins-hl").textContent = hl;
        document.getElementById("ins-visual").textContent = sc.visualSummary;
      }}

      document.getElementById("prevBtn").addEventListener("click", () => selectScene(active - 1));
      document.getElementById("nextBtn").addEventListener("click", () => selectScene(active + 1));
      window.addEventListener("keydown", (e) => {{
        if (e.key === "ArrowLeft") selectScene(active - 1);
        if (e.key === "ArrowRight") selectScene(active + 1);
      }});
      selectScene(0);
    }}
  </script>
</body>
</html>
"""


def render_markdown_table(data: dict[str, Any]) -> str:
    lines = [
        "| # & Scene ID | Tipe Scene | Est. Durasi | Narasi / Caption | Visual & Properti | Transisi & SFX |",
        "|---|---|---|---|---|---|",
    ]
    for i, sc in enumerate(data.get("scenes") or [], 1):
        idx = sc.get("index", i)
        sid = sc.get("id", f"scene_{idx:02d}")
        stype = sc.get("type", "custom")
        tlabel = f"`custom: {sc.get('customName', 'scene')}`" if stype == "custom" else f"`{stype}`"
        dur = f"~{float(sc.get('durationSec', 4.0) or 4.0):.1f}s"
        nar = str(sc.get("narration", "")).replace("|", "\\|")
        vis = str(sc.get("visualSummary", "")).replace("|", "\\|")
        sfx = ", ".join(sc.get("sfx") or []) or "—"
        trans = sc.get("transitionIn") or "cut"
        lines.append(f"| **{idx}** (`{sid}`) | {tlabel} | {dur} | {nar} | {vis} | `{trans}` · {sfx} |")
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser(description="Render Storyboard Artist JSON into interactive HTML/SVG board.")
    ap.add_argument("--input", required=True, help="Path to storyboard.json")
    ap.add_argument("--output", required=True, help="Path to write storyboard.html")
    ap.add_argument("--mode", choices=["inline", "standalone"], default="inline")
    ap.add_argument("--print-markdown", action="store_true", help="Also print Markdown summary table to stdout")
    args = ap.parse_args()

    data = json.loads(Path(args.input).read_text(encoding="utf-8"))
    html_out = render_html(data, mode=args.mode)
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html_out, encoding="utf-8")
    print(f"STORYBOARD HTML -> {out_path} ({len(data.get('scenes') or [])} scenes, mode={args.mode})")
    if args.print_markdown:
        print("\n" + render_markdown_table(data))


if __name__ == "__main__":
    main()
