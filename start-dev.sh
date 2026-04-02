#!/bin/bash

echo "============================================================"
echo "🚀 启动 Chaofeng"
echo "============================================================"

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "清理残留进程..."
PIDS=$(lsof -tiTCP:3000 -sTCP:LISTEN 2>/dev/null; lsof -tiTCP:3001 -sTCP:LISTEN 2>/dev/null)
if [ -n "$PIDS" ]; then
  echo "$PIDS" | xargs kill -9 2>/dev/null
  echo "已清理占用 3000/3001 端口的旧进程。"
fi

# 创建数据目录
mkdir -p data

# 启动后端
cd packages/backend
PORT=3001 pnpm dev &
BACKEND_PID=$!

echo "等待后端启动..."
sleep 5

# 启动前端
cd ../frontend
PORT=3000 pnpm dev &
FRONTEND_PID=$!

echo ""
echo "✅ 启动完成！"
echo "前端: http://localhost:3000"
echo "后端: http://localhost:3001"
echo ""
echo "按 Ctrl+C 停止服务"

wait
