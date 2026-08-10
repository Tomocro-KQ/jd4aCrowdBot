@echo off
chcp 65001 >nul 2>&1

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js not found. Please install Node.js LTS first.
  pause
  exit /b 1
)

echo Checking and starting Chrome...
node "%~dp0scripts\start-chrome.mjs"
if errorlevel 1 (
  echo Failed to start Chrome. Please install Chrome and try again.
  pause
  exit /b 1
)

start "" "https://4a.jd.com/datamill/common/noticeOuter.html"
echo Chrome started and JD 4A opened. Login and keep this Chrome window open.
pause