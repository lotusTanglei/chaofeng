/**
 * 添加3个预设设计风格到数据库
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始添加设计风格...');

  // 1. 极简奢华
  const minimalistLuxury = await prisma.designStyle.upsert({
    where: { id: 'minimalist-luxury' },
    update: {},
    create: {
      id: 'minimalist-luxury',
      name: '极简奢华',
      description: '极致留白，超大字号，精致细节',
      category: 'business',
      rules: `
# 极简奢华设计规则

## 核心原则
- 留白是最好的装饰
- 一个页面只有一个焦点
- 细节决定品质

## 布局
- 页边距：120px-160px
- 元素间距：40px-60px
- 标题区域占40-50%页面高度

## 字体
- 主标题：96px-120px，字重900
- 副标题：32px-48px，字重300-400
- 正文：20px-24px，行高1.8-2.0

## 颜色
- 主色：黑色
- 辅色：白色
- 点缀：灰色系
- 强调色：仅用于重要元素

## 细节
- 装饰线：2px宽度
- 装饰点：8px直径
- 过渡动画：300-500ms
      `,
      colorPalette: JSON.stringify({
        primary: '#000000',
        secondary: '#FFFFFF',
        background: '#FFFFFF',
        text: '#000000',
        accent: ['#666666', '#999999', '#CCCCCC'],
      }),
      typography: JSON.stringify({
        headingFont: 'Inter, system-ui, sans-serif',
        bodyFont: 'Inter, system-ui, sans-serif',
        headingSizes: [96, 120, 72, 48, 32],
        bodySize: 20,
      }),
      spacing: JSON.stringify({
        section: 160,
        element: 60,
        text: 24,
      }),
      effects: JSON.stringify({
        shadows: [
          '0 1px 3px rgba(0,0,0,0.12)',
          '0 4px 12px rgba(0,0,0,0.08)',
        ],
        animations: ['fade-in', 'slide-up'],
      }),
      examples: JSON.stringify([
        'https://example.com/minimalist-1',
        'https://example.com/minimalist-2',
      ]),
    },
  });

  console.log('✅ 极简奢华风格已添加');

  // 2. 流光溢彩
  const auroraDreams = await prisma.designStyle.upsert({
    where: { id: 'aurora-dreams' },
    update: {},
    create: {
      id: 'aurora-dreams',
      name: '流光溢彩',
      description: '梦幻渐变，毛玻璃效果，霓虹发光',
      category: 'creative',
      rules: `
# 流光溢彩设计规则

## 核心原则
- 渐变营造氛围
- 毛玻璃增加层次
- 光效突出重点

## 背景
- 使用线性渐变：135度角
- 推荐配色：深蓝到紫色
- 避免超过3种颜色

## 卡片效果
- 毛玻璃：backdrop-filter: blur(20px)
- 边框：1px solid rgba(255,255,255,0.2)
- 圆角：16px-24px
- 背景：rgba(255,255,255,0.1)

## 文字
- 阴影：text-shadow: 0 0 40px rgba(168,85,247,0.5)
- 大标题：64px-80px
- 毛玻璃卡片内文字用白色

## 颜色
- 主色：紫色系
- 辅助：粉色、蓝色
- 背景：深色渐变
      `,
      colorPalette: JSON.stringify({
        primary: '#A855F7',
        secondary: '#EC4899',
        background: '#0F0C29',
        text: '#FFFFFF',
        accent: ['#3B82F6', '#8B5CF6', '#EC4899'],
      }),
      typography: JSON.stringify({
        headingFont: 'Poppins, system-ui, sans-serif',
        bodyFont: 'Inter, system-ui, sans-serif',
        headingSizes: [80, 64, 48, 32, 24],
        bodySize: 18,
      }),
      spacing: JSON.stringify({
        section: 120,
        element: 40,
        text: 20,
      }),
      effects: JSON.stringify({
        gradients: [
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        ],
        shadows: [
          '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          '0 0 40px rgba(168, 85, 247, 0.5)',
        ],
        animations: ['glow', 'float', 'blur-in'],
      }),
      examples: JSON.stringify([
        'https://example.com/aurora-1',
        'https://example.com/aurora-2',
      ]),
    },
  });

  console.log('✅ 流光溢彩风格已添加');

  // 3. 科技未来
  const cyberpunkFuture = await prisma.designStyle.upsert({
    where: { id: 'cyberpunk-future' },
    update: {},
    create: {
      id: 'cyberpunk-future',
      name: '科技未来',
      description: '赛博朋克，霓虹蓝粉，HUD风格',
      category: 'tech',
      rules: `
# 科技未来设计规则

## 核心原则
- 深色背景+霓虹色
- 电路板网格
- HUD抬头显示风格

## 背景
- 主色：#0a0a0a
- 网格图案：
  \`\`\`css
  background-image:
    linear-gradient(rgba(0, 243, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 243, 255, 0.1) 1px, transparent 1px);
  background-size: 40px 40px;
  \`\`\`

## 霓虹效果
- 青色霓虹：#00f3ff
  \`\`\`css
  text-shadow: 0 0 10px #00f3ff, 0 0 20px #00f3ff, 0 0 40px #00f3ff;
  \`\`\`
- 粉色霓虹：#ff00ff
- 边框发光：box-shadow: 0 0 20px rgba(0, 243, 255, 0.3)

## HUD元素
- 边框：1px solid #00f3ff
- 内发光：inset 0 0 20px rgba(0, 243, 255, 0.2)
- 角标：矩形边角装饰

## 字体
- 标题：56px-72px，等宽字体
- 正文：16px-18px
- 颜色：青色、白色为主
      `,
      colorPalette: JSON.stringify({
        primary: '#00F3FF',
        secondary: '#FF00FF',
        background: '#0A0A0A',
        text: '#FFFFFF',
        accent: ['#00F3FF', '#FF00FF', '#FFFF00'],
      }),
      typography: JSON.stringify({
        headingFont: 'Courier New, monospace',
        bodyFont: 'Share Tech Mono, monospace',
        headingSizes: [72, 64, 48, 32, 24],
        bodySize: 16,
      }),
      spacing: JSON.stringify({
        section: 100,
        element: 32,
        text: 16,
      }),
      effects: JSON.stringify({
        shadows: [
          '0 0 10px #00f3ff',
          '0 0 20px #00f3ff',
          '0 0 40px #00f3ff',
          'inset 0 0 20px rgba(0, 243, 255, 0.2)',
        ],
        animations: ['scanline', 'glitch', 'hologram'],
      }),
      examples: JSON.stringify([
        'https://example.com/cyberpunk-1',
        'https://example.com/cyberpunk-2',
      ]),
    },
  });

  console.log('✅ 科技未来风格已添加');

  console.log('\n设计风格添加完成！');
  console.log('- 极简奢华 (minimalist-luxury)');
  console.log('- 流光溢彩 (aurora-dreams)');
  console.log('- 科技未来 (cyberpunk-future)');
}

main()
  .catch((e) => {
    console.error('错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
