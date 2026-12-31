@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [promptc] 找不到 Node.js：请先安装 Node 18 以上版本，并确认 node 在 PATH 里。
  echo.
  pause
  exit /b 1
)

echo [promptc] 打开《画布与透镜》——已在运行则复用现有实例，否则先启动本地数据面。
echo [promptc] 浏览器会自动打开；窗口保持，按 Ctrl+C 停止。
echo.
node "%~dp0scripts\promptc.mjs" ui %*
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  echo [promptc] ui 异常退出，错误码 %RC%。
  pause
)
endlocal
