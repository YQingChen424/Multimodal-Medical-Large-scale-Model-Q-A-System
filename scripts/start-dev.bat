@echo off
REM 多模态医学大模型问答系统 - 开发环境启动脚本 (Windows)

echo 🏥 启动多模态医学大模型问答系统开发环境...

REM 检查Node.js版本
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装，请先安装 Node.js 18+
    pause
    exit /b 1
)

REM 检查npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm 未安装，请先安装 npm
    pause
    exit /b 1
)

echo 📦 安装依赖...

REM 安装后端依赖
echo 安装后端依赖...
cd backend
if not exist "node_modules" (
    npm install
)
cd ..

REM 安装前端依赖
echo 安装前端依赖...
cd web-frontend
if not exist "node_modules" (
    npm install
)
cd ..

echo 🚀 启动服务...

REM 启动后端服务
echo 启动后端服务...
start "后端服务" cmd /k "cd backend && npm run dev"

REM 等待后端服务启动
timeout /t 5 /nobreak >nul

REM 启动前端服务
echo 启动前端服务...
start "前端服务" cmd /k "cd web-frontend && npm run dev"

echo ✅ 服务启动完成！
echo.
echo 📱 访问地址：
echo   医护端Web: http://localhost:3001
echo   后端API: http://localhost:3000
echo.
echo 📱 移动端：
echo   使用DevEco Studio打开项目根目录
echo   连接HarmonyOS设备或模拟器
echo   运行entry模块
echo.
echo 🛑 停止服务：
echo   关闭对应的命令行窗口
echo.

pause
