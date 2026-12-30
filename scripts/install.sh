#!/usr/bin/env bash
set -euo pipefail

# Safe, staged installer for Web3D Studio on Linux & macOS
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

PLUGINS_DIR="${PLUGINS_DIR:-$HOME/.gemini/config/plugins}"
mkdir -p "$PLUGINS_DIR"
PLUGINS_DIR="$(cd "$PLUGINS_DIR" && pwd)"
TARGET_PLUGIN="$PLUGINS_DIR/web3d-studio"
BACKUP_PARENT="$(dirname "$PLUGINS_DIR")"
UNIQUE_SUFFIX="$(date +%Y%m%d-%H%M%S)-$$-$RANDOM"
BACKUP_PATH="$BACKUP_PARENT/web3d-studio.backup-$UNIQUE_SUFFIX"
STAGE_DIR="$BACKUP_PARENT/web3d-studio.stage-$UNIQUE_SUFFIX"

cleanup_stage() {
  if [ -n "${STAGE_DIR:-}" ] && [ -d "$STAGE_DIR" ]; then
    rm -rf "$STAGE_DIR"
  fi
}
trap cleanup_stage EXIT

# 1. Stage complete new installation before touching any existing plugin
mkdir -p "$STAGE_DIR"
for item in plugin.json README.md LICENSE assets mcp-server rules skills; do
  if [ -e "$REPO_ROOT/$item" ]; then
    if ! cp -R "$REPO_ROOT/$item" "$STAGE_DIR/$item"; then
      cleanup_stage
      echo "Error: Failed to stage $item" >&2
      exit 1
    fi
  fi
done

cat > "$STAGE_DIR/mcp_config.json" <<'EOF'
{
  "mcpServers": {
    "web3d-studio": {
      "command": "node",
      "args": [
        "mcp-server/index.mjs"
      ]
    }
  }
}
EOF

if [ ! -f "$STAGE_DIR/mcp-server/index.mjs" ]; then
  cleanup_stage
  echo "Error: Staged MCP server entrypoint missing." >&2
  exit 1
fi

# 2. Move existing real directory to a unique backup (or unlink symlink safely)
BACKED_UP=0
HAD_SYMLINK=0
PREV_SYMLINK_TARGET=""
if [ -L "$TARGET_PLUGIN" ]; then
  PREV_SYMLINK_TARGET="$(readlink "$TARGET_PLUGIN")" || true
  if [ -z "$PREV_SYMLINK_TARGET" ]; then
    cleanup_stage
    echo "Error: Existing symlink at $TARGET_PLUGIN has no readable target; aborting safely." >&2
    exit 1
  fi
  echo "Removing existing symlink at $TARGET_PLUGIN (target '$PREV_SYMLINK_TARGET' preserved)..."
  if ! rm "$TARGET_PLUGIN"; then
    cleanup_stage
    echo "Error: Failed to remove existing symlink $TARGET_PLUGIN" >&2
    exit 1
  fi
  HAD_SYMLINK=1
elif [ -d "$TARGET_PLUGIN" ]; then
  echo "Moving existing plugin to backup $BACKUP_PATH..."
  if ! mv "$TARGET_PLUGIN" "$BACKUP_PATH"; then
    cleanup_stage
    echo "Error: Failed to back up existing plugin to $BACKUP_PATH" >&2
    exit 1
  fi
  BACKED_UP=1
fi

# 3. Move staged installation into target, with automatic rollback on failure
if ! mv "$STAGE_DIR" "$TARGET_PLUGIN"; then
  echo "Error: Failed to move staged installation to $TARGET_PLUGIN. Attempting rollback..." >&2
  cleanup_stage
  if [ "$BACKED_UP" -eq 1 ] && [ -d "$BACKUP_PATH" ] && [ ! -e "$TARGET_PLUGIN" ]; then
    if mv "$BACKUP_PATH" "$TARGET_PLUGIN"; then
      echo "Rollback succeeded: restored previous installation from $BACKUP_PATH." >&2
    else
      echo "CRITICAL: Rollback from $BACKUP_PATH failed! Recover manually with: mv \"$BACKUP_PATH\" \"$TARGET_PLUGIN\"" >&2
    fi
  elif [ "$HAD_SYMLINK" -eq 1 ] && [ -n "$PREV_SYMLINK_TARGET" ] && [ ! -e "$TARGET_PLUGIN" ] && [ ! -L "$TARGET_PLUGIN" ]; then
    if ln -s "$PREV_SYMLINK_TARGET" "$TARGET_PLUGIN" && [ -L "$TARGET_PLUGIN" ] && [ "$(readlink "$TARGET_PLUGIN")" = "$PREV_SYMLINK_TARGET" ]; then
      echo "Rollback succeeded: restored symlink $TARGET_PLUGIN -> $PREV_SYMLINK_TARGET." >&2
    else
      echo "CRITICAL: Rollback of symlink $TARGET_PLUGIN -> $PREV_SYMLINK_TARGET failed! Recover manually with: ln -s \"$PREV_SYMLINK_TARGET\" \"$TARGET_PLUGIN\"" >&2
    fi
  fi
  exit 1
fi

echo "Installed Web3D Studio to $TARGET_PLUGIN"
echo ""
echo "Rollback instructions:"
if [ "$BACKED_UP" -eq 1 ]; then
  echo "  rm -rf \"$TARGET_PLUGIN\""
  echo "  mv \"$BACKUP_PATH\" \"$TARGET_PLUGIN\""
else
  echo "  rm -rf \"$TARGET_PLUGIN\""
fi
