#!/bin/bash

# ==========================================
# 灵感笔记项目 - GitHub 初始化脚本
# ==========================================

echo "🚀 开始配置 GitHub 仓库..."

# 进入项目目录
cd ~/Desktop/InspirationNote

# 1. 初始化git仓库
echo "📦 初始化 git 仓库..."
git init

# 2. 配置Git用户信息
echo "👤 配置用户信息..."
git config user.name "mjx1025"
git config user.email "2736723760@qq.com"

# 3. 添加远程仓库
echo "🔗 添加远程仓库..."
git remote add origin https://github.com/mjx1025/vickyInspirationNote.git

# 4. 创建.gitignore文件
echo "📝 创建 .gitignore..."
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
package-lock.json
npm-debug.log
yarn-debug.log

# Expo
.expo/
.expo-shared/

# macOS
.DS_Store

# IDE
.idea/
.vscode/
EOF

# 5. 查看当前改动状态
echo "📊 查看文件状态..."
git status

# 6. 添加所有文件到暂存区
echo "➕ 添加文件..."
git add .

# 7. 提交代码
echo "💾 提交代码..."
git commit -m "feat: 初始化灵感笔记项目"

# 8. 检查分支名称
BRANCH=$(git branch --show-current)
echo "🌿 当前分支: $BRANCH"

echo ""
echo "=========================================="
echo "✅ 本地配置完成！"
echo ""
echo "🚀 最后一步：推送到 GitHub"
echo "请手动执行以下命令："
echo ""
echo "   git push -u origin $BRANCH"
echo ""
echo "执行后会提示输入 GitHub 用户名和密码/Token"
echo "=========================================="
