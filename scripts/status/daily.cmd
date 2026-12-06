@echo off
rem Daily connection watch: probe, import node records, rebuild, then commit and push ONLY src/data/status.
rem Never prompts for a login: if the saved GitHub credential is missing the push fails and is logged.
cd /d "%~dp0..\.."
if not exist logs mkdir logs
set GCM_INTERACTIVE=never
set GIT_TERMINAL_PROMPT=0
echo ==== %date% %time% ====>>logs\daily.log
call npm.cmd run daily >>logs\daily.log 2>&1
if errorlevel 1 (
  echo DAILY FAILED - data not pushed>>logs\daily.log
  exit /b 1
)
git add src/data/status >>logs\daily.log 2>&1
git diff --cached --quiet -- src/data/status
if errorlevel 1 (
  git commit -q -m "data: update connection watch records" -- src/data/status >>logs\daily.log 2>&1
  git -c "credential.https://github.com.helper=" -c "credential.https://github.com.helper=manager" push origin main >>logs\daily.log 2>&1
  if errorlevel 1 (
    echo PUSH FAILED>>logs\daily.log
    exit /b 2
  )
  echo PUSH OK>>logs\daily.log
) else (
  echo NO DATA CHANGE>>logs\daily.log
)
exit /b 0
