const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 辅助函数：生成唯一ID
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 清理旧的模板
async function cleanupOldTemplates() {
  const templateNames = [
    '极简主义 · Minimalist',
    '流光溢彩 · Aurora',
    '几何美学 · Bauhaus',
    '东方禅意 · Zen',
    '科技未来 · Cyberpunk',
    '自然有机 · Organic'
  ];

  for (const name of templateNames) {
    await prisma.templateComponent.deleteMany({
      where: {
        templateSlide: {
          template: {
            name: {
              equals: name,
            }
          }
        }
      }
    });

    await prisma.templateSlide.deleteMany({
      where: {
        template: {
          name: {
            equals: name,
          }
        }
      }
    });

    await prisma.template.deleteMany({
      where: {
        name: {
          equals: name,
        }
      }
    });
  }

  console.log('✅ 已清理旧模板');
}

// ============================================
// 模板1: 极简主义 - Minimalist Luxury
// ============================================
async function createMinimalistTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '极简主义 · Minimalist',
      description: '极致留白 + 超大字号 + 精致细节，灵感来自Apple官网和瑞士国际主义风格',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#000000',
          secondary: '#666666',
          background: '#FFFFFF',
          foreground: '#1a1a1a',
          muted: '#f5f5f5',
          border: '#e5e5e5'
        }
      })
    }
  });

  console.log('📝 创建极简主义模板...');

  // 版式页1: 封面页 - 96px超大标题 + 大量留白
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 纯白背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 96px超大标题
          {
            id: generateId(),
            type: 'text',
            content: '极简主义',
            x: 120, y: 180,
            width: 720, height: 120,
            zIndex: 10,
            fontSize: 96,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left',
            lineHeight: 1.1,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题
          {
            id: generateId(),
            type: 'text',
            content: '少即是多',
            x: 120, y: 320,
            width: 400, height: 60,
            zIndex: 10,
            fontSize: 32,
            fontWeight: 'normal',
            color: '#666666',
            textAlign: 'left',
            lineHeight: 1.4,
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 右上角装饰点组
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 850, y: 80,
            width: 8, height: 8,
            zIndex: 5,
            backgroundColor: '#000000',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 870, y: 80,
            width: 8, height: 8,
            zIndex: 5,
            backgroundColor: '#CCCCCC',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 890, y: 80,
            width: 8, height: 8,
            zIndex: 5,
            backgroundColor: '#999999',
            borderWidth: 0
          },
          // 底部2px细线
          {
            id: generateId(),
            type: 'divider',
            x: 120, y: 480,
            width: 720, height: 2,
            zIndex: 5,
            color: '#e5e5e5',
            style: 'solid',
            thickness: 2
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#CCCCCC',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  // 版式页2: 内容页 - 72px标题 + 宽松间距
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 72px大标题
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 120, y: 80,
            width: 720, height: 90,
            zIndex: 10,
            fontSize: 72,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文内容
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容。极简主义强调留白的重要性，让内容有呼吸的空间。\n\n使用1.8倍行高，让文字更加易读。每个段落之间留出足够的间距，营造优雅的阅读体验。',
            x: 120, y: 200,
            width: 720, height: 200,
            zIndex: 10,
            fontSize: 20,
            fontWeight: 'normal',
            color: '#333333',
            textAlign: 'left',
            lineHeight: 1.8,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 底部装饰线
          {
            id: generateId(),
            type: 'divider',
            x: 120, y: 460,
            width: 200, height: 2,
            zIndex: 5,
            color: '#000000',
            style: 'solid',
            thickness: 2
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#CCCCCC',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  // 版式页3: 图片页 - 全屏图片 + 小说明
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image-focus',
      content: JSON.stringify({
        components: [
          // 全屏图片容器
          {
            id: generateId(),
            type: 'image',
            src: '',
            alt: '图片占位',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            objectFit: 'cover',
            borderRadius: 0,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 左下角白色说明卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'filled',
            x: 120, y: 400,
            width: 400, height: 100,
            zIndex: 10,
            backgroundColor: '#FFFFFF',
            borderRadius: 0,
            shadow: 'lg',
            padding: 24,
            borderWidth: 0
          },
          // 图片说明文字
          {
            id: generateId(),
            type: 'text',
            content: '图片说明文字',
            x: 144, y: 424,
            width: 352, height: 52,
            zIndex: 11,
            fontSize: 18,
            fontWeight: 'normal',
            color: '#333333',
            textAlign: 'left',
            lineHeight: 1.5,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#000000',
            textAlign: 'right'
          }
        ]
      }),
      background: '#f5f5f5',
      backgroundType: 'color'
    }
  });

  // 版式页4: 结束页 - 居中致谢
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 致谢文字
          {
            id: generateId(),
            type: 'text',
            content: '感谢观看',
            x: 120, y: 220,
            width: 720, height: 100,
            zIndex: 10,
            fontSize: 64,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center',
            lineHeight: 1.2
          },
          // 联系方式
          {
            id: generateId(),
            type: 'text',
            content: 'contact@example.com',
            x: 120, y: 340,
            width: 720, height: 40,
            zIndex: 10,
            fontSize: 20,
            fontWeight: 'normal',
            color: '#666666',
            textAlign: 'center',
            lineHeight: 1.5
          },
          // 底部装饰线
          {
            id: generateId(),
            type: 'divider',
            x: 380, y: 460,
            width: 200, height: 2,
            zIndex: 5,
            color: '#000000',
            style: 'solid',
            thickness: 2
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#CCCCCC',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  console.log('  ✅ 极简主义模板创建完成');
}

// ============================================
// 模板2: 流光溢彩 - Aurora Dreams
// ============================================
async function createAuroraTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '流光溢彩 · Aurora',
      description: '梦幻渐变 + 玻璃态 + 有机形态，灵感来自iOS毛玻璃和极光色彩',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#a855f7',
          secondary: '#ec4899',
          background: '#0f0c29',
          foreground: '#ffffff',
          muted: '#302b63',
          border: '#581c87'
        }
      })
    }
  });

  console.log('📝 创建流光溢彩模板...');

  // 版式页1: 封面页 - 多层渐变圆 + 玻璃态卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 渐变背景
          {
            id: generateId(),
            type: 'gradient',
            direction: 'diagonal',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            colors: ['#0f0c29', '#302b63', '#24243e'],
            style: 'linear'
          },
          // 大圆装饰1（粉紫渐变）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: -100, y: -100,
            width: 500, height: 500,
            zIndex: 1,
            backgroundColor: 'rgba(168, 85, 247, 0.3)',
            borderWidth: 0
          },
          // 大圆装饰2（粉红渐变）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 600, y: 200,
            width: 400, height: 400,
            zIndex: 1,
            backgroundColor: 'rgba(236, 72, 153, 0.2)',
            borderWidth: 0
          },
          // 玻璃态标题卡片
          {
            id: generateId(),
            type: 'glass',
            x: 280, y: 180,
            width: 400, height: 180,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            blur: 20,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 24
          },
          // 标题文字
          {
            id: generateId(),
            type: 'text',
            content: '流光溢彩',
            x: 320, y: 220,
            width: 320, height: 80,
            zIndex: 11,
            fontSize: 56,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'center',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题
          {
            id: generateId(),
            type: 'text',
            content: 'Aurora Dreams',
            x: 320, y: 300,
            width: 320, height: 40,
            zIndex: 11,
            fontSize: 24,
            fontWeight: 'normal',
            color: 'rgba(255, 255, 255, 0.8)',
            textAlign: 'center',
            lineHeight: 1.5,
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 底部渐变装饰线
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-right',
            x: 120, y: 480,
            width: 720, height: 4,
            zIndex: 5,
            colors: ['#a855f7', '#ec4899', '#a855f7'],
            style: 'linear'
          },
          // 页码（玻璃态效果）
          {
            id: generateId(),
            type: 'glass',
            x: 850, y: 490,
            width: 80, height: 35,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            blur: 10,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 12
          },
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 870, y: 500,
            width: 40, height: 20,
            zIndex: 11,
            fontSize: 16,
            fontWeight: '600',
            color: '#ffffff',
            textAlign: 'center'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      backgroundType: 'gradient'
    }
  });

  // 版式页2: 内容页 - 渐变背景 + 玻璃态内容卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 渐变背景
          {
            id: generateId(),
            type: 'gradient',
            direction: 'diagonal',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            colors: ['#0f0c29', '#302b63', '#24243e'],
            style: 'linear'
          },
          // 左侧渐变装饰条
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-bottom',
            x: 120, y: 80,
            width: 6, height: 380,
            zIndex: 5,
            colors: ['#a855f7', '#ec4899'],
            style: 'linear'
          },
          // 玻璃态内容卡片
          {
            id: generateId(),
            type: 'glass',
            x: 150, y: 80,
            width: 690, height: 380,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            blur: 20,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.15)',
            borderRadius: 20
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 190, y: 120,
            width: 610, height: 60,
            zIndex: 11,
            fontSize: 42,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'left',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容，使用玻璃态卡片包裹。\n\n梦幻的渐变背景与毛玻璃效果相结合，创造出流动、轻盈的视觉体验。',
            x: 190, y: 200,
            width: 610, height: 200,
            zIndex: 11,
            fontSize: 18,
            fontWeight: 'normal',
            color: 'rgba(255, 255, 255, 0.9)',
            textAlign: 'left',
            lineHeight: 1.7,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 右上角装饰圆
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 800, y: 100,
            width: 60, height: 60,
            zIndex: 2,
            backgroundColor: 'rgba(236, 72, 153, 0.25)',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 18,
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.6)',
            textAlign: 'right'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      backgroundType: 'gradient'
    }
  });

  // 版式页3: 双栏页 - 两个玻璃态卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '双栏页',
      layoutType: 'two-column',
      content: JSON.stringify({
        components: [
          // 渐变背景
          {
            id: generateId(),
            type: 'gradient',
            direction: 'diagonal',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            colors: ['#0f0c29', '#302b63', '#24243e'],
            style: 'linear'
          },
          // 左侧玻璃态卡片（粉紫渐变边框）
          {
            id: generateId(),
            type: 'glass',
            x: 80, y: 100,
            width: 380, height: 340,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            blur: 20,
            borderWidth: 2,
            borderColor: 'rgba(168, 85, 247, 0.4)',
            borderRadius: 24
          },
          // 左侧标题
          {
            id: generateId(),
            type: 'text',
            content: '左侧内容',
            x: 120, y: 140,
            width: 300, height: 50,
            zIndex: 11,
            fontSize: 32,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'left',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 左侧内容
          {
            id: generateId(),
            type: 'text',
            content: '这里是左侧内容区域。',
            x: 120, y: 210,
            width: 300, height: 200,
            zIndex: 11,
            fontSize: 16,
            fontWeight: 'normal',
            color: 'rgba(255, 255, 255, 0.85)',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 右侧玻璃态卡片（粉红渐变边框）
          {
            id: generateId(),
            type: 'glass',
            x: 500, y: 100,
            width: 380, height: 340,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            blur: 20,
            borderWidth: 2,
            borderColor: 'rgba(236, 72, 153, 0.4)',
            borderRadius: 24
          },
          // 右侧标题
          {
            id: generateId(),
            type: 'text',
            content: '右侧内容',
            x: 540, y: 140,
            width: 300, height: 50,
            zIndex: 11,
            fontSize: 32,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'left',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 右侧内容
          {
            id: generateId(),
            type: 'text',
            content: '这里是右侧内容区域。',
            x: 540, y: 210,
            width: 300, height: 200,
            zIndex: 11,
            fontSize: 16,
            fontWeight: 'normal',
            color: 'rgba(255, 255, 255, 0.85)',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 18,
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.6)',
            textAlign: 'right'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      backgroundType: 'gradient'
    }
  });

  // 版式页4: 结束页 - 渐变背景 + 光晕
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 渐变背景
          {
            id: generateId(),
            type: 'gradient',
            direction: 'diagonal',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            colors: ['#0f0c29', '#302b63', '#24243e'],
            style: 'linear'
          },
          // 中央圆形光晕
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 230, y: 120,
            width: 500, height: 500,
            zIndex: 1,
            backgroundColor: 'rgba(168, 85, 247, 0.15)',
            borderWidth: 0
          },
          // 致谢文字（玻璃态卡片）
          {
            id: generateId(),
            type: 'glass',
            x: 280, y: 190,
            width: 400, height: 160,
            zIndex: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            blur: 25,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 24
          },
          {
            id: generateId(),
            type: 'text',
            content: '感谢观看',
            x: 320, y: 230,
            width: 320, height: 80,
            zIndex: 11,
            fontSize: 48,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'center',
            lineHeight: 1.2
          },
          // 底部渐变线
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-right',
            x: 280, y: 480,
            width: 400, height: 4,
            zIndex: 5,
            colors: ['#a855f7', '#ec4899', '#a855f7'],
            style: 'linear'
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 18,
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.6)',
            textAlign: 'right'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      backgroundType: 'gradient'
    }
  });

  console.log('  ✅ 流光溢彩模板创建完成');
}

// ============================================
// 模板3: 几何美学 - Bauhaus Geometry
// ============================================
async function createBauhausTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '几何美学 · Bauhaus',
      description: '包豪斯几何构成 + 大胆色块 + 网格系统，灵感来自包豪斯设计和孟菲斯风格',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#FF6B6B',
          secondary: '#FFE66D',
          background: '#FFFFFF',
          foreground: '#2F2F2F',
          muted: '#F0F0F0',
          border: '#E0E0E0'
        }
      })
    }
  });

  console.log('📝 创建几何美学模板...');

  // 版式页1: 封面页 - 大圆 + 超粗标题
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 黄色背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 大红圆（左侧）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: -50, y: 100,
            width: 400, height: 400,
            zIndex: 1,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          // 青色圆（右侧）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 700, y: 200,
            width: 300, height: 300,
            zIndex: 1,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 白色负空间圆（中央）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 330, y: 170,
            width: 300, height: 300,
            zIndex: 2,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 超粗标题
          {
            id: generateId(),
            type: 'text',
            content: '几何美学',
            x: 100, y: 400,
            width: 760, height: 100,
            zIndex: 10,
            fontSize: 80,
            fontWeight: '900',
            color: '#2F2F2F',
            textAlign: 'left',
            lineHeight: 1,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 装饰小圆点
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 850, y: 80,
            width: 20, height: 20,
            zIndex: 5,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 880, y: 90,
            width: 12, height: 12,
            zIndex: 5,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: 'bold',
            color: '#2F2F2F',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFE66D',
      backgroundType: 'color'
    }
  });

  // 版式页2: 内容页 - 色条布局
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 白色背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 顶部红色色条
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 200,
            zIndex: 1,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          // 左侧青色色块
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 200,
            width: 120, height: 340,
            zIndex: 1,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 中央白色内容区
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 150, y: 60,
            width: 780, height: 420,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 190, y: 100,
            width: 700, height: 80,
            zIndex: 10,
            fontSize: 56,
            fontWeight: '900',
            color: '#2F2F2F',
            textAlign: 'left',
            lineHeight: 1.1,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容。几何美学强调色块的对比和构成的力量。\n\n大胆的色彩搭配和简洁的几何形状，创造出强烈的视觉冲击力。',
            x: 190, y: 200,
            width: 700, height: 220,
            zIndex: 10,
            fontSize: 20,
            fontWeight: '500',
            color: '#2F2F2F',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 装饰小三角形
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'triangle',
            x: 850, y: 400,
            width: 80, height: 80,
            zIndex: 2,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: 'bold',
            color: '#2F2F2F',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  // 版式页3: 图片页 - 不对称布局
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image-focus',
      content: JSON.stringify({
        components: [
          // 白色背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 大图片容器
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 600, height: 400,
            zIndex: 1,
            backgroundColor: '#E0E0E0',
            borderWidth: 0
          },
          // 图片占位符
          {
            id: generateId(),
            type: 'image',
            src: '',
            alt: '图片',
            x: 0, y: 0,
            width: 600, height: 400,
            zIndex: 2,
            objectFit: 'cover',
            borderRadius: 0,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 标题色块（右下）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 620, y: 280,
            width: 320, height: 120,
            zIndex: 5,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'text',
            content: '图片标题',
            x: 650, y: 320,
            width: 260, height: 40,
            zIndex: 10,
            fontSize: 32,
            fontWeight: 'bold',
            color: '#FFFFFF',
            textAlign: 'left',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 说明白块（底部）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 50, y: 420,
            width: 500, height: 100,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'text',
            content: '图片说明文字',
            x: 80, y: 450,
            width: 440, height: 40,
            zIndex: 10,
            fontSize: 18,
            fontWeight: '500',
            color: '#2F2F2F',
            textAlign: 'left',
            lineHeight: 1.4,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 装饰小圆
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 900, y: 50,
            width: 40, height: 40,
            zIndex: 3,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: 'bold',
            color: '#2F2F2F',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  // 版式页4: 结束页 - 几何色块
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 白色背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 左上红色块
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 300, height: 200,
            zIndex: 1,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          // 右下青色块
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 660, y: 340,
            width: 300, height: 200,
            zIndex: 1,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 中央黄色圆
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 480, y: 220,
            width: 200, height: 200,
            zIndex: 2,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 致谢文字
          {
            id: generateId(),
            type: 'text',
            content: '感谢观看',
            x: 230, y: 250,
            width: 500, height: 80,
            zIndex: 10,
            fontSize: 64,
            fontWeight: '900',
            color: '#2F2F2F',
            textAlign: 'center',
            lineHeight: 1
          },
          // 装饰小方块
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 200, y: 400,
            width: 60, height: 60,
            zIndex: 3,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 700, y: 100,
            width: 80, height: 80,
            zIndex: 3,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 24,
            fontWeight: 'bold',
            color: '#2F2F2F',
            textAlign: 'right'
          }
        ]
      }),
      background: '#FFFFFF',
      backgroundType: 'color'
    }
  });

  console.log('  ✅ 几何美学模板创建完成');
}

// ============================================
// 模板4: 东方禅意 - Oriental Zen
// ============================================
async function createZenTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '东方禅意 · Zen',
      description: '东方美学 + 留白意境 + 水墨质感，灵感来自日本和风和中国水墨画',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#E74C3C',
          secondary: '#2F2F2F',
          background: '#F5F5DC',
          foreground: '#2F2F2F',
          muted: '#E8E8E8',
          border: '#D0D0D0'
        }
      })
    }
  });

  console.log('📝 创建东方禅意模板...');

  // 版式页1: 封面页 - 水墨渐变 + 红色印章
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 米白背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#F5F5DC',
            borderWidth: 0
          },
          // 水墨渐变圆形装饰（底部）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 200, y: 300,
            width: 600, height: 400,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.05)',
            borderWidth: 0
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '东方禅意',
            x: 200, y: 180,
            width: 560, height: 120,
            zIndex: 10,
            fontSize: 72,
            fontWeight: 'normal',
            color: '#2F2F2F',
            textAlign: 'center',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题（小字）
          {
            id: generateId(),
            type: 'text',
            content: 'Oriental Zen',
            x: 200, y: 300,
            width: 560, height: 40,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#666666',
            textAlign: 'center',
            lineHeight: 1.5,
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 红色印章
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 800, y: 120,
            width: 80, height: 80,
            zIndex: 5,
            backgroundColor: '#E74C3C',
            borderWidth: 0,
            rotation: 45
          },
          {
            id: generateId(),
            type: 'text',
            content: '禅',
            x: 825, y: 145,
            width: 30, height: 30,
            zIndex: 6,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#FFFFFF',
            textAlign: 'center',
            rotation: 45
          },
          // 底部山水图案（用渐变模拟）
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-bottom',
            x: 0, y: 440,
            width: 960, height: 100,
            zIndex: 1,
            colors: ['rgba(47, 47, 47, 0)', 'rgba(47, 47, 47, 0.1)'],
            style: 'linear'
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 18,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'right'
          }
        ]
      }),
      background: '#F5F5DC',
      backgroundType: 'color'
    }
  });

  // 版式页2: 内容页 - 60:40不对称布局
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 米白背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#F5F5DC',
            borderWidth: 0
          },
          // 垂直分割线
          {
            id: generateId(),
            type: 'divider',
            x: 600, y: 80,
            width: 2, height: 380,
            zIndex: 5,
            color: 'rgba(47, 47, 47, 0.2)',
            style: 'solid',
            thickness: 2
          },
          // 左侧内容区（60%）
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 120, y: 120,
            width: 440, height: 80,
            zIndex: 10,
            fontSize: 56,
            fontWeight: 'normal',
            color: '#2F2F2F',
            textAlign: 'left',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容。东方禅意强调留白和不对称美。\n\n右侧40%留白营造出呼吸感和意境。文字简洁有力，让内容与空间对话。',
            x: 120, y: 220,
            width: 440, height: 200,
            zIndex: 10,
            fontSize: 20,
            fontWeight: '300',
            color: '#3F3F3F',
            textAlign: 'left',
            lineHeight: 1.8,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 右侧留白区小装饰
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 750, y: 200,
            width: 100, height: 100,
            zIndex: 2,
            backgroundColor: 'rgba(231, 76, 60, 0.1)',
            borderWidth: 0
          },
          // 红色印章装饰
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 800, y: 380,
            width: 50, height: 50,
            zIndex: 5,
            backgroundColor: '#E74C3C',
            borderWidth: 0,
            rotation: 45
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 18,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'right'
          }
        ]
      }),
      background: '#F5F5DC',
      backgroundType: 'color'
    }
  });

  // 版式页3: 图片页 - 圆形图片框
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image-focus',
      content: JSON.stringify({
        components: [
          // 米白背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#F5F5DC',
            borderWidth: 0
          },
          // 圆形图片框
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 280, y: 70,
            width: 400, height: 400,
            zIndex: 1,
            backgroundColor: '#E8E8E8',
            borderWidth: 0
          },
          // 图片
          {
            id: generateId(),
            type: 'image',
            src: '',
            alt: '图片',
            x: 280, y: 70,
            width: 400, height: 400,
            zIndex: 2,
            objectFit: 'cover',
            borderRadius: 0,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 图片说明
          {
            id: generateId(),
            type: 'text',
            content: '图片说明',
            x: 120, y: 360,
            width: 720, height: 40,
            zIndex: 10,
            fontSize: 24,
            fontWeight: '300',
            color: '#2F2F2F',
            textAlign: 'center',
            lineHeight: 1.5,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 水墨纹理装饰
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 100, y: 400,
            width: 150, height: 150,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.03)',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 750, y: 80,
            width: 120, height: 120,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.04)',
            borderWidth: 0
          },
          // 红色印章
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 800, y: 100,
            width: 50, height: 50,
            zIndex: 5,
            backgroundColor: '#E74C3C',
            borderWidth: 0,
            rotation: 45
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 18,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'right'
          }
        ]
      }),
      background: '#F5F5DC',
      backgroundType: 'color'
    }
  });

  // 版式页4: 结束页 - 墨梅意境
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 米白背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#F5F5DC',
            borderWidth: 0
          },
          // 墨梅图案（用圆形渐变模拟）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 250, y: 150,
            width: 180, height: 180,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.08)',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 350, y: 250,
            width: 120, height: 120,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.06)',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 550, y: 180,
            width: 150, height: 150,
            zIndex: 1,
            backgroundColor: 'rgba(47, 47, 47, 0.07)',
            borderWidth: 0
          },
          // 致谢文字
          {
            id: generateId(),
            type: 'text',
            content: '感谢',
            x: 200, y: 230,
            width: 560, height: 100,
            zIndex: 10,
            fontSize: 72,
            fontWeight: '300',
            color: '#2F2F2F',
            textAlign: 'center',
            lineHeight: 1.3
          },
          {
            id: generateId(),
            type: 'text',
            content: '观赏',
            x: 200, y: 310,
            width: 560, height: 60,
            zIndex: 10,
            fontSize: 48,
            fontWeight: '300',
            color: '#2F2F2F',
            textAlign: 'center',
            lineHeight: 1.3
          },
          // 红色印章
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 820, y: 400,
            width: 60, height: 60,
            zIndex: 5,
            backgroundColor: '#E74C3C',
            borderWidth: 0,
            rotation: 45
          },
          {
            id: generateId(),
            type: 'text',
            content: '禅',
            x: 845, y: 425,
            width: 10, height: 10,
            zIndex: 6,
            fontSize: 16,
            fontWeight: 'bold',
            color: '#FFFFFF',
            textAlign: 'center',
            rotation: 45
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 18,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'right'
          }
        ]
      }),
      background: '#F5F5DC',
      backgroundType: 'color'
    }
  });

  console.log('  ✅ 东方禅意模板创建完成');
}

// ============================================
// 模板5: 科技未来 - Cyberpunk Future
// ============================================
async function createCyberpunkTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '科技未来 · Cyberpunk',
      description: '赛博朋克 + 霓虹光效 + 电路板纹理，灵感来自银翼杀手和赛博朋克2077',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#00f3ff',
          secondary: '#ff00ff',
          background: '#0a0a0a',
          foreground: '#ffffff',
          muted: '#1a1a1a',
          border: '#333333'
        }
      })
    }
  });

  console.log('📝 创建科技未来模板...');

  // 版式页1: 封面页 - 网格背景 + 霓虹发光
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 深黑背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#0a0a0a',
            borderWidth: 0
          },
          // 网格图案
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'grid',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#00f3ff',
            size: 40,
            opacity: 0.1,
            rotation: 0
          },
          // 霓虹蓝装饰线（左上）
          {
            id: generateId(),
            type: 'divider',
            x: 120, y: 80,
            width: 200, height: 3,
            zIndex: 5,
            color: '#00f3ff',
            style: 'solid',
            thickness: 3
          },
          // 霓虹粉装饰线（右下）
          {
            id: generateId(),
            type: 'divider',
            x: 640, y: 460,
            width: 200, height: 3,
            zIndex: 5,
            color: '#ff00ff',
            style: 'solid',
            thickness: 3
          },
          // 标题（霓虹效果用大字重模拟）
          {
            id: generateId(),
            type: 'text',
            content: '科技未来',
            x: 120, y: 200,
            width: 720, height: 120,
            zIndex: 10,
            fontSize: 80,
            fontWeight: '900',
            color: '#00f3ff',
            textAlign: 'left',
            lineHeight: 1.1,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题（霓虹粉）
          {
            id: generateId(),
            type: 'text',
            content: 'CYBERPUNK FUTURE',
            x: 120, y: 330,
            width: 720, height: 50,
            zIndex: 10,
            fontSize: 32,
            fontWeight: 'bold',
            color: '#ff00ff',
            textAlign: 'left',
            lineHeight: 1.3,
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 角落装饰框
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 80, y: 60,
            width: 40, height: 40,
            zIndex: 5,
            backgroundColor: 'transparent',
            borderColor: '#00f3ff',
            borderWidth: 3
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 840, y: 440,
            width: 40, height: 40,
            zIndex: 5,
            backgroundColor: 'transparent',
            borderColor: '#ff00ff',
            borderWidth: 3
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#00f3ff',
            textAlign: 'right'
          }
        ]
      }),
      background: '#0a0a0a',
      backgroundType: 'color'
    }
  });

  // 版式页2: 内容页 - 电路板 + 胶囊卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 深黑背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#0a0a0a',
            borderWidth: 0
          },
          // 电路板图案（用网格模拟）
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'grid',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#ff00ff',
            size: 30,
            opacity: 0.08,
            rotation: 0
          },
          // 顶部霓虹装饰线
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-right',
            x: 0, y: 60,
            width: 960, height: 3,
            zIndex: 5,
            colors: ['#00f3ff', '#ff00ff', '#00f3ff'],
            style: 'linear'
          },
          // 胶囊状内容卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'outlined',
            x: 120, y: 100,
            width: 720, height: 360,
            zIndex: 10,
            backgroundColor: 'rgba(0, 243, 255, 0.05)',
            borderColor: '#00f3ff',
            borderWidth: 2,
            borderRadius: 20,
            shadow: 'none',
            padding: 30
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 150, y: 140,
            width: 660, height: 60,
            zIndex: 11,
            fontSize: 42,
            fontWeight: 'bold',
            color: '#00f3ff',
            textAlign: 'left',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容。赛博朋克风格强调高科技与低生活的对比。\n\n霓虹色彩、电路板纹理、全息边框，营造出未来的科技感。',
            x: 150, y: 220,
            width: 660, height: 200,
            zIndex: 11,
            fontSize: 18,
            fontWeight: 'normal',
            color: '#ffffff',
            textAlign: 'left',
            lineHeight: 1.7,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 装饰元素
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 100, y: 90,
            width: 3, height: 60,
            zIndex: 5,
            backgroundColor: '#ff00ff',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 857, y: 390,
            width: 3, height: 60,
            zIndex: 5,
            backgroundColor: '#00f3ff',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#ff00ff',
            textAlign: 'right'
          }
        ]
      }),
      background: '#0a0a0a',
      backgroundType: 'color'
    }
  });

  // 版式页3: 数据页 - 全息统计卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '数据页',
      layoutType: 'data',
      content: JSON.stringify({
        components: [
          // 深黑背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#0a0a0a',
            borderWidth: 0
          },
          // 网格图案
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'grid',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#00f3ff',
            size: 50,
            opacity: 0.06,
            rotation: 0
          },
          // 顶部标题
          {
            id: generateId(),
            type: 'text',
            content: '数据统计',
            x: 120, y: 80,
            width: 720, height: 50,
            zIndex: 10,
            fontSize: 36,
            fontWeight: 'bold',
            color: '#00f3ff',
            textAlign: 'center',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 全息统计卡片1
          {
            id: generateId(),
            type: 'card',
            variant: 'outlined',
            x: 80, y: 160,
            width: 260, height: 150,
            zIndex: 10,
            backgroundColor: 'rgba(0, 243, 255, 0.08)',
            borderColor: '#00f3ff',
            borderWidth: 2,
            borderRadius: 16,
            shadow: 'none',
            padding: 20
          },
          // 数字1
          {
            id: generateId(),
            type: 'stat',
            x: 100, y: 180,
            width: 220, height: 110,
            zIndex: 11,
            value: '98%',
            label: '完成率',
            color: '#00f3ff',
            size: 'xl',
            trend: 'up',
            prefix: '↑'
          },
          // 全息统计卡片2
          {
            id: generateId(),
            type: 'card',
            variant: 'outlined',
            x: 370, y: 160,
            width: 260, height: 150,
            zIndex: 10,
            backgroundColor: 'rgba(255, 0, 255, 0.08)',
            borderColor: '#ff00ff',
            borderWidth: 2,
            borderRadius: 16,
            shadow: 'none',
            padding: 20
          },
          // 数字2
          {
            id: generateId(),
            type: 'stat',
            x: 390, y: 180,
            width: 220, height: 110,
            zIndex: 11,
            value: '2.5K',
            label: '用户数',
            color: '#ff00ff',
            size: 'xl',
            trend: 'up',
            prefix: '+'
          },
          // 全息统计卡片3
          {
            id: generateId(),
            type: 'card',
            variant: 'outlined',
            x: 660, y: 160,
            width: 260, height: 150,
            zIndex: 10,
            backgroundColor: 'rgba(0, 243, 255, 0.08)',
            borderColor: '#00f3ff',
            borderWidth: 2,
            borderRadius: 16,
            shadow: 'none',
            padding: 20
          },
          // 数字3
          {
            id: generateId(),
            type: 'stat',
            x: 680, y: 180,
            width: 220, height: 110,
            zIndex: 11,
            value: '85%',
            label: '增长率',
            color: '#00f3ff',
            size: 'xl',
            trend: 'up'
          },
          // 进度条示例
          {
            id: generateId(),
            type: 'card',
            variant: 'outlined',
            x: 120, y: 340,
            width: 720, height: 100,
            zIndex: 10,
            backgroundColor: 'rgba(255, 0, 255, 0.05)',
            borderColor: '#ff00ff',
            borderWidth: 1,
            borderRadius: 12,
            shadow: 'none',
            padding: 20
          },
          {
            id: generateId(),
            type: 'progress',
            x: 150, y: 370,
            width: 660, height: 40,
            zIndex: 11,
            value: 75,
            max: 100,
            backgroundColor: '#1a1a1a',
            fillColor: '#ff00ff',
            showLabel: true
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#00f3ff',
            textAlign: 'right'
          }
        ]
      }),
      background: '#0a0a0a',
      backgroundType: 'color'
    }
  });

  // 版式页4: 结束页 - 霓虹光晕
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 深黑背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#0a0a0a',
            borderWidth: 0
          },
          // 中央霓虹光晕（用渐变圆模拟）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 330, y: 170,
            width: 300, height: 300,
            zIndex: 1,
            backgroundColor: 'rgba(0, 243, 255, 0.15)',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 380, y: 220,
            width: 200, height: 200,
            zIndex: 2,
            backgroundColor: 'rgba(255, 0, 255, 0.2)',
            borderWidth: 0
          },
          // 感谢文字
          {
            id: generateId(),
            type: 'text',
            content: '感谢观看',
            x: 120, y: 240,
            width: 720, height: 80,
            zIndex: 10,
            fontSize: 56,
            fontWeight: 'bold',
            color: '#00f3ff',
            textAlign: 'center',
            lineHeight: 1.2
          },
          // 底部霓虹线
          {
            id: generateId(),
            type: 'gradient',
            direction: 'to-right',
            x: 280, y: 460,
            width: 400, height: 3,
            zIndex: 5,
            colors: ['#00f3ff', '#ff00ff', '#00f3ff'],
            style: 'linear'
          },
          // 角落装饰
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 60, y: 60,
            width: 50, height: 50,
            zIndex: 5,
            backgroundColor: 'transparent',
            borderColor: '#00f3ff',
            borderWidth: 3
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 850, y: 430,
            width: 50, height: 50,
            zIndex: 5,
            backgroundColor: 'transparent',
            borderColor: '#ff00ff',
            borderWidth: 3
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 870, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#ff00ff',
            textAlign: 'right'
          }
        ]
      }),
      background: '#0a0a0a',
      backgroundType: 'color'
    }
  });

  console.log('  ✅ 科技未来模板创建完成');
}

// ============================================
// 模板6: 自然有机 - Organic Nature
// ============================================
async function createOrganicTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '自然有机 · Organic',
      description: '有机形态 + 自然色彩 + 柔和曲线，灵感来自生态设计和新拟态风格',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#4CAF50',
          secondary: '#81C784',
          background: '#E8F5E9',
          foreground: '#2F2F2F',
          muted: '#C8E6C9',
          border: '#A5D6A7'
        }
      })
    }
  });

  console.log('📝 创建自然有机模板...');

  // 版式页1: 封面页 - 有机曲线 + 叶片装饰
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 鼠尾草绿背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#E8F5E9',
            borderWidth: 0
          },
          // 波浪图案（用圆模拟）
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'waves',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#4CAF50',
            size: 80,
            opacity: 0.08,
            rotation: 0
          },
          // 新拟态卡片（标题）
          {
            id: generateId(),
            type: 'card',
            variant: 'elevated',
            x: 230, y: 150,
            width: 500, height: 200,
            zIndex: 10,
            backgroundColor: '#E8F5E9',
            borderColor: '#C8E6C9',
            borderWidth: 0,
            borderRadius: 30,
            shadow: 'lg',
            padding: 40,
            blur: 0
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '自然有机',
            x: 270, y: 200,
            width: 420, height: 100,
            zIndex: 11,
            fontSize: 64,
            fontWeight: 'bold',
            color: '#2E7D32',
            textAlign: 'center',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 装饰圆（模拟叶片）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 150, y: 100,
            width: 100, height: 100,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 730, y: 150,
            width: 120, height: 120,
            zIndex: 5,
            backgroundColor: '#A5D6A7',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 800, y: 380,
            width: 80, height: 80,
            zIndex: 5,
            backgroundColor: '#C8E6C9',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 80, y: 400,
            width: 60, height: 60,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '01',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: '600',
            color: '#4CAF50',
            textAlign: 'right'
          }
        ]
      }),
      background: '#E8F5E9',
      backgroundType: 'color'
    }
  });

  // 版式页2: 内容页 - 新拟态卡片
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'title-content',
      content: JSON.stringify({
        components: [
          // 鼠尾草绿背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#E8F5E9',
            borderWidth: 0
          },
          // 点状图案
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'dots',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#4CAF50',
            size: 30,
            opacity: 0.1,
            rotation: 0
          },
          // 新拟态内容卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'elevated',
            x: 120, y: 80,
            width: 720, height: 380,
            zIndex: 10,
            backgroundColor: '#E8F5E9',
            borderColor: '#C8E6C9',
            borderWidth: 0,
            borderRadius: 24,
            shadow: 'md',
            padding: 40,
            blur: 0
          },
          // 标题
          {
            id: generateId(),
            type: 'text',
            content: '章节标题',
            x: 160, y: 120,
            width: 640, height: 70,
            zIndex: 11,
            fontSize: 48,
            fontWeight: 'bold',
            color: '#2E7D32',
            textAlign: 'left',
            lineHeight: 1.2,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文
          {
            id: generateId(),
            type: 'text',
            content: '这里是正文内容。自然有机风格强调柔和的曲线和新拟态设计。\n\n使用柔和的阴影和圆润的边角，创造出温暖舒适的视觉体验。',
            x: 160, y: 210,
            width: 640, height: 200,
            zIndex: 11,
            fontSize: 20,
            fontWeight: 'normal',
            color: '#3F3F3F',
            textAlign: 'left',
            lineHeight: 1.7,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 装饰叶片圆
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 820, y: 100,
            width: 60, height: 60,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          // 柔和统计数字
          {
            id: generateId(),
            type: 'number',
            x: 780, y: 400,
            width: 120, height: 80,
            zIndex: 11,
            value: '100%',
            label: '自然',
            size: 'lg',
            color: '#4CAF50',
            weight: 'bold',
            decoration: 'circle'
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '02',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: '600',
            color: '#4CAF50',
            textAlign: 'right'
          }
        ]
      }),
      background: '#E8F5E9',
      backgroundType: 'color'
    }
  });

  // 版式页3: 图片页 - 圆角 + 叶片装饰
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image-focus',
      content: JSON.stringify({
        components: [
          // 鼠尾草绿背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#E8F5E9',
            borderWidth: 0
          },
          // 新拟态图片卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'elevated',
            x: 180, y: 70,
            width: 600, height: 320,
            zIndex: 10,
            backgroundColor: '#E8F5E9',
            borderColor: '#C8E6C9',
            borderWidth: 0,
            borderRadius: 24,
            shadow: 'lg',
            padding: 20,
            blur: 0
          },
          // 图片
          {
            id: generateId(),
            type: 'image',
            src: '',
            alt: '图片',
            x: 200, y: 90,
            width: 560, height: 280,
            zIndex: 11,
            objectFit: 'cover',
            borderRadius: 16,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 图片说明卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'elevated',
            x: 200, y: 410,
            width: 560, height: 80,
            zIndex: 10,
            backgroundColor: '#E8F5E9',
            borderColor: '#C8E6C9',
            borderWidth: 0,
            borderRadius: 16,
            shadow: 'sm',
            padding: 20,
            blur: 0
          },
          {
            id: generateId(),
            type: 'text',
            content: '图片说明',
            x: 220, y: 430,
            width: 520, height: 40,
            zIndex: 11,
            fontSize: 20,
            fontWeight: '500',
            color: '#2E7D32',
            textAlign: 'center',
            lineHeight: 1.4,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 叶片装饰圆
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 100, y: 120,
            width: 60, height: 60,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 820, y: 380,
            width: 80, height: 80,
            zIndex: 5,
            backgroundColor: '#A5D6A7',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 80, y: 440,
            width: 40, height: 40,
            zIndex: 5,
            backgroundColor: '#C8E6C9',
            borderWidth: 0
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '03',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: '600',
            color: '#4CAF50',
            textAlign: 'right'
          }
        ]
      }),
      background: '#E8F5E9',
      backgroundType: 'color'
    }
  });

  // 版式页4: 结束页 - 树叶图案
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'ending',
      content: JSON.stringify({
        components: [
          // 鼠尾草绿背景
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#E8F5E9',
            borderWidth: 0
          },
          // 波浪图案
          {
            id: generateId(),
            type: 'pattern',
            pattern: 'waves',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 1,
            color: '#4CAF50',
            size: 60,
            opacity: 0.1,
            rotation: 0
          },
          // 树叶装饰（用圆排列模拟）
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 200, y: 100,
            width: 120, height: 120,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 320, y: 80,
            width: 80, height: 80,
            zIndex: 5,
            backgroundColor: '#A5D6A7',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 700, y: 120,
            width: 100, height: 100,
            zIndex: 5,
            backgroundColor: '#C8E6C9',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 800, y: 400,
            width: 90, height: 90,
            zIndex: 5,
            backgroundColor: '#81C784',
            borderWidth: 0
          },
          {
            id: generateId(),
            type: 'shape',
            shapeType: 'circle',
            x: 80, y: 420,
            width: 70, height: 70,
            zIndex: 5,
            backgroundColor: '#A5D6A7',
            borderWidth: 0
          },
          // 致谢文字卡片
          {
            id: generateId(),
            type: 'card',
            variant: 'elevated',
            x: 280, y: 190,
            width: 400, height: 160,
            zIndex: 10,
            backgroundColor: '#E8F5E9',
            borderColor: '#C8E6C9',
            borderWidth: 0,
            borderRadius: 24,
            shadow: 'lg',
            padding: 30,
            blur: 0
          },
          {
            id: generateId(),
            type: 'text',
            content: '感谢观看',
            x: 320, y: 230,
            width: 320, height: 80,
            zIndex: 11,
            fontSize: 48,
            fontWeight: 'bold',
            color: '#2E7D32',
            textAlign: 'center',
            lineHeight: 1.2
          },
          // 底部装饰线
          {
            id: generateId(),
            type: 'divider',
            x: 330, y: 470,
            width: 300, height: 3,
            zIndex: 5,
            color: '#4CAF50',
            style: 'solid',
            thickness: 3
          },
          // 页码
          {
            id: generateId(),
            type: 'text',
            content: '04',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 11,
            fontSize: 20,
            fontWeight: '600',
            color: '#4CAF50',
            textAlign: 'right'
          }
        ]
      }),
      background: '#E8F5E9',
      backgroundType: 'color'
    }
  });

  console.log('  ✅ 自然有机模板创建完成');
}

// ============================================
// 主函数
// ============================================
async function main() {
  try {
    console.log('🚀 开始创建6个精美模板...\n');

    // 清理旧模板
    await cleanupOldTemplates();

    // 创建所有6个新模板
    await createMinimalistTemplate();
    await createAuroraTemplate();
    await createBauhausTemplate();
    await createZenTemplate();
    await createCyberpunkTemplate();
    await createOrganicTemplate();

    console.log('\n✅ 所有模板创建完成！');
    console.log('\n📊 模板统计：');
    console.log('  - 极简主义 · Minimalist: 4个版式页');
    console.log('  - 流光溢彩 · Aurora: 4个版式页');
    console.log('  - 几何美学 · Bauhaus: 4个版式页');
    console.log('  - 东方禅意 · Zen: 4个版式页');
    console.log('  - 科技未来 · Cyberpunk: 4个版式页');
    console.log('  - 自然有机 · Organic: 4个版式页');
    console.log('\n总计: 6个模板 × 4个版式页 = 24个版式页');
  } catch (error) {
    console.error('❌ 创建模板时出错:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
