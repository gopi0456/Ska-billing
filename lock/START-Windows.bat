@echo off
rem Opens SKA Billing on Windows. Double-click this file.
cd /d "%~dp0"
set "PAGE=%~dp0index.html"
if not exist "%PAGE%" (
  echo index.html is missing. Extract the whole zip first, then try again.
  pause
  exit /b 1
)
for %%B in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
) do if exist %%B (
  start "" %%B "%PAGE%"
  exit /b 0
)
start "" "%PAGE%"
