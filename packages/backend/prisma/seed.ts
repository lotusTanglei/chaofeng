import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/middleware/auth';
import { encrypt } from '../src/utils/encryption';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始数据库种子数据...');

  // 清空现有数据（开发环境）
  if (process.env.NODE_ENV === 'development') {
    console.log('🧹 清空现有数据...');
    await prisma.slide.deleteMany();
    await prisma.project.deleteMany();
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
      apiKey: encrypt('sk-test-openai-api-key'),
      apiProvider: 'openai',
    },
  });

  // 创建示例项目
  console.log('📁 创建示例项目...');
  const demoProject = await prisma.project.create({
    data: {
      title: '示例演示文稿',
      userId: testUser.id,
      isPublished: true,
      currentVersion: 1,
    },
  });

  // 创建示例幻灯片
  console.log('📄 创建示例幻灯片...');
  const slidesData = [
    {
      order: 0,
      content: {
        type: 'title',
        title: '欢迎使用 Chaofeng',
        subtitle: 'AI驱动的HTML幻灯片编辑器',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
    },
    {
      order: 1,
      content: {
        type: 'content',
        title: '核心功能',
        items: [
          'AI辅助生成幻灯片大纲和内容',
          '支持OpenAI和Claude API',
          '本地一键部署，保护隐私',
          '基于Reveal.js的专业导出',
          '拖拽排序和富文本编辑',
        ],
        background: '#f8fafc',
      },
    },
    {
      order: 2,
      content: {
        type: 'content',
        title: '技术栈',
        items: [
          '前端: Next.js 14 (CSR) + TypeScript + Tailwind CSS',
          '后端: Fastify + Prisma + PostgreSQL/SQLite',
          '编辑器: TipTap + dnd-kit + Zustand',
          '幻灯片: Reveal.js',
          'AI集成: OpenAI API / Claude API',
        ],
        background: '#f1f5f9',
      },
    },
    {
      order: 3,
      content: {
        type: 'code',
        title: '示例代码',
        language: 'typescript',
        code: `// Chaofeng API 示例
import { generatePresentation } from '@chaofeng/ai';

const presentation = await generatePresentation({
  topic: '人工智能的未来',
  slidesCount: 5,
  style: 'technical',
});

console.log('生成成功:', presentation);`,
        background: '#0f172a',
      },
    },
    {
      order: 4,
      content: {
        type: 'title',
        title: '开始创作吧！',
        subtitle: '让AI帮助您快速制作专业演示文稿',
        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      },
    },
  ];

  for (const slideData of slidesData) {
    await prisma.slide.create({
      data: {
        projectId: demoProject.id,
        order: slideData.order,
        content: slideData.content,
        background: slideData.content.background,
        schemaVersion: 1,
      },
    });
  }

  console.log('✅ 数据库种子数据完成！');
  console.log(`📧 测试用户: ${testUser.email}`);
  console.log(`🔑 密码: 无需密码（开发模式）`);
  console.log(`📊 项目数量: 1`);
  console.log(`📄 幻灯片数量: ${slidesData.length}`);
}

main()
  .catch((error) => {
    console.error('❌ 种子数据错误:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });