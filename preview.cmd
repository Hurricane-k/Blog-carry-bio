@echo off
setlocal
cd /d "%~dp0"
set "WEBSITE_NODE="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined WEBSITE_NODE set "WEBSITE_NODE=%%N"
if defined WEBSITE_NODE goto ready
for /d %%D in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%~fD\dependencies\node\bin\node.exe" set "WEBSITE_NODE=%%~fD\dependencies\node\bin\node.exe"
if defined WEBSITE_NODE goto ready
echo Node.js was not found. Install Node.js 20 or newer, then try again.
pause
exit /b 1
:ready
"%WEBSITE_NODE%" scripts\start-preview.mjs
if errorlevel 1 goto failed
start "" "http://127.0.0.1:4321/zh/"
exit /b 0
:failed
pause
exit /b 1
