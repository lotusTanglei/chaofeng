'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import LoginForm from '@/components/auth/LoginForm';

export default function HomePage() {
  const router = useRouter();
  const { user, checkAuth } = useAuthStore();

  useEffect(() => {
    // 检查用户是否已登录
    const initAuth = async () => {
      const isAuthenticated = await checkAuth();
      if (isAuthenticated) {
        router.push('/presentations');
      }
    };

    initAuth();
  }, [checkAuth, router]);

  // 如果用户已登录，显示重定向状态
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">正在跳转到仪表板...</p>
        </div>
      </div>
    );
  }

  // 显示登录表单
  return (
    <div className="min-h-screen flex flex-col md:flex-row relative overflow-hidden">
      {/* 粒子背景 */}
      <div className="particles">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
            }}
          />
        ))}
      </div>

      {/* 左侧品牌区域 */}
      <div className="md:w-1/2 bg-gradient-to-br from-cyber-darker via-cyber-black to-cyber-dark p-12 flex flex-col justify-center relative z-10">
        {/* 装饰线条 */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-pink to-transparent opacity-50"></div>

        <div className="max-w-md mx-auto relative">
          {/* 发光效果背景 */}
          <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/10 to-neon-pink/10 blur-3xl"></div>

          <div className="relative">
            <h1 className="text-6xl font-bold mb-6 glitch-text neon-text-glow" data-text="CHAOFENG">
              <span className="text-gradient">CHAOFENG</span>
            </h1>
            <p className="text-xl mb-12 text-cyan-300/80 font-light tracking-wider">
              更适合 AI 时代的 HTML 幻灯片
            </p>

            <div className="space-y-6">
              <div className="flex items-center group">
                <div className="relative w-14 h-14 mr-4">
                  <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan to-neon-pink rounded-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl filter drop-shadow-[0_0_10px_rgba(0,255,245,0.8)]">🤖</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neon-cyan group-hover:text-neon-pink transition-colors">
                    AI 驱动内容生成
                  </h3>
                  <p className="text-gray-400 text-sm mt-1">输入主题，AI 自动生成幻灯片大纲和内容</p>
                </div>
                <div className="w-1 h-12 bg-gradient-to-b from-neon-cyan to-transparent"></div>
              </div>

              <div className="flex items-center group">
                <div className="relative w-14 h-14 mr-4">
                  <div className="absolute inset-0 bg-gradient-to-br from-neon-pink to-neon-purple rounded-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl filter drop-shadow-[0_0_10px_rgba(255,0,255,0.8)]">🔒</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neon-pink group-hover:text-neon-cyan transition-colors">
                    隐私优先设计
                  </h3>
                  <p className="text-gray-400 text-sm mt-1">本地部署，数据完全掌握在您手中</p>
                </div>
                <div className="w-1 h-12 bg-gradient-to-b from-neon-pink to-transparent"></div>
              </div>

              <div className="flex items-center group">
                <div className="relative w-14 h-14 mr-4">
                  <div className="absolute inset-0 bg-gradient-to-br from-neon-purple to-neon-cyan rounded-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl filter drop-shadow-[0_0_10px_rgba(188,19,254,0.8)]">🚀</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neon-purple group-hover:text-neon-pink transition-colors">
                    一键极速启动
                  </h3>
                  <p className="text-gray-400 text-sm mt-1">Windows/Mac 双击即用，无需复杂配置</p>
                </div>
                <div className="w-1 h-12 bg-gradient-to-b from-neon-purple to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧登录区域 */}
      <div className="md:w-1/2 p-12 flex items-center justify-center relative z-10">
        {/* 背景装饰 */}
        <div className="absolute inset-0 holographic opacity-30"></div>

        <div className="w-full max-w-md relative">
          {/* 卡片容器 */}
          <div className="cyber-panel p-8 scan-rectangle">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gradient mb-2">欢迎回来</h2>
              <p className="text-gray-400 mt-2">
                请输入您的邮箱地址开始使用
              </p>
            </div>

            <LoginForm />

            <div className="mt-8 pt-6 border-t border-cyan-900/50 text-center">
              <p className="text-sm text-gray-400 mb-2">
                当前运行在{' '}
                <span className="font-mono text-neon-cyan bg-cyan-950/50 px-2 py-1 rounded border border-cyan-900">
                  单机模式
                </span>
              </p>
              <p className="text-xs text-gray-500">
                测试账号:{' '}
                <span className="font-mono text-neon-pink">test@chaofeng.com</span>
              </p>
            </div>
          </div>

          {/* 底部装饰 */}
          <div className="flex justify-center gap-1 mt-4">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 bg-neon-cyan/50 rounded-full"
                style={{
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
