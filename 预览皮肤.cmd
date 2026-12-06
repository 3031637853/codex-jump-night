@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
  if exist "交互预览.html" if exist "按钮对照.html" goto show
  echo 这份源码需要先安装 Node.js 才能生成预览。安装后再双击本文件即可。
  echo https://nodejs.org/en/download
  goto failed
)
node skin\preview.mjs
if errorlevel 1 goto failed
:show
start "" "交互预览.html"
popd
exit /b 0
:failed
popd
pause
exit /b 1
