param(
  [string]$ServerHost = "217.69.15.86",
  [string]$User = "deploy",
  [string]$KeyPath = "$HOME\.ssh\bureau_immatriculation_vps",
  [string]$RemoteArchive = "/tmp/bureau-immatriculation-release.tar.gz"
)

$ErrorActionPreference = "Stop"

function Invoke-CheckedCommand {
  param(
    [string]$Command,
    [string[]]$Arguments
  )

  & $Command @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "Command failed: $Command $($Arguments -join ' ')"
  }
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$resolvedKeyPath = (Resolve-Path $KeyPath).Path
$tempDir = Join-Path ([System.IO.Path]::GetTempPath()) "bureau-immatriculation-deploy"
$stamp = Get-Date -Format "yyyyMMddHHmmss"
$archivePath = Join-Path $tempDir "release-$stamp.tar.gz"

New-Item -ItemType Directory -Force -Path $tempDir | Out-Null

$tarArgs = @(
  "-czf", $archivePath,
  "--exclude=.git",
  "--exclude=node_modules",
  "--exclude=.next",
  "--exclude=.vercel",
  "--exclude=.agents",
  "--exclude=.codex-backups",
  "--exclude=.superpowers",
  "--exclude=.worktrees",
  "--exclude=.uploads",
  "--exclude=AGENTS.md",
  "--exclude=out",
  "--exclude=build",
  "--exclude=reports",
  "--exclude=tmp-*",
  "--exclude=temp-*",
  "--exclude=*.log",
  "--exclude=*.tsbuildinfo",
  "--exclude=.env",
  "--exclude=.env.*",
  "-C", $repoRoot,
  "."
)

$scpArgs = @(
  "-i", $resolvedKeyPath,
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=accept-new",
  $archivePath,
  "${User}@${ServerHost}:$RemoteArchive"
)

$sshDeployArgs = @(
  "-i", $resolvedKeyPath,
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=yes",
  "${User}@${ServerHost}",
  "sudo /usr/local/bin/bureau-deploy '$RemoteArchive'"
)

$sshVerifyArgs = @(
  "-i", $resolvedKeyPath,
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=yes",
  "${User}@${ServerHost}",
  'bash -lc ''for i in {1..30}; do if curl -fsSI http://127.0.0.1:3000 > /dev/null 2>&1; then echo "App is healthy on port 3000."; exit 0; fi; sleep 1; done; echo "App failed health check." >&2; exit 1'''
)

try {
  Write-Output "Creating deploy archive from $repoRoot ..."
  Invoke-CheckedCommand -Command "tar" -Arguments $tarArgs

  Write-Output "Uploading archive to $User@$ServerHost ..."
  Invoke-CheckedCommand -Command "scp" -Arguments $scpArgs

  Write-Output "Running remote deploy ..."
  Invoke-CheckedCommand -Command "ssh" -Arguments $sshDeployArgs

  Write-Output "Verifying app health on the VPS ..."
  Invoke-CheckedCommand -Command "ssh" -Arguments $sshVerifyArgs

  Write-Output "Deploy completed successfully."
}
finally {
  if (Test-Path $archivePath) {
    Remove-Item -Force $archivePath
  }
}
