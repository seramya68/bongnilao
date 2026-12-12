@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0CAI_CALLUM.ps1"
if errorlevel 1 (
  echo Installation stopped. Please send a screenshot of this window.
) else (
  echo Done. You can now open BNL or commit and push the updated files.
)
pause
