@echo off
setlocal
cd /d "%~dp0"

echo Starting local server on http://127.0.0.1:8001/ ...
start "HB MOM server" python -m http.server 8001 --bind 127.0.0.1

timeout /t 2 /nobreak >nul

echo Opening browser...
start "" "http://127.0.0.1:8001/?v=2"

endlocal
