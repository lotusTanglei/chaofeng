/**
 * 主页面入口
 * 单页应用架构 - 所有视图在 AppShell 中切换
 */

'use client';

import { AppShell } from '@/components/layout/AppShell';

export default function HomePage() {
  return <AppShell />;
}
