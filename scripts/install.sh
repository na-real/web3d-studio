#!/usr/bin/env bash
set -euo pipefail

# Web3D Studio installer for Linux & macOS
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Error: Node.js (>= 18) and npm are required." >&2
  exit 1
fi

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Error: Node.js >= 18 is required (found $(node --version))." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SERVER_ENTRY="$REPO_ROOT/mcp-server/index.mjs"

if [ ! -f "$SERVER_ENTRY" ]; then
  echo "Error: MCP server entrypoint not found at $SERVER_ENTRY" >&2
  exit 1
fi

PLUGINS_DIR="$HOME/.gemini/config/plugins"
TARGET_PLUGIN="$PLUGINS_DIR/web3d-studio"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_PATH="$HOME/.gemini/config/web3d-studio.backup-$TIMESTAMP"

mkdir -p "$PLUGINS_DIR"

if [ -L "$TARGET_PLUGIN" ]; then
  rm "$TARGET_PLUGIN"
elif [ -d "$TARGET_PLUGIN" ]; then
  echo "Backing up existing plugin to $BACKUP_PATH..."
  cp -R "$TARGET_PLUGIN" "$BACKUP_PATH"
  rm -rf "$TARGET_PLUGIN"
fi

cat > "$REPO_ROOT/mcp_config.json" <<EOF
{
  "mcpServers": {
    "web3d-studio": {
      "command": "node",
      "args": [
        "$SERVER_ENTRY"
      ]
    }
  }
}
EOF

ln -s "$REPO_ROOT" "$TARGET_PLUGIN"
echo "Linked $TARGET_PLUGIN -> $REPO_ROOT"
echo ""
echo "Rollback instructions:"
echo "  rm \"$TARGET_PLUGIN\""
if [ -d "$BACKUP_PATH" ]; then
  echo "  cp -R \"$BACKUP_PATH\" \"$TARGET_PLUGIN\""
fi
