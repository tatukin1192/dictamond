@echo off
cd /d %~dp0
if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 goto fail
)
set ELECTRON_BUILDER_COMPRESSION_LEVEL=3
call npm run dist
if errorlevel 1 goto fail
pause
exit /b 0

:fail
echo.
echo === Build FAILED ===
pause
exit /b 1
