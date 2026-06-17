#!/bin/bash

echo "========================================"
echo "  ASCII Art Converter - 启动脚本"
echo "========================================"
echo ""
echo "正在启动前端服务 (端口: 3095)..."
echo ""

cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
  echo "未检测到依赖，正在安装..."
  npm install
fi

echo ""
echo "前端服务启动中，访问地址: http://localhost:3095"
echo "按 Ctrl+C 停止服务"
echo ""

npm run dev
