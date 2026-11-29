# ============================================================
#  deploy.ps1  —  Insightora Blog
#  Uso: haz doble clic o ejecuta en PowerShell
#  Hace backup -> build -> push a GitHub (Cloudflare auto-despliega)
# ============================================================

$ProjectDir  = $PSScriptRoot
$BackupRoot  = "$ProjectDir\_backups"
$Timestamp   = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$BackupDir   = "$BackupRoot\$Timestamp"

Set-Location $ProjectDir

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSIGHTORA DEPLOY  $Timestamp" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# ── 1. BACKUP ────────────────────────────────────────────────
Write-Host ""
Write-Host "[1/4] Creando backup..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $BackupDir | Out-Null
Copy-Item -Path "$ProjectDir\src"   -Destination "$BackupDir\src"   -Recurse
Copy-Item -Path "$ProjectDir\public" -Destination "$BackupDir\public" -Recurse -ErrorAction SilentlyContinue
Copy-Item -Path "$ProjectDir\*.mjs","$ProjectDir\*.ts","$ProjectDir\*.json" -Destination $BackupDir -ErrorAction SilentlyContinue
Write-Host "    Backup guardado en: _backups\$Timestamp" -ForegroundColor Green

# Borrar backups con más de 7 días
Get-ChildItem $BackupRoot -Directory |
  Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-7) } |
  Remove-Item -Recurse -Force
Write-Host "    Backups antiguos limpiados (>7 días)" -ForegroundColor DarkGray

# ── 2. BUILD ────────────────────────────────────────────────
Write-Host ""
Write-Host "[2/4] Verificando build..." -ForegroundColor Yellow
npm run build 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "  BUILD FALLIDO — no se hizo push." -ForegroundColor Red
    Write-Host "  Tu backup está en: _backups\$Timestamp" -ForegroundColor Red
    Write-Host "  Corrige los errores y vuelve a ejecutar deploy.ps1" -ForegroundColor Red
    Read-Host "`nPresiona Enter para cerrar"
    exit 1
}
Write-Host "    Build OK" -ForegroundColor Green

# ── 3. GIT COMMIT + PUSH ─────────────────────────────────────
Write-Host ""
Write-Host "[3/4] Subiendo a GitHub..." -ForegroundColor Yellow

git add .

# Mensaje de commit automático con timestamp
$CommitMsg = "deploy: actualizacion $Timestamp"
git commit -m $CommitMsg 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "    Sin cambios nuevos para commitear." -ForegroundColor DarkGray
} else {
    Write-Host "    Commit: $CommitMsg" -ForegroundColor Green
}

git push origin main 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "  ERROR al hacer push a GitHub." -ForegroundColor Red
    Read-Host "`nPresiona Enter para cerrar"
    exit 1
}
Write-Host "    Push OK" -ForegroundColor Green

# ── 4. LISTO ─────────────────────────────────────────────────
Write-Host ""
Write-Host "[4/4] Cloudflare desplegará en 1-2 minutos." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LISTO — insightora.blog actualizado" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Read-Host "Presiona Enter para cerrar"
