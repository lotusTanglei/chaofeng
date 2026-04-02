import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '@/config';
import { prisma } from './db';
import { AppError, ErrorCode } from '@/errors/app-error';

// JWT payload接口
export interface JWTPayload {
  userId: string;
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

/**
 * 生成JWT token
 */
export function generateToken(userId: string): string {
  const payload = {
    userId,
    iat: Math.floor(Date.now() / 1000),
    iss: config.app.name,
    aud: config.app.name,
  };

  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/**
 * 验证JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, config.JWT_SECRET, {
      issuer: config.app.name,
      audience: config.app.name,
    }) as JWTPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Fastify认证装饰器和钩子
 */
export async function authenticate(request: any, reply: any): Promise<void> {
  const authHeader = request.headers.authorization;
  let token: string | null = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (request.cookies?.token) {
    token = request.cookies.token;
  }

  if (!token) {
    throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
  }

  const payload = verifyToken(token);
  if (!payload) {
    throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp < now) {
    throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      apiKey: true,
      apiProvider: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
  }

  request.user = user;
  request.token = token;
}

/**
 * 可选认证（不强制）
 */
export async function optionalAuthenticate(request: any, reply: any): Promise<void> {
  try {
    const authHeader = request.headers.authorization;
    let token: string | null = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (request.cookies?.token) {
      token = request.cookies.token;
    }

    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        const now = Math.floor(Date.now() / 1000);
        if (!payload.exp || payload.exp >= now) {
          const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
              id: true,
              email: true,
              name: true,
              image: true,
              apiKey: true,
              apiProvider: true,
              createdAt: true,
              updatedAt: true,
            },
          });

          if (user) {
            request.user = user;
            request.token = token;
          }
        }
      }
    }
  } catch (error) {
    // 可选认证，忽略错误
  }
}

/**
 * 检查资源所有权
 */
export function checkOwnership(resourceType: 'ai-presentation' | 'ai-slide') {
  return async (request: any, reply: any): Promise<void> => {
    if (!request.user) {
      throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
    }

    const userId = request.user.id;
    let resourceId: string;

    switch (resourceType) {
      case 'ai-presentation':
        resourceId = request.params.presentationId || request.params.id;
        if (!resourceId) {
          throw new AppError(422, ErrorCode.VALIDATION_ERROR, '缺少演示文稿ID');
        }
        break;
      case 'ai-slide':
        resourceId = request.params.slideId;
        if (!resourceId) {
          throw new AppError(422, ErrorCode.VALIDATION_ERROR, '缺少幻灯片ID');
        }
        break;
      default:
        throw new AppError(422, ErrorCode.VALIDATION_ERROR, '无效的资源类型');
    }

    if (resourceType === 'ai-presentation') {
      const presentation = await prisma.aIPresentation.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });

      if (!presentation) {
        throw new AppError(404, ErrorCode.NOT_FOUND, '演示文稿不存在');
      }

      if (presentation.userId !== userId) {
        throw new AppError(403, ErrorCode.FORBIDDEN, '无权访问该演示文稿');
      }
      return;
    }

    const slide = await prisma.aISlide.findUnique({
      where: { id: resourceId },
      include: { AIPresentation: { select: { userId: true } } },
    });

    if (!slide) {
      throw new AppError(404, ErrorCode.NOT_FOUND, '幻灯片不存在');
    }

    if (slide.AIPresentation.userId !== userId) {
      throw new AppError(403, ErrorCode.FORBIDDEN, '无权访问该幻灯片');
    }
  };
}
