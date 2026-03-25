import { FastifyInstance } from 'fastify';
import { exportProjectSchema } from './schemas';
import { exportService } from './service';
import { authenticate } from '@/utils/jwt';

export async function exportRoutes(fastify: FastifyInstance) {
  // 导出项目为 HTML
  fastify.post(
    '/project/:projectId',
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
        const { projectId } = request.params as { projectId: string };
        const options = exportProjectSchema.parse(request.body);

        const result = await exportService.generateHTML(projectId, userId, options);

        // 设置响应头，触发浏览器下载
        reply.header('Content-Type', 'text/html; charset=utf-8');
        reply.header('Content-Disposition', `attachment; filename="${encodeURIComponent(result.filename)}"`);

        return reply.status(200).send(result.content);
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

  // 获取导出预览链接
  fastify.get(
    '/preview/:projectId',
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
        const { projectId } = request.params as { projectId: string };
        const options = exportProjectSchema.parse(request.query || {});

        const result = await exportService.generateHTML(projectId, userId, options);

        return reply.status(200).send({
          filename: result.filename,
          size: result.content.length,
          theme: options.theme,
          transition: options.transition,
        });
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
}
