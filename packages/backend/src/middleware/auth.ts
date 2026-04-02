import passport from 'passport';
import { Strategy as JWTStrategy, ExtractJwt, StrategyOptions } from 'passport-jwt';
import { FastifyRequest } from 'fastify';
import { config } from '@/config';
import { prisma } from '@/utils/db';

// JWT配置
const jwtOptions: StrategyOptions = {
  jwtFromRequest: ExtractJwt.fromExtractors([
    (req: FastifyRequest) => {
      // 从Authorization头获取token
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.substring(7);
      }
      return null;
    },
    // 也可以从cookie中获取
    (req: FastifyRequest) => {
      return req.cookies?.token || null;
    },
  ]),
  secretOrKey: config.JWT_SECRET,
  issuer: config.app.name,
  audience: config.app.name,
};

// 配置JWT策略
passport.use(
  new JWTStrategy(jwtOptions, async (payload, done) => {
    try {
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
        return done(null, false);
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  })
);

// 序列化和反序列化用户
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
      },
    });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// 认证中间件
export const authenticateJWT = passport.authenticate('jwt', { session: false });

// 可选认证（允许未认证用户）
export const optionalJWT = (req: FastifyRequest, res: any, next: any) => {
  passport.authenticate('jwt', { session: false }, (err: any, user: any) => {
    if (user) {
      req.user = user;
    }
    next();
  })(req, res, next);
};

// 检查用户是否拥有资源
export const checkOwnership = (resourceType: 'ai-presentation' | 'ai-slide') => {
  return async (req: FastifyRequest, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).send({ error: '未认证' });
    }

    const userId = req.user.id;
    let resourceId: string;

    switch (resourceType) {
      case 'ai-presentation':
        resourceId = (req.params as any).presentationId || (req.params as any).id;
        if (!resourceId) {
          return res.status(400).send({ error: '缺少演示文稿ID' });
        }
        break;
      case 'ai-slide':
        resourceId = (req.params as any).slideId;
        if (!resourceId) {
          return res.status(400).send({ error: '缺少幻灯片ID' });
        }
        break;
      default:
        return res.status(400).send({ error: '无效的资源类型' });
    }

    try {
      let isOwner = false;

      if (resourceType === 'ai-presentation') {
        const presentation = await prisma.aIPresentation.findUnique({
          where: { id: resourceId },
          select: { userId: true },
        });
        isOwner = presentation?.userId === userId;
      } else if (resourceType === 'ai-slide') {
        const slide = await prisma.aISlide.findUnique({
          where: { id: resourceId },
          include: { AIPresentation: { select: { userId: true } } },
        });
        isOwner = slide?.AIPresentation.userId === userId;
      }

      if (!isOwner) {
        return res.status(403).send({ error: '无权访问此资源' });
      }

      next();
    } catch (error) {
      console.error('资源所有权检查错误:', error);
      return res.status(500).send({ error: '服务器内部错误' });
    }
  };
};

// 生成JWT token
export function generateToken(userId: string): string {
  const payload = {
    userId,
    iat: Math.floor(Date.now() / 1000),
    iss: config.app.name,
    aud: config.app.name,
  };

  const jwt = require('jsonwebtoken');
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  });
}

// 验证密码（未来扩展）
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  const bcrypt = require('bcrypt');
  return bcrypt.compare(password, hashedPassword);
}

// 哈希密码
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = require('bcrypt');
  return bcrypt.hash(password, 10);
}