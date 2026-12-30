# Web3D Studio

An **Antigravity plugin** and **Model Context Protocol (MCP) server** that transforms basic websites into Awwwards-caliber 3D animated experiences using Three.js, procedural studio lighting (`PMREMGenerator` + `RoomEnvironment`), scroll choreography, and tactile DOM micro-interactions.

## Features

- **Zero-dependency Node.js MCP Server**: Instant startup over stdio JSON-RPC 2.0 with no external runtime dependencies.
- **6 Specialized MCP Tools**: Website analysis, curated 3D design systems, Three.js scene generation, DOM choreography, full-site scaffolding, and 3D performance/accessibility auditing.
- **Designer-Grade Lighting & Materials**: Procedural `PMREMGenerator` + `RoomEnvironment` studio reflections, `ACESFilmicToneMapping`, and PBR `MeshPhysicalMaterial` recipes (zero broken external HDRI URLs).
- **60fps & Accessible by Default**: Clamped `devicePixelRatio` (`<= 2`), exponential pointer damping, clean WebGL disposal, and `prefers-reduced-motion` support.
- **Cross-Platform**: Installers for Windows 11 (PowerShell), Linux, and macOS (Bash).

## Architecture

```mermaid
flowchart LR
  User["User / Basic Website"] --> AGY["Antigravity Agent + web3d-upgrade Skill"]
  AGY -->|JSON-RPC 2.0 over stdio| MCP["Web3D Studio MCP Server (mcp-server/index.mjs)"]
  MCP --> Analyze["analyze_website"]
  MCP --> Design["get_design_system"]
  MCP --> Scene["generate_3d_scene"]
  MCP --> Choreo["upgrade_ui_choreography"]
  MCP --> Scaffold["scaffold_3d_website"]
  MCP --> Audit["audit_3d_performance"]
  Scaffold --> Output["index.html + web3d.css + web3d-scene.js + web3d-choreography.js"]
```

## Prerequisites

- **Node.js >= 18.0.0** and **npm**
- **Antigravity** (for plugin integration) or any MCP-compatible client

## Installation

### Windows 11 (PowerShell)

```powershell
git clone https://github.com/na-real/web3d-studio.git
cd web3d-studio
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

This backs up any existing `web3d-studio` plugin, creates a Windows directory junction from `%USERPROFILE%\.gemini\config\plugins\web3d-studio` to the repository, and generates a local `mcp_config.json`.

### Linux

```bash
git clone https://github.com/na-real/web3d-studio.git
cd web3d-studio
chmod +x ./scripts/install.sh
./scripts/install.sh
```

### macOS

```bash
git clone https://github.com/na-real/web3d-studio.git
cd web3d-studio
chmod +x ./scripts/install.sh
./scripts/install.sh
```

### npm Installation

```bash
npm install -g web3d-studio
# Or run directly via npx:
npx web3d-studio-mcp
```

## Antigravity Configuration

If configuring manually, copy `mcp_config.example.json` to `mcp_config.json` and replace `<PATH_TO_WEB3D_STUDIO>` with the absolute path to your cloned repository:

```json
{
  "mcpServers": {
    "web3d-studio": {
      "command": "node",
      "args": [
        "<PATH_TO_WEB3D_STUDIO>/mcp-server/index.mjs"
      ]
    }
  }
}
```

## MCP Tools Reference

| Tool | Purpose |
| :--- | :--- |
| `analyze_website` | Scans a project directory or HTML string, detects framework/sections, and returns a 3D Upgrade Blueprint. |
| `get_design_system` | Returns curated 3D PBR material, 3-point lighting, and motion easing presets. |
| `generate_3d_scene` | Generates a self-contained Three.js scene with procedural studio lighting, pointer parallax, and scroll choreography. |
| `upgrade_ui_choreography` | Generates 3D perspective tilt cards with specular glare, magnetic buttons, and masked kinetic text reveals. |
| `scaffold_3d_website` | Non-destructively upgrades an existing `index.html` or scaffolds a complete 3D showcase in `outputDir`. |
| `audit_3d_performance` | Audits a 3D project for unclamped `devicePixelRatio`, missing `.dispose()` cleanup, and missing `prefers-reduced-motion` checks. |

### Tool Input Examples

```json
// analyze_website
{ "projectPath": "/path/to/my-site" }

// get_design_system
{ "preset": "obsidian-glass" }

// generate_3d_scene
{ "preset": "iridescent-studio", "centerpiece": "liquid-glass-blob", "framework": "vanilla-esm" }

// upgrade_ui_choreography
{ "preset": "editorial-kinetic", "includeMagneticCursor": true, "includeTiltCards": true, "includeSplitText": true }

// scaffold_3d_website
{ "sourceHtmlPath": "/path/to/index.html", "outputDir": "/path/to/output", "preset": "cyber-neon", "centerpiece": "floating-crystal-lattice" }

// audit_3d_performance
{ "projectPath": "/path/to/output" }
```

## Design Presets

- **`obsidian-glass`**: Apple Pro / Linear dark luxury — refractive physical glass, `#6366f1` & `#22d3ee` rim lighting.
- **`iridescent-studio`**: Lusion / Active Theory holographic — high-iridescence physical material with `#f472b6` & `#38bdf8` lighting.
- **`editorial-kinetic`**: Swiss brutalism — warm light canvas (`#f4f3ef`), brushed dark metal, `#ff3b00` accent.
- **`cyber-neon`**: Futuristic spatial UI — deep slate canvas, `#00f5d4` & `#7b2cbf` neon rim lighting.

## Development & Testing

```bash
# Run the stdio MCP integration test suite
node --test ./tests/mcp.test.mjs

# Verify npm tarball contents
npm pack --dry-run
```

## Troubleshooting

- **Plugin not appearing in Antigravity**: Verify `~/.gemini/config/plugins/web3d-studio/plugin.json` exists and has no `name` collision with another plugin.
- **MCP server fails to start**: Ensure Node.js `>= 18` is on your `PATH` and `mcp_config.json` points to `mcp-server/index.mjs`.
- **Windows `npm test` shell error**: If `ComSpec` or `npm_config_script_shell` is overridden, run `node --test ./tests/mcp.test.mjs` directly.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
