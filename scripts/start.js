#!/usr/bin/env node

const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { createProxyMiddleware } = require('http-proxy-middleware');
const express = require('express');

class AppLauncher {
  constructor() {
    this.processes = [];
    this.isWindows = process.platform === 'win32';
    this.rootDir = path.join(__dirname, '..');
    this.dataDir = path.join(this.rootDir, 'data');

    // 确保数据目录存在
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const colors = {
      info: '\x1b[36m', // cyan
      success: '\x1b[32m', // green
      error: '\x1b[31m', // red
      warning: '\x1b[33m', // yellow
      reset: '\x1b[0m',
    };

    const color = colors[type] || colors.info;
    console.log(`${color}[${timestamp}] ${message}${colors.reset}`);
  }

  async checkPrerequisites() {
    this.log('检查系统依赖...', 'info');

    // 检查Node.js版本
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);
    if (majorVersion < 18) {
      throw new Error(`需要Node.js 18+，当前版本: ${nodeVersion}`);
    }

    // 检查pnpm
    try {
      execSync('pnpm --version', { stdio: 'pipe' });
    } catch {
      throw new Error('请安装pnpm: npm install -g pnpm');
    }

    this.log('✓ 系统依赖检查通过', 'success');
  }

  async setupEnvironment() {
    this.log('设置环境变量...', 'info');

    // 设置单机模式
    process.env.DEPLOY_MODE = 'standalone';
    process.env.NODE_ENV = 'development';

    // 后端环境变量
    if (!fs.existsSync(path.join(this.rootDir, 'packages/backend/.env'))) {
      this.log('创建后端环境变量文件...', 'warning');
      fs.copyFileSync(
        path.join(this.rootDir, 'packages/backend/.env.example'),
        path.join(this.rootDir, 'packages/backend/.env')
      );
    }

    // 设置SQLite数据库路径
    const dbPath = path.join(this.dataDir, 'chaofeng.db');
    process.env.DATABASE_URL = `file:${dbPath}`;

    this.log('✓ 环境变量设置完成', 'success');
  }

  async setupDatabase() {
    this.log('初始化数据库...', 'info');

    const backendDir = path.join(this.rootDir, 'packages/backend');

    try {
      // 生成Prisma客户端
      execSync('pnpm db:generate', {
        cwd: backendDir,
        stdio: 'inherit'
      });

      // 运行数据库迁移
      execSync('pnpm db:migrate', {
        cwd: backendDir,
        stdio: 'inherit'
      });

      // 填充种子数据
      execSync('pnpm db:seed', {
        cwd: backendDir,
        stdio: 'inherit'
      });

      this.log('✓ 数据库初始化完成', 'success');
    } catch (error) {
      this.log(`数据库初始化失败: ${error.message}`, 'error');
      throw error;
    }
  }

  startProcess(name, command, cwd) {
    this.log(`启动 ${name}...`, 'info');

    const [cmd, ...args] = command.split(' ');
    const proc = spawn(cmd, args, {
      cwd,
      stdio: 'inherit',
      shell: this.isWindows,
      env: { ...process.env, FORCE_COLOR: '1' },
    });

    proc.on('error', (error) => {
      this.log(`${name} 启动失败: ${error.message}`, 'error');
    });

    proc.on('exit', (code) => {
      if (code !== 0) {
        this.log(`${name} 异常退出，代码: ${code}`, 'error');
      }
    });

    this.processes.push({ name, proc });
    return proc;
  }

  async waitForService(url, timeout = 30000) {
    this.log(`等待服务就绪: ${url}`, 'info');

    const startTime = Date.now();
    const http = require('http');

    return new Promise((resolve, reject) => {
      const check = () => {
        const req = http.get(url, (res) => {
          if (res.statusCode === 200) {
            this.log(`✓ 服务就绪: ${url}`, 'success');
            resolve();
          } else {
            if (Date.now() - startTime < timeout) {
              setTimeout(check, 1000);
            } else {
              reject(new Error(`服务启动超时: ${url}`));
            }
          }
        });

        req.on('error', () => {
          if (Date.now() - startTime < timeout) {
            setTimeout(check, 1000);
          } else {
            reject(new Error(`服务启动超时: ${url}`));
          }
        });

        req.end();
      };

      check();
    });
  }

  startProxyServer() {
    this.log('启动反向代理服务器...', 'info');

    const app = express();

    // 代理API请求到后端
    app.use('/api', createProxyMiddleware({
      target: 'http://localhost:3001',
      changeOrigin: true,
      pathRewrite: { '^/api': '' },
      logLevel: 'silent',
    }));

    // 代理前端开发服务器
    app.use('/', createProxyMiddleware({
      target: 'http://localhost:3000',
      changeOrigin: true,
      ws: true, // 支持WebSocket
      logLevel: 'silent',
    }));

    const proxyPort = 3000;
    const server = app.listen(proxyPort, () => {
      this.log(`✓ 代理服务器运行在 http://localhost:${proxyPort}`, 'success');
    });

    this.processes.push({ name: 'proxy', proc: server });
    return server;
  }

  setupGracefulShutdown() {
    const shutdown = () => {
      this.log('收到关闭信号，正在停止应用...', 'warning');

      // 停止所有进程
      this.processes.forEach(({ name, proc }) => {
        this.log(`停止 ${name}...`, 'warning');

        if (proc.kill) {
          proc.kill('SIGTERM');
        } else if (proc.close) {
          proc.close();
        }
      });

      setTimeout(() => {
        this.log('应用已停止', 'success');
        process.exit(0);
      }, 2000);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  async start() {
    try {
      console.log('\n' + '='.repeat(60));
      console.log('🚀 启动 Chaofeng HTML幻灯片编辑器 - 单机模式');
      console.log('='.repeat(60) + '\n');

      // 1. 检查依赖
      await this.checkPrerequisites();

      // 2. 设置环境
      await this.setupEnvironment();

      // 3. 初始化数据库
      await this.setupDatabase();

      // 4. 启动后端
      this.startProcess('backend', 'pnpm dev', path.join(this.rootDir, 'packages/backend'));

      // 5. 等待后端就绪
      await this.waitForService('http://localhost:3001/health');

      // 6. 启动前端
      this.startProcess('frontend', 'pnpm dev', path.join(this.rootDir, 'packages/frontend'));

      // 7. 等待前端就绪
      await this.waitForService('http://localhost:3000', 45000);

      // 8. 启动代理
      this.startProxyServer();

      console.log('\n' + '='.repeat(60));
      console.log('✅ Chaofeng 启动成功!');
      console.log('='.repeat(60));
      console.log('\n📱 访问地址: http://localhost:3000');
      console.log('🔧 后端API: http://localhost:3001');
      console.log('📊 健康检查: http://localhost:3001/health');
      console.log('\n📝 测试账号: test@chaofeng.com (无需密码)');
      console.log('🛑 按 Ctrl+C 停止应用');
      console.log('='.repeat(60) + '\n');

      // 9. 设置优雅关闭
      this.setupGracefulShutdown();

    } catch (error) {
      this.log(`启动失败: ${error.message}`, 'error');
      console.error(error);
      process.exit(1);
    }
  }
}

// 启动应用
new AppLauncher().start();