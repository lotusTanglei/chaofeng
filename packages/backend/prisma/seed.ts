import { PrismaClient } from '@prisma/client';
import { encrypt } from '../src/utils/encryption';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始数据库种子数据...');

  // 清空现有数据（开发环境）
  if (process.env.NODE_ENV === 'development') {
    console.log('🧹 清空现有数据...');
    await prisma.generationHistory.deleteMany();
    await prisma.aISlide.deleteMany();
    await prisma.aIPresentation.deleteMany();
    await prisma.designStyle.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.session.deleteMany();
    await prisma.account.deleteMany();
    await prisma.user.deleteMany();
  }

  // 创建测试用户
  console.log('👤 创建测试用户...');
  const testUser = await prisma.user.create({
    data: {
      email: 'test@chaofeng.com',
      name: '测试用户',
      // 测试用的API Key（加密存储）
      apiKey: encrypt('sk-test-anthropic-api-key'),
      apiProvider: 'anthropic',
    },
  });

  // 创建设计风格
  console.log('🎨 创建设计风格...');

  // 1. 极简奢华
  const minimalistLuxury = await prisma.designStyle.create({
    data: {
      name: '极简奢华',
      description: '留白设计，超大字号，黑白灰色系，强调呼吸感和高端感',
      category: '商务',
      rules: `# 极简奢华设计风格指南

## 核心原则
1. **极端留白**: 元素之间的间距至少为标准间距的2倍
2. **超大字号**: 标题使用最小72px的字号，正文不小于24px
3. **黑白灰主色**: 使用黑色、白色和不同深度的灰色
4. **少即是多**: 每页不超过3个主要元素
5. **精致细节**: 使用细线、微妙阴影增加质感

## 色彩使用
- 背景：纯白 (#FFFFFF) 或 浅灰 (#F8F8F8)
- 主标题：纯黑 (#000000)
- 副标题/正文：深灰 (#333333)
- 强调色：中灰 (#666666)
- 装饰元素：浅灰 (#CCCCCC)

## 字体规范
- 标题：最小72px，字重700（Bold）
- 副标题：48px，字重600（SemiBold）
- 正文：24px，字重400（Regular）

## 布局规则
- 内容居中对齐
- 单页不超过3行文字
- 图片与文字间距至少60px
- 使用1px的细线作为分隔

## 动效（可选）
- 淡入淡出（fade in/out）
- 缓慢上浮（translateY）`,
      colorPalette: JSON.stringify({
        primary: '#000000',
        secondary: '#333333',
        background: '#FFFFFF',
        text: '#000000',
        accent: ['#CCCCCC', '#666666', '#999999'],
      }),
      typography: JSON.stringify({
        headingFont: 'Inter, system-ui, sans-serif',
        bodyFont: 'Inter, system-ui, sans-serif',
        headingSizes: [72, 48, 36],
        bodySize: 24,
      }),
      spacing: JSON.stringify({
        section: 120,
        element: 60,
        text: 30,
      }),
      effects: JSON.stringify({
        gradients: ['#FFFFFF', '#F8F8F8', '#F0F0F0'],
        shadows: ['0 1px 3px rgba(0,0,0,0.1)', '0 2px 8px rgba(0,0,0,0.05)'],
        animations: ['fadeIn 1s ease-in-out', 'slideUp 0.8s ease-out'],
      }),
      examples: JSON.stringify([
        '产品发布会',
        '品牌介绍',
        '高端商务提案',
        '艺术作品展示',
      ]),
    },
  });

  // 2. 流光溢彩
  const auroraDreams = await prisma.designStyle.create({
    data: {
      name: '流光溢彩',
      description: '渐变背景，毛玻璃效果，霓虹发光，梦幻科技感',
      category: '创意',
      rules: `# 流光溢彩设计风格指南

## 核心原则
1. **渐变背景**: 使用流动的渐变色作为背景
2. **毛玻璃**: 卡片和面板使用backdrop-filter: blur效果
3. **霓虹发光**: 标题和重点元素使用发光效果
4. **透明层次**: 使用不同透明度创建深度
5. **动态效果**: 强调动画和过渡效果

## 色彩使用
- 背景：紫蓝渐变 (linear-gradient(135deg, #667eea 0%, #764ba2 100%))
- 主标题：白色 + 发光
- 副标题：浅紫 #E0E0FF
- 强调色：霓虹粉 #FF00FF
- 卡片背景：rgba(255, 255, 255, 0.1)

## 字体规范
- 标题：56px，字重700，添加text-shadow
- 副标题：40px，字重600
- 正文：20px，字重400

## 布局规则
- 内容居中对齐
- 使用圆角卡片（border-radius: 20px）
- 卡片间距至少40px
- 添加浮动动画效果

## 动效（推荐）
- 背景渐变动画
- 卡片悬浮放大
- 文字霓虹闪烁
- 渐入效果`,
      colorPalette: JSON.stringify({
        primary: '#667eea',
        secondary: '#764ba2',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        text: '#FFFFFF',
        accent: ['#FF00FF', '#00FFFF', '#FFD700'],
      }),
      typography: JSON.stringify({
        headingFont: 'Inter, system-ui, sans-serif',
        bodyFont: 'Inter, system-ui, sans-serif',
        headingSizes: [56, 40, 28],
        bodySize: 20,
      }),
      spacing: JSON.stringify({
        section: 80,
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
          '0 0 20px rgba(102, 126, 234, 0.5)',
          '0 0 40px rgba(255, 0, 255, 0.3)',
        ],
        animations: [
          'gradientFlow 3s ease infinite',
          'float 3s ease-in-out infinite',
          'neonPulse 2s ease-in-out infinite',
        ],
      }),
      examples: JSON.stringify([
        '科技产品发布',
        '创意提案',
        '艺术展示',
        '未来主题演讲',
      ]),
    },
  });

  // 3. 科技未来
  const cyberpunkFuture = await prisma.designStyle.create({
    data: {
      name: '科技未来',
      description: '赛博朋克，HUD风格，霓虹蓝粉，未来科技感',
      category: '科技',
      rules: `# 科技未来设计风格指南

## 核心原则
1. **HUD界面**: 模拟抬头显示界面元素
2. **网格背景**: 使用科技感网格作为背景
3. **霓虹边框**: 蓝粉色霓虹灯边框效果
4. **数据可视化**: 添加装饰性的数据展示元素
5. **未来感**: 使用扫描线、故障艺术等效果

## 色彩使用
- 背景：深蓝黑 (#0A0E27)
- 主标题：霓虹蓝 (#00FFFF)
- 副标题：霓虹粉 (#FF1493)
- 强调色：亮绿 (#00FF00)
- 边框：蓝粉渐变

## 字体规范
- 标题：52px，字重700，使用等宽字体
- 副标题：36px，字重600
- 正文：18px，字重400，等宽字体

## 布局规则
- 内容居中对齐
- 使用HUD边框装饰
- 添加角落装饰元素
- 包含数据展示区域

## 动效（推荐）
- 扫描线效果
- 故障效果（glitch）
- 霓虹闪烁
- 数据滚动`,
      colorPalette: JSON.stringify({
        primary: '#00FFFF',
        secondary: '#FF1493',
        background: '#0A0E27',
        text: '#00FFFF',
        accent: ['#00FF00', '#FF00FF', '#FFFF00'],
      }),
      typography: JSON.stringify({
        headingFont: 'Courier New, monospace',
        bodyFont: 'Courier New, monospace',
        headingSizes: [52, 36, 24],
        bodySize: 18,
      }),
      spacing: JSON.stringify({
        section: 80,
        element: 40,
        text: 16,
      }),
      effects: JSON.stringify({
        gradients: [
          'linear-gradient(90deg, #00FFFF 0%, #FF1493 100%)',
          'linear-gradient(45deg, #00FF00 0%, #00FFFF 100%)',
        ],
        shadows: [
          '0 0 10px #00FFFF, 0 0 20px #00FFFF, 0 0 30px #00FFFF',
          '0 0 10px #FF1493, 0 0 20px #FF1493',
        ],
        animations: [
          'scanline 8s linear infinite',
          'glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite',
          'neonFlicker 1.5s infinite alternate',
        ],
      }),
      examples: JSON.stringify([
        '技术分享会',
        '产品功能介绍',
        '科技趋势报告',
        '数据可视化展示',
      ]),
    },
  });

  console.log('✅ 数据库种子数据完成！');
  console.log(`📧 测试用户: ${testUser.email}`);
  console.log(`🔑 密码: 无需密码（开发模式）`);
  console.log(`🎨 设计风格数量: 3`);
  console.log(`   - ${minimalistLuxury.name} (${minimalistLuxury.id})`);
  console.log(`   - ${auroraDreams.name} (${auroraDreams.id})`);
  console.log(`   - ${cyberpunkFuture.name} (${cyberpunkFuture.id})`);
}

main()
  .catch((error) => {
    console.error('❌ 种子数据错误:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
