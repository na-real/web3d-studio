# Contributing to Web3D Studio

Thank you for contributing to **Web3D Studio**!

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/na-real/web3d-studio.git
   cd web3d-studio
   ```
2. Ensure you have **Node.js >= 18** installed.
3. Run the MCP integration test suite:
   ```bash
   npm test
   ```

## Guidelines

- **Zero stdout noise in MCP server**: `mcp-server/index.mjs` communicates over stdio JSON-RPC 2.0. Never write `console.log` or diagnostic output to `stdout`; use `console.error` (`stderr`) if diagnostics are needed.
- **No personal paths or secrets**: Keep `mcp_config.json` gitignored and use `mcp_config.example.json` for documentation.
- **Performance & accessibility**: Generated Three.js scenes must clamp `devicePixelRatio` (`<= 2`), dispose WebGL resources, and respect `prefers-reduced-motion`.
- **Tests required**: Every new MCP tool or preset must be covered by `tests/mcp.test.mjs`.

## Pull Request Checklist

- [ ] `npm test` passes with zero failures.
- [ ] `npm pack --dry-run` contains no unintended or sensitive files.
- [ ] Documentation (`README.md` / `skills/web3d-upgrade/SKILL.md`) is updated if tool schemas changed.
