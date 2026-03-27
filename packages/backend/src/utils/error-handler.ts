/**
 * 错误处理辅助函数
 */

import type { FastifyReply } from 'fastify';

export interface APIError {
  code: string;
  message: string;
  statusCode: number;
  details?: any;
}

/**
 * 发送API错误响应
 */
export function sendAPIError(
  reply: FastifyReply,
  statusCode: number,
  error: string,
  message?: string,
  details?: any
): void {
  const errorResponse: APIError = {
    code: statusCode.toString(),
    message: message || error,
    statusCode,
  };

  if (details) {
    errorResponse.details = details;
  }

  reply.status(statusCode).send(errorResponse);
}

/**
 * 处理未知错误
 */
export function handleUnknownError(
  reply: FastifyReply,
  error: unknown,
  context: string
): void {
  console.error(`${context}:`, error);

  const message = error instanceof Error ? error.message : '未知错误';
  sendAPIError(reply, 500, '服务器错误', message);
}

/**
 * 验证请求体
 */
export function validateRequestBody<T>(
  body: any,
  requiredFields: (keyof T)[]
): { valid: boolean; missing?: string[] } {
  const missing: string[] = [];

  for (const field of requiredFields) {
    if (!body[field]) {
      missing.push(field as string);
    }
  }

  if (missing.length > 0) {
    return { valid: false, missing };
  }

  return { valid: true };
}
