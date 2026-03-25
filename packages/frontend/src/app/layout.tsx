import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import { Providers } from '@/components/providers';
import { ApiClientBridge } from '@/components/api-client-bridge';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Chaofeng - AI幻灯片编辑器',
  description: '用AI辅助快速生成HTML演示文稿，支持本地一键部署',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <Providers>
          <ApiClientBridge />
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
