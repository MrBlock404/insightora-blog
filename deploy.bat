@echo off
cd /d "%~dp0"

for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set DT=%%I
set BACKUP=_backups\%DT:~0,8%_%DT:~8,6%

echo.
echo [1/4] Backup en %BACKUP%...
mkdir "%BACKUP%" 2>nul
xcopy "src" "%BACKUP%\src" /E /I /Q >nul
echo     Backup listo.

echo.
echo [2/4] Verificando build...
call npm run build
if errorlevel 1 (
    echo BUILD FALLIDO. Corrige errores y vuelve a ejecutar.
    pause
    exit /b 1
)
echo     Build OK.

echo.
echo [3/4] Subiendo a GitHub...
git add .
git commit -m "deploy: actualizacion %DT:~0,8%_%DT:~8,6%"
git -c http.sslBackend=openssl push origin main
if errorlevel 1 (
    echo ERROR al hacer push. Revisa tu conexion.
    pause
    exit /b 1
)
echo     Push OK.

echo.
echo LISTO - insightora.blog se actualiza en 1-2 min.
echo.
pause
