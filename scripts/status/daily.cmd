@echo off
rem Daily connection watch: probe, import node records, rebuild. Does not deploy or upload anything.
cd /d "%~dp0..\.."
if not exist logs mkdir logs
echo ==== %date% %time% ====>>logs\daily.log
call npm.cmd run daily >>logs\daily.log 2>&1
set code=%errorlevel%
if not "%code%"=="0" echo FAILED %code%>>logs\daily.log
exit /b %code%
