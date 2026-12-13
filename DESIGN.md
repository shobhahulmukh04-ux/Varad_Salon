# Design direction — Varad Salon

## Design read
A multi-page website for people in Mahalunge / Pune choosing a unisex salon, designed to get them to **book on Luzo or walk in**, using an **editorial "mirror room"** direction grounded in the salon's real interior: arched mirrors, camel leather, brass-footed stations, graphite geometric wall, warm LED edge-light.

## Goal and audience
- Subject: Varad Salon, unisex salon, ₹₹, Shop no 09, Hillside 1, Godrej Properties, Mahalunge, Pune 411045. 5 branches. 10:00 AM–9:00 PM. Products: Kerastase, Kanpeki, Skeyndor. AC, cards accepted. 4.7 from 27 verified Luzo ratings.
- Audience: residents of Mahalunge/Baner/Balewadi side of Pune, mostly on phones, comparing salons; brides and their families; men looking for grooming.
- Single job: **Book on Luzo** (primary), **Get directions** (secondary).
- Real assets: 5 listing photos (680px wide originals → 2× Lanczos + sharpen + grain; used inside arch frames, never full-bleed hero), rating distribution (21×5★, 4×4★, 2×3★).
- Missing (not invented, omitted or linked out): phone/WhatsApp, Instagram, other 4 branch addresses, prices, review text, bridal/men's portfolio photos, stylist names, logo, per-weekday hours.

## Dials
- Design variance: 7/10 — arch motif breaks the grid; asymmetric hero.
- Motion intensity: 6/10 — one idea (the mirror "opens"), everything else restrained; reduced-motion safe.
- Visual density: 3/10 — spacious, one idea per screen.

## Visual system
- **Color** (tokens in `src/styles/tokens.css`): linen `#F1EBE1` canvas · oat `#E6DCCD` surface · graphite `#1D1C1B` ink/dark sections · text-2 `#5B544B` · cognac `#8A5A34` (text accent, AA on linen) · camel `#A9794F` (decorative) · brass `#C29A5E` (lines/accents on graphite). Palette sampled from the salon photos.
- **Typography**: Display = Bodoni Moda variable (high-contrast Didone, opsz axis; echoes Era Residence / Magical Reflections display serifs). Body/UI = Hanken Grotesk variable. Labels are sentence-case body face, no tracked caps (Hallmark floor). No single italic word inside roman headings. Scale: hero `clamp(2.6rem,5.2vw,5.6rem)`, wordmark `~24vw`, section h2 `clamp(2.2rem,4.6vw,4.4rem)`, body 1.0625rem/1.65.
- **Layout**: 12-col grid, container max 1440, gutters `clamp(20px,4vw,64px)`, section rhythm `clamp(88px,12vw,180px)`, hairline brass dividers instead of cards, radius: arches (`999px 999px 0 0`), buttons pill, everything else 2px.
- **Signature — the Mirror Wall**: photos live in arch frames like the salon's mirrors. Hero arch holds a parallax photo and *opens* on scroll; the 11 service categories are 11 arches on a wall whose brass edge lights up under the pointer (LED-strip reflection). Recognisable with the logo hidden.
- **Imagery & motion**: real photos only. Motion idea: "the mirror opens" — hero arch expands, content reveals through arch clip-path; words of the intro light up on scroll; room-tour pins and cross-fades four photos. Preloader = brass arch outline drawing itself (once per session, ≤1.4 s, skipped under reduced motion). Cross-document View Transitions between pages. Lenis smooth scroll (off for reduced motion).
- **Image plan**: 0 generated images (generated imagery would be a fake salon). 5 real photos × (wide, tall) + OG crop. Brass line-art SVG arches for bridal / men's pages.

## Content structure
Pages: Home · Services · Bridal & Makeup · Men's Grooming · Gallery · About & Branches · Reviews · Visit & Contact (+404 falls back to Home).
Home: hero (arch + wordmark) → intro statement → Mirror Wall (11 services) → Room tour (pinned) → Bridal / Men's doors → Products used → Reviews → Visit & Book band.

## Reference evidence (captured 2026-12-14; REA + Playwright; see docs/design-brief.md)
Observed: era-residence.com (Barba+GSAP+ScrollTrigger+SplitText+Lenis; 173px display Didone at 87.5% leading −0.024em; script overlay; off-white `#F3F3EC` + navy `#17233B`; arch SVG preloader), meermohsin.me (Lenis, script-font counter preloader, custom cursor, canvas 3D), oryzo.ai (Rive, warm dark `#100904` + cream `#FFEDD7` + orange, 16-col grid, intro "construction" animation, custom cursor), magische-spiegelungen.de (condensed Didone over full-bleed photo, pill CTA, minimal chrome), scrolltide.co / thinkingods.com / mobbin.com (galleries: scroll-driven heroes, filters, dark UI). pasqua.it timed out (heavy WebGL) and heronaiapp.com is behind a Cloudflare challenge → **low confidence / not captured**.
Carry across: oversized high-contrast serif with tight leading; one preloader moment that draws the brand shape; scroll-linked reveal through a window; restrained palette of 2 + 1 accent; very few UI chrome elements; persistent single CTA.
Leave behind: their imagery, copy, claims, WebGL weight, custom 3D, cookie modals.
