import { z } from 'zod';

// 注册请求
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  name: z.string().min(2, '姓名至少2个字符').max(50, '姓名最多50个字符'),
});

// 登录请求
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
});

// API Key配置
export const apiKeySchema = z.object({
  apiKey: z.string().min(1, 'API Key不能为空'),
  apiProvider: z.string().min(1, '服务商不能为空'),
  apiUrl: z.string().url('请输入有效的URL').optional().or(z.literal('')),
  apiModel: z.string().min(1, '模型名称不能为空').optional().or(z.literal('')),
});

// 用户信息更新
export const updateProfileSchema = z.object({
  name: z.string().min(2, '姓名至少2个字符').max(50, '姓名最多50个字符').optional(),
  image: z.string().url('头像URL无效').optional(),
});

// 密码重置
export const resetPasswordSchema = z.object({
  currentPassword: z.string().min(1, '请输入当前密码'),
  newPassword: z.string().min(6, '新密码至少6个字符').max(100, '新密码最多100个字符'),
});

// 导出类型
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ApiKeyInput = z.infer<typeof apiKeySchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;