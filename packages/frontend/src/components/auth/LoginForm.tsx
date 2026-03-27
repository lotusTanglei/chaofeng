'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';

export default function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState('test@chaofeng.com');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast({
        title: '登录失败',
        description: '请输入邮箱地址',
        variant: 'destructive',
      });
      return;
    }

    try {
      await login(trimmedEmail);
      toast({
        title: '登录成功',
        description: '正在进入演示文稿列表',
        variant: 'success',
      });
      router.push('/presentations');
    } catch (error) {
      const message = error instanceof Error ? error.message : '登录失败';
      toast({
        title: '登录失败',
        description: message,
        variant: 'destructive',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-cyan-400 block">
          邮箱
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="cyber-input w-full rounded-lg px-4 py-2 text-cyan-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50"
          placeholder="you@example.com"
          disabled={isLoading}
          required
        />
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="cyber-btn w-full"
      >
        {isLoading ? '🔄 登录中...' : '🚀 登入系统'}
      </button>
    </form>
  );
}
