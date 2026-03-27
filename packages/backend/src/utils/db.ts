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

  // 添加自定义方法
  client.$extends({
    model: {
      user: {
        async findByEmail(email: string) {
          return client.user.findUnique({
            where: { email },
            include: {
              presentations: {
                orderBy: { updatedAt: 'desc' },
                take: 20,
              },
            },
          });
        },

        async updateApiKey(userId: string, apiKey: string, apiProvider: string) {
          return client.user.update({
            where: { id: userId },
            data: {
              apiKey,
              apiProvider,
              apiUrl: null, // 可以添加apiUrl字段
              apiModel: null, // 可以添加apiModel字段
              updatedAt: new Date(),
            },
          });
        },
      },

      aIPresentation: {
        async findByUser(userId: string, take: number = 50, skip: number = 0) {
          return client.aIPresentation.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
            take,
            skip,
            include: {
              slides: {
                orderBy: { order: 'asc' },
                take: 1, // 只获取第一张幻灯片用于预览
              },
            },
          });
        },

        async countByUser(userId: string) {
          return client.aIPresentation.count({
            where: { userId },
          });
        },

        async reorderSlides(presentationId: string, newOrder: { id: string; order: number }[]) {
          // 使用事务确保所有更新原子性
          return client.$transaction(
            newOrder.map(({ id, order }) =>
              client.aISlide.update({
                where: { id },
                data: { order },
              })
            )
          );
        },
      },

      designStyle: {
        async findAll() {
          return client.designStyle.findMany({
            orderBy: { createdAt: 'asc' },
          });
        },

        async findByCategory(category: string) {
          return client.designStyle.findMany({
            where: { category },
            orderBy: { createdAt: 'asc' },
          });
        },
      },
    },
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
