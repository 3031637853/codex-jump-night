@echo off
setlocal
chcp 65001 >nul
set "JN_SCRIPT=%~dp0card.ps1"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $rt=Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; if($rt){$shell=Join-Path $rt.InstallLocation 'dependencies\native\powershell\pwsh.exe'}; if(!$shell -or !(Test-Path -LiteralPath $shell)){$shell=(Get-Command pwsh.exe -ErrorAction SilentlyContinue).Source}; if(!$shell){Write-Host '没找到 PowerShell 7，请先安装，再重新双击。安装方法见 README.md。'; exit 1}; & $shell -NoProfile -STA -WindowStyle Hidden -File $env:JN_SCRIPT -Voice; exit $LASTEXITCODE"
if errorlevel 1 pause
