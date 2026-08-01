#!/bin/bash

echo ""
echo "============================================================"
echo "🚀 启动 WebDeck HTML 网页演示工具 - 单机模式"
echo "============================================================"
echo ""

# 检查Node.js版本
NODE_VERSION=$(node --version | cut -d'.' -f1 | tr -d 'v')
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ 需要Node.js 18+，当前版本: $(node --version)"
    exit 1
fi

# 检查pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ 请安装pnpm: npm install -g pnpm"
    exit 1
fi

# 给启动脚本添加执行权限
chmod +x "$(dirname "$0")/start.js"

# 启动应用
node "$(dirname "$0")/start.js"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 应用已停止"
else
    echo ""
    echo "❌ 启动失败，请检查上方错误信息"
    exit 1
fi
