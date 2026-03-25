import pino from 'pino';
import { config } from '@/config';

// 创建Pino logger实例
export const logger = pino({
  level: config.LOG_LEVEL,
  transport: config.isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  formatters: {
    level: (label) => ({ level: label.toUpperCase() }),
  },
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      headers: config.isDevelopment ? req.headers : undefined,
      hostname: req.hostname,
      remoteAddress: req.ip,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
    err: pino.stdSerializers.err,
  },
  // 添加自定义字段
  mixin: () => ({
    service: config.app.name,
    version: config.app.version,
    env: config.NODE_ENV,
  }),
  // 时间戳格式
  timestamp: pino.stdTimeFunctions.isoTime,
});

// 请求日志中间件
export function requestLogger(req: any, res: any, next?: Function) {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;

    const logData: any = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.headers['user-agent'],
    };

    // 添加用户ID（如果已认证）
    if (req.user?.id) {
      logData.userId = req.user.id;
    }

    // 根据状态码选择日志级别
    if (res.statusCode >= 500) {
      logger.error(logData, '请求处理错误');
    } else if (res.statusCode >= 400) {
      logger.warn(logData, '客户端错误');
    } else {
      logger.info(logData, '请求完成');
    }
  });

  if (next) next();
}

// 错误日志辅助函数
export function logError(error: Error, context?: any) {
  logger.error({
    err: error,
    stack: error.stack,
    context,
  }, error.message);
}

// 审计日志
export function auditLog(action: string, userId?: string, details?: any) {
  logger.info({
    audit: true,
    action,
    userId,
    details,
    timestamp: new Date().toISOString(),
  }, `审计日志: ${action}`);
}