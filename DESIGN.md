# EVIDENCE — Forensic Intelligence Dashboard

## Purpose & Tone
Intelligence-agency command tool for law enforcement investigators. Clinical, high-contrast, data-forward. Every element serves function. No decoration.

## Differentiation
Canvas-based suspect relationship graph with animated neon nodes & glowing connections. Tabbed investigation interface (Timeline / Suspect Graph / OCR Analysis / Suspicion Scores). Persistent evidence sidebar. Contradiction alerts embedded in timeline.

## Palette & Accent Usage
Dark cyberpunk system (OKLCH tokens in index.css). Cyan #00e5ff highlights connections & interactive states. Red #ff3b6b alerts & contradictions. Gold #f0b400 important data points. Muted #6a8099 secondary text. Sparingly applied; background dominates.

| Token | OKLCH Value | Usage |
|-------|-------------|-------|
| background | 0.07 0.01 250 | Primary dark surface |
| card | 0.1 0.015 240 | Glass panels, nested content |
| foreground | 0.91 0.01 240 | Primary text |
| accent (cyan) | Dynamic | Graph nodes, active states, highlights |
| destructive (red) | 0.55 0.22 15 | Alerts, contradictions, errors |
| muted (gold) | 0.45 0.04 230 | Secondary text, muted states |

## Typography
- Display: Bebas Neue (headings, case titles, section labels)
- Body: Inter 400/500/600/700 (body text, descriptions, metadata)
- Mono: Share Tech Mono (timestamps, data fields, evidence IDs)

## Structural Zones
| Zone | Background | Border | Elevation | Notes |
|------|------------|--------|-----------|-------|
| Sidebar (left, fixed) | #030508 (primary) | Glass border (cyan 0.1) | Depth 1 | Case list, upload panel, persistent |
| Header | #0c1420 (secondary) | Border-bottom (1px cyan 0.15) | Depth 2 | Case metadata, classification badges |
| Main content tabs | #030508 (primary) | None | Depth 0 | Full-width, glass panels within |
| Glass panels | rgba(12,20,32,0.6) blur(12px) | Glass border (cyan 0.1) | Depth 2 | Tab content, timeline cards, graph legend |
| No footer | N/A | N/A | N/A | Tool UI, no marketing section |

## Shape Language
- Border-radius: 0.625rem (lg, default for cards) / 0.325rem (sm, secondary elements) / 0 (minimal)
- Glassmorphism: backdrop-filter blur(12px), border 1px cyan 0.1, bg rgba(12,20,32,0.6)
- Neon glow shadows: 0 0 20px rgba(0,229,255,0.4), inset 0 0 20px rgba(0,229,255,0.03)
- Scanlines: 2px transparent / 2px rgba(0,0,0,0.15) repeating overlay on glass

## Motion & Animation
- Scroll-triggered reveals: fade-up + stagger for list items (Timeline events, Suspicion bars)
- Counter animations: 0.6s ease-out for stat numbers (evidence processed, contradictions)
- Graph nodes: animated physics at 60fps, GPU-optimized (transform + opacity only)
- Hover states: slight scale (1.02), glow intensifies, border brightens
- Tab transitions: fade 0.2s, content slides in 0.3s cubic-bezier(0.4, 0, 0.2, 1)
- Glitch/flicker: 6s infinite on hover (optional accent)

## Component Patterns
- Sidebar: Glass-bordered list container, item hover = scale + glow, create case = CTA button (cyan, neon-glow)
- Evidence upload: Drag-drop zone, glass border dashed cyan, file list with type icons
- Timeline: Vertical event feed, each card = glass panel, contradiction alerts = red glow, icon + timestamp + description
- Suspect graph: Canvas element, nodes = neon circles (cyan/red based on suspicion), connections = glowing cyan lines, hover tooltip
- OCR panel: Side-by-side layout, left = glass text panel, right = entity tokens (colored pills: Person cyan, Location gold, Time red, Contact green)
- Suspicion bars: Animated score bars per suspect, glow intensity = suspicion %, risk label (Low/Medium/High/Critical)

## Layout Approach
- Sidebar (fixed left, ~280px): Dark primary, glass panels, scrollable case list
- Header (fixed top, ~64px): Dark secondary, minimal, case metadata + status selector
- Main area (remaining): Dark primary, fullscreen tabs, glass panels within
- Responsive: Sidebar collapses to hamburger on mobile (< 768px), main area full-width

## Performance Constraints
- Canvas graph: GPU-optimized with transform + opacity only (no dom mutations during animation)
- Target: 60fps on modern devices
- Lazy load: Canvas graph only when Suspect Graph tab active
- No full-page animations, only targeted reveals

## Aesthetic
Premium intelligence-agency command dashboard. Cyberpunk meets forensic precision. Neon accents on dark substrate. High-contrast text. Minimal decoration. High-fidelity data visualization. Every pixel serves the investigation.
