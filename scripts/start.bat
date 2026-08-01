@echo off
chcp 65001 >nul
echo.
echo ============================================================
echo 🚀 启动 WebDeck HTML 网页演示工具 - 单机模式
echo ============================================================
echo.

REM 检查Node.js版本
for /f "tokens=1 delims=." %%i in ('node --version') do set NODE_VERSION=%%i
set NODE_VERSION=%NODE_VERSION:v=%
if %NODE_VERSION% LSS 18 (
    echo ❌ 需要Node.js 18+，当前版本: %NODE_VERSION%
    pause
    exit /b 1
)

REM 检查pnpm
where pnpm >nul 2>nul
if errorlevel 1 (
    echo ❌ 请安装pnpm: npm install -g pnpm
    pause
    exit /b 1
)

REM 启动应用
node start.js

if errorlevel 1 (
    echo.
    echo ❌ 启动失败，请检查上方错误信息
    pause
) else (
    echo.
    echo ✅ 应用已停止
)

pause
