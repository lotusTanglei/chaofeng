import Fastify from 'fastify';
import { ZodError } from 'zod';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { config } from '@/config';
import { prisma, healthCheck } from '@/utils/db';
import { logger } from '@/utils/logger';
import { authRoutes } from '@/modules/auth/routes';
import { designStyleRoutes } from '@/routes/design-styles';
import { aiPresentationRoutes } from '@/routes/ai-presentations';
import { aiGenerationRoutes } from '@/routes/ai-generation';
import { userSettingsRoutes } from '@/routes/user-settings';
import { llmConfigRoutes } from '@/routes/llm-configs';
import { AppError, ErrorCode } from '@/errors/app-error';

function createServer() {
  return Fastify({
    logger: logger as any,
    disableRequestLogging: config.isProduction,
    connectionTimeout: 300000, // 5 分钟
    keepAliveTimeout: 300000,
  });
}

function isTrustedOrigin(origin: string) {
  if (config.allowedOrigins.includes(origin)) {
    return true;
  }
  if (!config.isDevelopment) {
    return false;
  }
  try {
    const url = new URL(origin);
    const host = url.hostname;
    const port = url.port || (url.protocol === 'https:' ? '443' : '80');
    const isPrivateIp =
      host === '127.0.0.1'
      || host === 'localhost'
      || host.startsWith('10.')
      || host.startsWith('192.168.')
      || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
    return isPrivateIp && port === '3000';
  } catch {
    return false;
  }
}

async function registerPlugins(app: ReturnType<typeof createServer>) {
  await app.register(cookie);

  await app.register(cors, {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      callback(null, isTrustedOrigin(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  });

  await app.register(helmet, {
    contentSecurityPolicy: config.isProduction,
  });

  // 开发环境下禁用速率限制，生产环境启用
  if (config.isProduction) {
    await app.register(rateLimit, {
      max: config.RATE_LIMIT_MAX,
      timeWindow: config.RATE_LIMIT_TIME_WINDOW * 60 * 1000,
    });
  }

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode).send({
        error: error.message,
        code: error.code,
        details: error.details,
      });
      return;
    }

    if (error instanceof ZodError) {
      reply.status(422).send({
        error: '请求参数校验失败',
        code: ErrorCode.VALIDATION_ERROR,
        details: error.flatten(),
      });
      return;
    }

    request.log.error(error);
    reply.status(500).send({
      error: '服务器内部错误',
      code: ErrorCode.INTERNAL_SERVER_ERROR,
    });
  });

  app.get('/health', async () => {
    const dbHealthy = await healthCheck();
    return {
      status: dbHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      service: config.app.name,
      version: config.app.version,
      database: dbHealthy ? 'connected' : 'disconnected',
    };
  });

  app.get('/', async () => {
    return {
      message: `欢迎使用 ${config.app.name} API`,
      version: config.app.version,
      documentation: '/docs',
      health: '/health',
    };
  });

  app.register(async (apiApp) => {
    // 用户认证
    apiApp.register(authRoutes, { prefix: '/auth' });

    // 用户设置
    apiApp.register(userSettingsRoutes);

    // LLM配置管理
    apiApp.register(llmConfigRoutes);

    // AI生成架构（核心）
    apiApp.register(designStyleRoutes);      // 设计风格
    apiApp.register(aiPresentationRoutes);   // AI演示文稿
    apiApp.register(aiGenerationRoutes);     // AI生成

    apiApp.get('/test', async () => {
      return { message: 'Chaofeng AI API - 新架构' };
    });
  }, { prefix: '/api' });
}

export async function createApp() {
  const app = createServer();
  await registerPlugins(app);
  return app;
}

async function start() {
  try {
    const app = await createApp();

    const address = await app.listen({
      port: config.PORT,
      host: config.HOST,
    });

    console.log(`
🚀 ${config.app.name} v${config.app.version}
📡 环境: ${config.NODE_ENV}
🌐 地址: ${address}
📊 部署模式: ${config.deployment.mode}
🔗 数据库: ${config.DATABASE_URL.includes('file:') ? 'SQLite' : 'PostgreSQL'}
📝 文档: ${address}/docs
❤️  健康检查: ${address}/health
    `);

    process.on('SIGINT', () => gracefulShutdown(app));
    process.on('SIGTERM', () => gracefulShutdown(app));
  } catch (error) {
    console.error('❌ 启动失败:', error);
    process.exit(1);
  }
}

async function gracefulShutdown(app: Awaited<ReturnType<typeof createApp>>) {
  console.log('\n🔄 正在关闭应用...');

  try {
    await app.close();
    await prisma.$disconnect();
    console.log('✅ 应用已优雅关闭');
    process.exit(0);
  } catch (error) {
    console.error('❌ 关闭过程中发生错误:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}
