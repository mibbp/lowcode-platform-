---
name: Frontend Design
description: A set of high-level instructions and patterns for creating premium, state-of-the-art web interfaces using modern aesthetics (Glassmorphism, Bento, etc).
---

# Frontend Design Guidelines

Use these principles to create interfaces that feel premium and eliminate "AI-generated" visual footprints.

## Core Philosophical Principles
1. **Rich Aesthetics**: The user should be wowed. Use curated, harmonious color palettes (HSL/OKLCH) instead of browser defaults.
2. **Visual Hierarchy**: Use spacing, font weights, and subtle depth (shadows/blur) to guide focus. Avoid "flat" everything.
3. **Responsive & Alive**: Every interactive element should have a feedback state (hover, active, transition).
4. **No Placeholders**: Never use generic placeholders. Use `generate_image` or actual relevant icons.

## Design Systems

### Glassmorphism (2026 Trend)
- **Background**: Use vibrant, multi-layered gradients (mesh gradients).
- **Cards**: `background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2);`.
- **Contrast**: Ensure text readability by checking contrast over blurred backgrounds.

### Bento Grid
- **Layout**: Use a "Bento Box" structure where components are grouped into rounded rectangular tiles of varying sizes.
- **Radii**: High corner radius (typically 1.5rem to 2rem / 24px to 32px) for cards.
- **Spacing**: Generous gaps (`gap: 1.5rem;`) and padding.

## Implementation Workflow
1. **Foundation**: Build/Update `global.css` with semantic tokens (colors, spacing, shadows).
2. **Components**: Use React/HTML structure that supports the visual intent.
3. **Refinement**: Review transitions and micro-animations using CSS `transition` or Framer Motion properties.

## Styling Best Practices
- **Typography**: Prefer modern Google Fonts like `Inter`, `Manrope`, or `Outfit`.
- **CSS Variables**: Use variables for everything to ensure consistency across pages.
- **Dark Mode**: Design with dark mode as a first-class citizen using translucent layers.
