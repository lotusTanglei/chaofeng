#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const archiver = require('archiver');

class PackageBuilder {
  constructor() {
    this.rootDir = path.resolve(__dirname, '..');
    this.distDir = path.join(this.rootDir, 'dist');
    this.version = this.getVersion();
  }

  getVersion() {
    try {
      const packageJson = require(path.join(this.rootDir, 'package.json'));
      return packageJson.version;
    } catch {
      return '0.1.0';
    }
  }

  log(message, type = 'info') {
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      error: '\x1b[31m',
      warning: '\x1b[33m',
      reset: '\x1b[0m',
    };
    const color = colors[type] || colors.info;
    console.log(`${color}${message}${colors.reset}`);
  }

  async clean() {
    this.log('🗑️  清理临时文件...', 'info');
    if (fs.existsSync(this.distDir)) {
      fs.rmSync(this.distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(this.distDir, { recursive: true });
  }

  async buildFrontend() {
    this.log('🔨 构建前端...', 'info');
    const frontendDir = path.join(this.rootDir, 'packages/frontend');

    try {
      execSync('pnpm build', { cwd: frontendDir, stdio: 'inherit' });
      this.log('✅ 前端构建完成', 'success');
    } catch (error) {
      throw new Error(`前端构建失败: ${error.message}`);
    }
  }

  async buildBackend() {
    this.log('🔨 构建后端...', 'info');
    const backendDir = path.join(this.rootDir, 'packages/backend');

    try {
      execSync('pnpm build', { cwd: backendDir, stdio: 'inherit' });
      this.log('✅ 后端构建完成', 'success');
    } catch (error) {
      throw new Error(`后端构建失败: ${error.message}`);
    }
  }

  async createStarterPackage() {
    this.log('📦 创建启动器包...', 'info');

    const tempDir = path.join(this.distDir, 'temp');
    fs.mkdirSync(tempDir, { recursive: true });

    // 复制必要文件
    const filesToCopy = [
      'README.md',
      'LICENSE',
      'package.json',
      'pnpm-lock.yaml',
      'scripts/start.js',
      'scripts/start.sh',
      'scripts/start.bat',
    ];

    for (const file of filesToCopy) {
      const srcPath = path.join(this.rootDir, file);
      const destPath = path.join(tempDir, file);

      if (fs.existsSync(srcPath)) {
        const destDir = path.dirname(destPath);
        fs.mkdirSync(destDir, { recursive: true });
        fs.copyFileSync(srcPath, destPath);
        this.log(`  ✓ ${file}`, 'success');
      }
    }

    // 复制 packages 目录（排除 node_modules）
    const packagesToCopy = ['frontend', 'backend'];
    for (const pkg of packagesToCopy) {
      const srcPkgDir = path.join(this.rootDir, 'packages', pkg);
      const destPkgDir = path.join(tempDir, 'packages', pkg);

      if (fs.existsSync(srcPkgDir)) {
        this.copyDirectory(srcPkgDir, destPkgDir, {
          exclude: ['node_modules', 'dist', '.next', 'out'],
        });
        this.log(`  ✓ packages/${pkg}`, 'success');
      }
    }

    // 创建数据目录
    const dataDir = path.join(tempDir, 'data');
    fs.mkdirSync(dataDir, { recursive: true });

    // 创建 .gitkeep
    fs.writeFileSync(path.join(dataDir, '.gitkeep'), '');

    // 创建安装脚本
    const installScript = `#!/bin/bash
echo "🚀 安装 Chaofeng..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 请先安装 Node.js 18+: https://nodejs.org/"
    exit 1
fi

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

# 安装依赖
echo "📦 安装项目依赖..."
pnpm install

# 初始化数据库
echo "🗄️  初始化数据库..."
pnpm --filter backend db:generate
pnpm --filter backend db:migrate

echo "✅ 安装完成！"
echo "🚀 运行 'node scripts/start.js' 启动应用"
`;

    fs.writeFileSync(path.join(tempDir, 'install.sh'), installScript);
    fs.chmodSync(path.join(tempDir, 'install.sh'), '755');

    // 创建 Windows 安装脚本
    const installBat = `@echo off
echo 🚀 安装 Chaofeng...

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 请先安装 Node.js 18+: https://nodejs.org/
    exit /b 1
)

where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo 📦 安装 pnpm...
    npm install -g pnpm
)

echo 📦 安装项目依赖...
pnpm install

echo 🗄️ 初始化数据库...
pnpm --filter backend db:generate
pnpm --filter backend db:migrate

echo ✅ 安装完成！
echo 🚀 运行 'node scripts/start.js' 启动应用
`;

    fs.writeFileSync(path.join(tempDir, 'install.bat'), installBat);

    return tempDir;
  }

  copyDirectory(src, dest, options = {}) {
    const { exclude = [] } = options;

    if (!fs.existsSync(src)) {
      return;
    }

    fs.mkdirSync(dest, { recursive: true });

    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);

      if (exclude.includes(entry.name)) {
        continue;
      }

      if (entry.isDirectory()) {
        this.copyDirectory(srcPath, destPath, options);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }

  async createZipArchive(sourceDir, outputFile) {
    this.log(`📁 创建压缩包: ${outputFile}`, 'info');

    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(outputFile);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        this.log(`✅ 压缩包创建成功 (${(archive.pointer() / 1024 / 1024).toFixed(2)} MB)`, 'success');
        resolve();
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.pipe(output);
      archive.directory(sourceDir, false);
      archive.finalize();
    });
  }

  async build(platform = 'all') {
    try {
      console.log('\n' + '='.repeat(60));
      console.log('📦 Chaofeng 一键打包工具');
      console.log('='.repeat(60) + '\n');

      // 1. 清理
      await this.clean();

      // 2. 构建
      if (platform === 'all' || platform === 'linux' || platform === 'mac') {
        await this.buildFrontend();
        await this.buildBackend();
      }

      // 3. 创建启动器包
      const tempDir = await this.createStarterPackage();

      // 4. 创建压缩包
      const platforms = platform === 'all' ? ['mac', 'win', 'linux'] : [platform];
      const platformNames = {
        mac: 'macOS',
        win: 'Windows',
        linux: 'Linux',
      };

      for (const plt of platforms) {
        if (platformNames[plt]) {
          const filename = `chaofeng-v${this.version}-${plt}.zip`;
          const outputFile = path.join(this.distDir, filename);
          await this.createZipArchive(tempDir, outputFile);
          this.log(`📦 ${platformNames[plt]} 包: ${filename}`, 'success');
        }
      }

      // 5. 清理临时文件
      fs.rmSync(tempDir, { recursive: true, force: true });

      console.log('\n' + '='.repeat(60));
      console.log('✅ 打包完成！');
      console.log('='.repeat(60));
      console.log(`📁 输出目录: ${this.distDir}`);
      console.log(`📦 版本: ${this.version}`);
      console.log('='.repeat(60) + '\n');

    } catch (error) {
      this.log(`❌ 打包失败: ${error.message}`, 'error');
      console.error(error);
      process.exit(1);
    }
  }
}

// 解析命令行参数
const args = process.argv.slice(2);
const platform = args.find(arg => arg.startsWith('--platform='))?.split('=')[1] || 'all';

// 启动打包
const builder = new PackageBuilder();
builder.build(platform).catch((error) => {
  console.error('打包失败:', error);
  process.exit(1);
});
