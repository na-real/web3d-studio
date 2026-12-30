---
name: web3d-upgrade
description: Transform a basic HTML/CSS/JS, React, or Next.js website into an Awwwards-caliber 3D animated experience using the web3d-studio MCP server. Use when the user asks to upgrade a website to 3D, add Three.js/WebGL scenes, or add designer-grade scroll choreography and micro-interactions.
---

# Web3D Upgrade Workflow

Use the `web3d-studio` MCP server tools in sequence to transform any basic website into a cohesive 3D experience:

1. **Analyze the target site**: Call `analyze_website` with `projectPath` (or `htmlContent`) to detect the framework, page sections, and recommended preset (`obsidian-glass`, `iridescent-studio`, `editorial-kinetic`, or `cyber-neon`).
2. **Inspect the design system**: Call `get_design_system` for the chosen preset to align typography, surface glassmorphism, lighting, and easing curves.
3. **Generate or scaffold**:
   - For a full non-destructive HTML/CSS/JS upgrade or fresh showcase, call `scaffold_3d_website` with `sourceHtmlPath` (optional), `outputDir`, `preset`, and `centerpiece` (`liquid-glass-blob`, `morphing-torus`, `floating-crystal-lattice`, or `particle-constellation`).
   - For React/Next.js or custom integration, call `generate_3d_scene` and `upgrade_ui_choreography` separately and wire them into the app's layout/components.
4. **Audit before finishing**: Call `audit_3d_performance` on `outputDir` / `projectPath` and fix any reported DPR, disposal, or `prefers-reduced-motion` issues.
5. **Preview**: If the user wants to see it live in the browser, start a local static server and delegate opening it to the `browser` subagent.
