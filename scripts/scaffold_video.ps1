param(
    [Parameter(Mandatory = $true)]
    [string]$TargetDir,

    [ValidateSet("9:16", "16:9")]
    [string]$Format = "9:16",

    [switch]$NoCaptions,

    [string]$TemplateDir = "",

    [string]$SharedDepsRoot = ""
)

$ErrorActionPreference = "Stop"

# Default to the template bundled inside this skill (assets\template)
if ([string]::IsNullOrWhiteSpace($TemplateDir)) {
    $bundled = Join-Path (Split-Path $PSScriptRoot -Parent) "assets\template"
    if (Test-Path $bundled) {
        $TemplateDir = $bundled
    } else {
        $TemplateDir = "G:\Code\Slop Reels\Vid 1\template"
    }
}

if (-not (Test-Path $TemplateDir)) {
    Write-Error "Master template not found at: $TemplateDir"
    exit 1
}

if (-not (Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null
}

# Copy bundled template cleanly, excluding node_modules and render outputs
$exclude = @("node_modules", "out", ".git")
Get-ChildItem -Path $TemplateDir -Force | Where-Object { $exclude -notcontains $_.Name } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination $TargetDir -Recurse -Force
}

New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir "public\audio") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir "out") | Out-Null

# Configure target format (9:16 Reels vs 16:9 Long Video) in exampleScript.ts and package.json
# Use UTF-8 without BOM so Node.js / cosmiconfig JSON parsers never fail on Windows PowerShell 5.1
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$compositionId = if ($Format -eq "16:9") { "ExplainerLong" } else { "ExplainerReel" }
$scriptFile = Join-Path $TargetDir "src\data\exampleScript.ts"
if (Test-Path $scriptFile) {
    $scriptContent = [System.IO.File]::ReadAllText($scriptFile, $utf8NoBom)
    $scriptContent = $scriptContent -replace 'format:\s*"(?:9:16|16:9)"', "format: `"$Format`""
    if ($NoCaptions) {
        $scriptContent = $scriptContent -replace 'showCaptions:\s*true', 'showCaptions: false'
    }
    [System.IO.File]::WriteAllText($scriptFile, $scriptContent, $utf8NoBom)
}

$pkgFile = Join-Path $TargetDir "package.json"
if (Test-Path $pkgFile) {
    $pkgContent = [System.IO.File]::ReadAllText($pkgFile, $utf8NoBom)
    $pkgContent = $pkgContent -replace '"render":\s*"remotion render [^"]+"', "`"render`": `"remotion render $compositionId out/video.mp4`""
    $pkgContent = $pkgContent -replace '"render:still":\s*"remotion still [^"]+"', "`"render:still`": `"remotion still $compositionId out/preview.png --frame=90`""
    [System.IO.File]::WriteAllText($pkgFile, $pkgContent, $utf8NoBom)
}

# Locate shared node_modules (1. explicit -SharedDepsRoot, 2. parent folder of TargetDir, 3. G:\Code\Slop Reels)
$resolvedTarget = [System.IO.Path]::GetFullPath($TargetDir).TrimEnd('\')
$sharedRootCandidate = $null

if (-not [string]::IsNullOrWhiteSpace($SharedDepsRoot)) {
    $sharedRootCandidate = [System.IO.Path]::GetFullPath($SharedDepsRoot).TrimEnd('\')
} else {
    $parentOfTarget = Split-Path $resolvedTarget -Parent
    if ($parentOfTarget -and (Test-Path (Join-Path $parentOfTarget "node_modules"))) {
        $sharedRootCandidate = $parentOfTarget.TrimEnd('\')
    } elseif (Test-Path "G:\Code\Slop Reels\node_modules") {
        $sharedRootCandidate = "G:\Code\Slop Reels"
    }
}

$needsInstall = $false
if ($sharedRootCandidate -and (Test-Path (Join-Path $sharedRootCandidate "node_modules"))) {
    $sharedNodeModules = Join-Path $sharedRootCandidate "node_modules"
    $isUnderSharedRoot = $resolvedTarget.StartsWith("$sharedRootCandidate\", [System.StringComparison]::OrdinalIgnoreCase)

    if ($isUnderSharedRoot) {
        Write-Host "Using shared parent dependencies at: $sharedNodeModules (no npm install needed)"
    } else {
        $targetNodeModules = Join-Path $resolvedTarget "node_modules"
        if (-not (Test-Path $targetNodeModules)) {
            New-Item -ItemType Junction -Path $targetNodeModules -Target $sharedNodeModules | Out-Null
            Write-Host "Linked shared dependencies via NTFS junction: $targetNodeModules -> $sharedNodeModules"
        }
    }
} else {
    $needsInstall = $true
    Write-Warning "No shared node_modules found. Install once in the parent workspace folder (recommended so all future videos share 1 node_modules) or run 'npm install' inside '$TargetDir'."
}

Write-Host "Scaffolded sketch explainer project at: $TargetDir"
Write-Host "Format: $Format ($compositionId) | Captions: $(if ($NoCaptions) { 'OFF' } else { 'ON' })"
Write-Host "Template source: $TemplateDir"
Write-Host "Next steps:"
if ($needsInstall) {
    Write-Host "  1. cd `"$TargetDir`" && npm install  (or install once in the parent folder to share across videos)"
} else {
    Write-Host "  1. cd `"$TargetDir`""
}
Write-Host "  2. Prepare voice-over (copy audio to public/audio/voiceover.mp3 OR run scripts/elevenlabs_tts.py plan -> confirm -> generate)"
Write-Host "  3. Edit src/data/exampleScript.ts & run: npm run typecheck"
Write-Host "  4. npx remotion still $compositionId out/preview.png --frame=90"
Write-Host "  5. npm run dev  (or npm run render)"
