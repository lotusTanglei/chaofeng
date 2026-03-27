// 直接使用数据库连接测试
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'prisma/data/chaofeng.db');
const db = new Database(dbPath);

console.log('🔍 测试模板数据...\n');

// 查询模板
const templates = db.prepare(`
  SELECT id, name, description
  FROM Template
  WHERE name IN ('科技未来', '商务精英', '创意无限')
  ORDER BY createdAt DESC
`).all();

console.log(`找到 ${templates.length} 个模板\n`);

for (const template of templates) {
  console.log(`\n📋 ${template.name} (${template.id})`);

  // 查询版式页
  const slides = db.prepare(`
    SELECT id, name, "order", LENGTH(content) as content_length
    FROM TemplateSlide
    WHERE templateId = ?
    ORDER BY "order"
  `).all(template.id);

  console.log(`   版式页数量: ${slides.length}`);

  for (const slide of slides) {
    console.log(`   - ${slide.name} (order: ${slide.order}, content: ${slide.content_length} 字符)`);

    // 解析 content 统计组件
    const content = db.prepare(`
      SELECT content FROM TemplateSlide WHERE id = ?
    `).get(slide.id);

    if (content && content.content) {
      try {
        const contentObj = JSON.parse(content.content);
        const components = contentObj.components || [];
        console.log(`     组件: ${components.length} 个`);

        const placeholders = components.filter(c => c.isPlaceholder);
        if (placeholders.length > 0) {
          console.log(`     占位符: ${placeholders.map(p => p.placeholderRole).join(', ')}`);
        }
      } catch (e) {
        console.log(`     解析失败`);
      }
    }
  }
}

db.close();
