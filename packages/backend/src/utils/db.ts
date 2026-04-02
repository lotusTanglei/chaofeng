import { PrismaClient } from '@prisma/client';
import { config } from '@/config';

// 防止热重载时创建多个Prisma实例
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

function createPrismaClient() {
  const client = new PrismaClient({
    log: config.isDevelopment
      ? ['query', 'info', 'warn', 'error']
      : ['error'],
  });

  // 连接数据库
  client.$connect().catch((error) => {
    console.error('❌ 数据库连接失败:', error);
    process.exit(1);
  });

  return client;
}

// 开发环境下保存到全局，防止热重载时重复创建
if (config.isDevelopment) {
  globalForPrisma.prisma = prisma;
}

// 清理函数
export async function disconnect() {
  await prisma.$disconnect();
}

// 健康检查
export async function healthCheck() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('数据库健康检查失败:', error);
    return false;
  }
}
