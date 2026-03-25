import { FastifyInstance } from 'fastify';
import { generatePresentationSchema } from './schemas';
import { aiService } from './service';
import { authenticate } from '@/utils/jwt';

export async function aiRoutes(fastify: FastifyInstance) {
  // 生成演示文稿内容
  fastify.post(
    '/generate',
    { preHandler: authenticate },
    async (request, reply) => {
      const userId = (request as any).user?.id;
      if (!userId) {
        return reply.status(401).send({
          error: '未授权访问',
          code: 'UNAUTHORIZED',
        });
      }

      try {
        const body = generatePresentationSchema.parse(request.body);
        const result = await aiService.generatePresentation(
          userId,
          body.topic,
          body.slideCount
        );

        return reply.status(200).send(result);
      } catch (error: any) {
        if (error.code) {
          return reply.status(error.statusCode || 400).send({
            error: error.message,
            code: error.code,
          });
        }
        throw error;
      }
    }
  );

  // 健康检查
  fastify.get('/health', async () => {
    return {
      status: 'ok',
      service: 'ai',
      timestamp: new Date().toISOString(),
    };
  });
}
