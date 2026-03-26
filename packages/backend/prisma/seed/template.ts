import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const templates = [
  {
    id: 'tpl-default-dark',
    name: '默认暗色',
    description: '深邃沉稳的暗色主题，适合大多数演示场景',
    isSystem: true,
    themeConfig: JSON.stringify({
      canvas: {
        background: '#0d1117',
        gridColor: 'rgba(255, 255, 255, 0.05)',
      },
      colors: {
        primary: '#00FFCC',
        secondary: '#FF00FF',
        text: '#E5E7EB',
        background: '#0d1117',
      },
    }),
  },
  {
    id: 'tpl-minimal-light',
    name: '极简亮色',
    description: '干净清爽的白灰主题，适合学术和正式汇报',
    isSystem: true,
    themeConfig: JSON.stringify({
      canvas: {
        background: '#FFFFFF',
        gridColor: 'rgba(0, 0, 0, 0.05)',
      },
      colors: {
        primary: '#2563EB',
        secondary: '#4F46E5',
        text: '#1F2937',
        background: '#F9FAFB',
      },
    }),
  },
  {
    id: 'tpl-cyberpunk',
    name: '赛博朋克',
    description: '充满未来感的霓虹配色，适合科技主义展示',
    isSystem: true,
    themeConfig: JSON.stringify({
      canvas: {
        background: '#060B19',
        gradient: 'linear-gradient(135deg, #060B19 0%, #1A0B2E 100%)',
        gridColor: 'rgba(0, 255, 204, 0.1)',
      },
      colors: {
        primary: '#00FFFF',
        secondary: '#FF00FF',
        text: '#FFFFFF',
        background: '#060B19',
      },
    }),
  }
];

async function main() {
  console.log('Start seeding templates...');
  for (const tpl of templates) {
    await prisma.template.upsert({
      where: { id: tpl.id },
      update: tpl,
      create: tpl,
    });
  }
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });