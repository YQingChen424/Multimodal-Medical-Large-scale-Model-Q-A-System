#!/bin/bash

# 多模态医学大模型问答系统 - 开发环境启动脚本

echo "🏥 启动多模态医学大模型问答系统开发环境..."

# 检查Node.js版本
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

# 检查MongoDB
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB 未安装，请先安装 MongoDB 6+"
fi

# 检查Redis
if ! command -v redis-server &> /dev/null; then
    echo "⚠️  Redis 未安装，请先安装 Redis 6+"
fi

echo "📦 安装依赖..."

# 安装后端依赖
echo "安装后端依赖..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..

# 安装前端依赖
echo "安装前端依赖..."
cd web-frontend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..

echo "🚀 启动服务..."

# 启动后端服务
echo "启动后端服务..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端服务启动
sleep 5

# 启动前端服务
echo "启动前端服务..."
cd web-frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ 服务启动完成！"
echo ""
echo "📱 访问地址："
echo "  医护端Web: http://localhost:3001"
echo "  后端API: http://localhost:3000"
echo "  API文档: http://localhost:3000/api-docs"
echo ""
echo "📱 移动端："
echo "  使用DevEco Studio打开项目根目录"
echo "  连接HarmonyOS设备或模拟器"
echo "  运行entry模块"
echo ""
echo "🛑 停止服务："
echo "  按 Ctrl+C 停止所有服务"
echo ""

# 等待用户中断
trap "echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
