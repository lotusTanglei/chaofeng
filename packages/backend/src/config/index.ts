import { z } from 'zod';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

const envSchema = z.object({
  // 应用配置
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),

  // 数据库配置
  DATABASE_URL: z.string().url(),

  // 认证配置
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // 加密配置
  ENCRYPTION_SECRET: z.string().min(32),

  // CORS配置
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),

  // 日志配置
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // 速率限制
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  RATE_LIMIT_TIME_WINDOW: z.coerce.number().default(15), // 分钟

  // 部署模式
  DEPLOY_MODE: z.enum(['standalone', 'separated']).default('standalone'),
});

// 解析环境变量
const env = envSchema.safeParse(process.env);

if (!env.success) {
  console.error('❌ 环境变量配置错误:', env.error.format());
  process.exit(1);
}

export const config = {
  ...env.data,

  // 计算属性
  isDevelopment: env.data.NODE_ENV === 'development',
  isProduction: env.data.NODE_ENV === 'production',
  isTest: env.data.NODE_ENV === 'test',

  // 解析ALLOWED_ORIGINS为数组
  allowedOrigins: env.data.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()),

  // 应用配置
  app: {
    name: 'WebDeck API',
    version: '0.1.0',
  },

  // 部署配置
  deployment: {
    mode: env.data.DEPLOY_MODE,
    standalone: {
      frontendPort: 3000,
      backendPort: env.data.PORT,
      proxyPort: 3000,
    },
  },
} as const;

export type Config = typeof config;
