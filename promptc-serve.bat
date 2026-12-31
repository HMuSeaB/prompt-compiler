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

echo [promptc] 启动本地数据面，按 Ctrl+C 停止。
echo [promptc] 启动后顶栏「印谱」胶囊约 3 秒内变亮；也可在浏览器打开终端里打印的地址。
echo.
node "%~dp0scripts\promptc.mjs" serve %*
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  echo [promptc] serve 异常退出，错误码 %RC%。
  pause
)
endlocal
