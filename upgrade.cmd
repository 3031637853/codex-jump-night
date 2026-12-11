@echo off
setlocal
chcp 65001 >nul
set "JN_UPGRADE=%~dp0skin\upgrade.mjs"
set "JN_OLD=%~1"
set "JN_VERSION=%~2"
powershell.exe -NoProfile -Command "$rt=Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; if($rt){$base=Join-Path $rt.InstallLocation 'dependencies\native';$env:Path=$base+'\git\cmd;'+$env:Path+';'+$base+'\node\bin'}; & node $env:JN_UPGRADE $env:JN_OLD $env:JN_VERSION; exit $LASTEXITCODE"
set "status=%errorlevel%"
if not "%status%"=="0" pause
if "%~1"=="" pause
exit /b %status%
