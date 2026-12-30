<#
.SYNOPSIS
  Safely install Web3D Studio into Antigravity on Windows 11.
.DESCRIPTION
  Checks Node.js >= 18 and npm, stages the complete plugin in a unique temporary
  directory, moves any existing real installation to a unique backup directory,
  and moves the staged installation into place with automatic rollback on failure.
  Copy-based installation is the default; pass -UseJunction to opt into a
  Windows directory junction (Antigravity may skip junctions on Windows).
#>
[CmdletBinding()]
param(
  [switch]$UseJunction,
  [string]$PluginsDir = (Join-Path $env:USERPROFILE ".gemini\config\plugins")
)

$ErrorActionPreference = "Stop"

# 1. Check Node.js and npm
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$npmCmd = Get-Command npm -ErrorAction SilentlyContinue
if (-not $nodeCmd -or -not $npmCmd) {
  Write-Error "Node.js (>= 18) and npm are required. Install from https://nodejs.org/"
  exit 1
}

$nodeVersionRaw = (& node --version)
if ($LASTEXITCODE -ne 0) { throw "Failed to query Node.js version." }
$nodeVersionTrimmed = $nodeVersionRaw.Trim().TrimStart("v")
$nodeMajor = [int]($nodeVersionTrimmed.Split(".")[0])
if ($nodeMajor -lt 18) {
  Write-Error "Node.js >= 18 is required (found v$nodeVersionTrimmed)."
  exit 1
}
$npmVersion = (& npm --version)
if ($LASTEXITCODE -ne 0) { throw "Failed to query npm version." }
Write-Host "Found Node.js v$nodeVersionTrimmed and npm $($npmVersion.Trim())" -ForegroundColor Green

# 2. Validate repository paths
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ServerEntry = Join-Path $RepoRoot "mcp-server\index.mjs"
if (-not (Test-Path $ServerEntry)) {
  Write-Error "MCP server entrypoint not found at $ServerEntry"
  exit 1
}

$RepoMcpConfig = Join-Path $RepoRoot "mcp_config.json"
if ($UseJunction -and (Test-Path $RepoMcpConfig)) {
  throw "Refusing -UseJunction because '$RepoMcpConfig' already exists. Remove or rename it first so local MCP configuration is not overwritten."
}

New-Item -ItemType Directory -Path $PluginsDir -Force | Out-Null
$PluginsDirResolved = (Resolve-Path $PluginsDir).Path
$TargetPlugin = Join-Path $PluginsDirResolved "web3d-studio"
$BackupParent = Split-Path -Path $PluginsDirResolved -Parent
$UniqueSuffix = "{0}-{1}-{2}" -f (Get-Date -Format "yyyyMMdd-HHmmss"), $PID, ([guid]::NewGuid().ToString("N").Substring(0, 6))
$BackupPath = Join-Path $BackupParent "web3d-studio.backup-$UniqueSuffix"
$StageDir = Join-Path $BackupParent "web3d-studio.stage-$UniqueSuffix"

$portableConfig = @{
  mcpServers = @{
    "web3d-studio" = @{
      command = "node"
      args = @("mcp-server/index.mjs")
    }
  }
} | ConvertTo-Json -Depth 4

# 3. Stage the complete new installation before touching any existing installation
if (-not $UseJunction) {
  try {
    New-Item -ItemType Directory -Path $StageDir -Force | Out-Null
    foreach ($rel in @("plugin.json", "README.md", "LICENSE", "assets", "mcp-server", "rules", "skills")) {
      $srcItem = Join-Path $RepoRoot $rel
      if (Test-Path $srcItem) {
        Copy-Item -Path $srcItem -Destination (Join-Path $StageDir $rel) -Recurse -Force -ErrorAction Stop
      }
    }
    Set-Content -Path (Join-Path $StageDir "mcp_config.json") -Value $portableConfig -Encoding UTF8 -ErrorAction Stop
    if (-not (Test-Path (Join-Path $StageDir "mcp-server\index.mjs"))) {
      throw "Staged MCP server entrypoint is missing."
    }
  } catch {
    if (Test-Path $StageDir) {
      Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue
    }
    throw "Staging failed before modifying existing installation: $($_.Exception.Message)"
  }
}

# 4. Move existing installation to a unique backup (or unlink junction safely)
$backedUp = $false
$hadJunction = $false
$previousJunctionTarget = $null
if (Test-Path $TargetPlugin) {
  $item = Get-Item $TargetPlugin -Force
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
    $previousJunctionTarget = $item.Target | Select-Object -First 1
    if (-not $previousJunctionTarget) {
      if (Test-Path $StageDir) { Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue }
      throw "Existing junction at $TargetPlugin has no resolvable target; aborting safely."
    }
    Write-Host "Removing existing junction/symlink at $TargetPlugin (target '$previousJunctionTarget' preserved)..." -ForegroundColor Yellow
    cmd /c rmdir "`"$TargetPlugin`""
    if ($LASTEXITCODE -ne 0 -or (Test-Path $TargetPlugin)) {
      if (Test-Path $StageDir) { Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue }
      throw "Failed to remove existing junction at $TargetPlugin (exit code $LASTEXITCODE)."
    }
    $hadJunction = $true
  } else {
    Write-Host "Moving existing plugin to backup $BackupPath..." -ForegroundColor Yellow
    try {
      Move-Item -Path $TargetPlugin -Destination $BackupPath -ErrorAction Stop
      $backedUp = $true
    } catch {
      if (Test-Path $StageDir) { Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue }
      throw "Failed to back up existing plugin to ${BackupPath}: $($_.Exception.Message)"
    }
  }
}

# 5. Swap staged installation (or junction) into target, with automatic rollback
try {
  if ($UseJunction) {
    Set-Content -Path $RepoMcpConfig -Value $portableConfig -Encoding UTF8 -ErrorAction Stop
    New-Item -ItemType Junction -Path $TargetPlugin -Target $RepoRoot -ErrorAction Stop | Out-Null
    Write-Host "Linked $TargetPlugin -> $RepoRoot (Directory Junction)" -ForegroundColor Yellow
    Write-Warning "Antigravity on Windows may skip junction directories during plugin discovery."
  } else {
    Move-Item -Path $StageDir -Destination $TargetPlugin -ErrorAction Stop
    Write-Host "Installed Web3D Studio to $TargetPlugin" -ForegroundColor Green
  }
} catch {
  $installErr = $_.Exception.Message
  Write-Warning "Installation step failed ($installErr). Attempting automatic rollback..."
  if (Test-Path $StageDir) {
    Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue
  }
  if ($backedUp -and (Test-Path $BackupPath) -and (-not (Test-Path $TargetPlugin))) {
    try {
      Move-Item -Path $BackupPath -Destination $TargetPlugin -ErrorAction Stop
      Write-Warning "Rollback succeeded: restored previous installation from $BackupPath."
    } catch {
      Write-Error "CRITICAL: Installation failed AND rollback from $BackupPath failed: $($_.Exception.Message)"
    }
  } elseif ($hadJunction -and $previousJunctionTarget -and (-not (Test-Path $TargetPlugin))) {
    try {
      New-Item -ItemType Junction -Path $TargetPlugin -Target $previousJunctionTarget -ErrorAction Stop | Out-Null
      if (-not (Test-Path $TargetPlugin)) {
        throw "Restored junction path does not exist."
      }
      Write-Warning "Rollback succeeded: restored junction $TargetPlugin -> $previousJunctionTarget."
    } catch {
      Write-Error "CRITICAL: Installation failed AND restoring junction $TargetPlugin -> $previousJunctionTarget failed: $($_.Exception.Message)"
    }
  }
  throw "Installation aborted: $installErr"
}

Write-Host ""
Write-Host "Installation complete!" -ForegroundColor Cyan
Write-Host "Rollback instructions:"
if ($backedUp) {
  Write-Host "  1. Remove '$TargetPlugin'"
  Write-Host "  2. Restore backup: Move-Item `"$BackupPath`" `"$TargetPlugin`""
} else {
  Write-Host "  Remove '$TargetPlugin' to uninstall."
}
