<#
.SYNOPSIS
  Install or link Web3D Studio into Antigravity on Windows 11.
.DESCRIPTION
  Checks Node.js >= 18 and npm, backs up any existing active plugin,
  links the repository via a Windows directory junction (with safe copy fallback),
  and writes a local mcp_config.json without touching unrelated Antigravity configs.
#>
[CmdletBinding()]
param(
  [switch]$CopyInsteadOfJunction
)

$ErrorActionPreference = "Stop"

# 1. Check Node.js and npm
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$npmCmd = Get-Command npm -ErrorAction SilentlyContinue
if (-not $nodeCmd -or -not $npmCmd) {
  Write-Error "Node.js (>= 18) and npm are required. Install from https://nodejs.org/"
  exit 1
}

$nodeVersionRaw = (& node --version).Trim().TrimStart("v")
$nodeMajor = [int]($nodeVersionRaw.Split(".")[0])
if ($nodeMajor -lt 18) {
  Write-Error "Node.js >= 18 is required (found v$nodeVersionRaw)."
  exit 1
}
Write-Host "Found Node.js v$nodeVersionRaw and npm $(& npm --version)" -ForegroundColor Green

# 2. Validate paths
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ServerEntry = Join-Path $RepoRoot "mcp-server\index.mjs"
if (-not (Test-Path $ServerEntry)) {
  Write-Error "MCP server entrypoint not found at $ServerEntry"
  exit 1
}

$PluginsDir = Join-Path $env:USERPROFILE ".gemini\config\plugins"
$TargetPlugin = Join-Path $PluginsDir "web3d-studio"
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$BackupPath = Join-Path (Join-Path $env:USERPROFILE ".gemini\config") "web3d-studio.backup-$Timestamp"

New-Item -ItemType Directory -Path $PluginsDir -Force | Out-Null

# 3. Back up existing active plugin if it is a real directory (not already a junction to RepoRoot)
if (Test-Path $TargetPlugin) {
  $item = Get-Item $TargetPlugin -Force
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
    Write-Host "Removing existing junction at $TargetPlugin..." -ForegroundColor Yellow
    cmd /c rmdir "$TargetPlugin"
  } else {
    Write-Host "Backing up existing plugin to $BackupPath..." -ForegroundColor Yellow
    Copy-Item -Path $TargetPlugin -Destination $BackupPath -Recurse -Force
    Remove-Item -Path $TargetPlugin -Recurse -Force
  }
}

# 4. Generate local mcp_config.json (gitignored)
$mcpConfig = @{
  mcpServers = @{
    "web3d-studio" = @{
      command = "node"
      args = @($ServerEntry)
    }
  }
} | ConvertTo-Json -Depth 4
Set-Content -Path (Join-Path $RepoRoot "mcp_config.json") -Value $mcpConfig -Encoding UTF8

# 5. Link via directory junction (or safe copy fallback)
$linked = $false
if (-not $CopyInsteadOfJunction) {
  try {
    New-Item -ItemType Junction -Path $TargetPlugin -Target $RepoRoot | Out-Null
    $linked = $true
    Write-Host "Linked $TargetPlugin -> $RepoRoot (Directory Junction)" -ForegroundColor Green
  } catch {
    Write-Warning "Junction creation failed ($($_.Exception.Message)). Falling back to safe directory sync..."
  }
}

if (-not $linked) {
  New-Item -ItemType Directory -Path $TargetPlugin -Force | Out-Null
  foreach ($rel in @("plugin.json", "mcp_config.json", "README.md", "assets", "mcp-server", "rules", "skills")) {
    $srcItem = Join-Path $RepoRoot $rel
    if (Test-Path $srcItem) {
      Copy-Item -Path $srcItem -Destination (Join-Path $TargetPlugin $rel) -Recurse -Force
    }
  }
  Write-Host "Synced plugin files to $TargetPlugin" -ForegroundColor Green
}

Write-Host ""
Write-Host "Installation complete!" -ForegroundColor Cyan
Write-Host "Rollback instructions:"
if (Test-Path $BackupPath) {
  Write-Host "  1. Remove '$TargetPlugin' (cmd /c rmdir `"$TargetPlugin`" if junction, or Remove-Item -Recurse)"
  Write-Host "  2. Restore backup: Copy-Item -Recurse `"$BackupPath`" `"$TargetPlugin`""
} else {
  Write-Host "  Remove '$TargetPlugin' to uninstall."
}
