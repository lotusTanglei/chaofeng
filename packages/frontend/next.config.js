/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // 纯客户端渲染模式
  output: 'standalone',
  // 禁用服务端渲染
  experimental: {
    optimizeCss: false,
  },
  // 图片配置
  images: {
    domains: [],
    unoptimized: true, // 本地部署时不需要优化
  },
  // API代理（开发环境）
  async rewrites() {
    return process.env.NODE_ENV === 'development'
      ? [
          {
            source: '/api/:path*',
            destination: process.env.NEXT_PUBLIC_API_URL
              ? `${process.env.NEXT_PUBLIC_API_URL}/:path*`
              : 'http://localhost:3001/api/:path*',
          },
        ]
      : [];
  },
};

module.exports = nextConfig;