import { prisma } from './src/utils/db';

async function testTemplateData() {
  console.log('🔍 测试模板数据...\n');

  // 测试获取模板及其版式页
  const templates = await prisma.template.findMany({
    where: {
      name: {
        in: ['科技未来', '商务精英', '创意无限']
      }
    },
    include: {
      slides: {
        orderBy: {
          order: 'asc'
        },
        include: {
          components: true
        }
      }
    }
  });

  console.log(`找到 ${templates.length} 个模板\n`);

  for (const template of templates) {
    console.log(`\n📋 ${template.name} (${template.id})`);
    console.log(`   版式页数量: ${template.slides.length}`);

    for (const slide of template.slides) {
      console.log(`   - ${slide.name} (order: ${slide.order})`);

      // 解析 content 字段
      if (slide.content) {
        try {
          const contentObj = JSON.parse(slide.content);
          const components = contentObj.components || [];
          console.log(`     组件数量: ${components.length}`);

          // 统计占位符
          const placeholders = components.filter((c: any) => c.isPlaceholder);
          if (placeholders.length > 0) {
            console.log(`     占位符: ${placeholders.map((p: any) => p.placeholderRole).join(', ')}`);
          }
        } catch (e) {
          console.log(`     无法解析 content`);
        }
      }

      // 检查关联的组件
      if (slide.components && slide.components.length > 0) {
        console.log(`     关联组件记录: ${slide.components.length}`);
      }
    }
  }

  await prisma.$disconnect();
}

testTemplateData().catch(console.error);
