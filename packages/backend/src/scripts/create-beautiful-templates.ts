const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 删除旧的示例模板
async function cleanupOldTemplates() {
  await prisma.templateComponent.deleteMany({
    where: {
      templateSlide: {
        template: {
          name: {
            in: ['科技未来', '商务精英', '创意无限']
          }
        }
      }
    }
  });

  await prisma.templateSlide.deleteMany({
    where: {
      template: {
        name: {
          in: ['科技未来', '商务精英', '创意无限']
        }
      }
    }
  });

  await prisma.template.deleteMany({
    where: {
      name: {
        in: ['科技未来', '商务精英', '创意无限']
      }
    }
  });
}

async function createMinimalTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '极简主义',
      description: '少即是多，留白与精炼的现代美学',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#000000',
          secondary: '#666666',
          background: '#fafafa',
          text: '#1a1a1a',
          accent: '#e5e5e5'
        }
      })
    }
  });

  // 封面 - 大胆的留白
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 极简背景
          {
            id: 'cover-bg',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#fafafa',
            borderWidth: 0
          },
          // 右上角装饰小点
          {
            id: 'dot-1',
            type: 'shape',
            shapeType: 'circle',
            x: 850, y: 80,
            width: 8, height: 8,
            zIndex: 10,
            backgroundColor: '#000000',
            borderWidth: 0
          },
          {
            id: 'dot-2',
            type: 'shape',
            shapeType: 'circle',
            x: 870, y: 80,
            width: 8, height: 8,
            zIndex: 10,
            backgroundColor: '#cccccc',
            borderWidth: 0
          },
          {
            id: 'dot-3',
            type: 'shape',
            shapeType: 'circle',
            x: 890, y: 80,
            width: 8, height: 8,
            zIndex: 10,
            backgroundColor: '#e5e5e5',
            borderWidth: 0
          },
          // 左侧细线装饰
          {
            id: 'line-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 120, y: 270,
            width: 60, height: 2,
            zIndex: 10,
            backgroundColor: '#000000',
            borderWidth: 0
          },
          // 大标题 - 超大字号
          {
            id: 'cover-title',
            type: 'text',
            x: 200, y: 220,
            width: 600, height: 120,
            zIndex: 20,
            content: '',
            fontSize: 96,
            fontWeight: '300',
            color: '#000000',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题 - 小而精
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 200, y: 350,
            width: 400, height: 40,
            zIndex: 20,
            content: '',
            fontSize: 16,
            fontWeight: '400',
            color: '#666666',
            textAlign: 'left',
            letterSpacing: '4px',
            textTransform: 'uppercase',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 底部信息 - 极小
          {
            id: 'cover-info',
            type: 'text',
            x: 200, y: 480,
            width: 300, height: 30,
            zIndex: 20,
            content: '',
            fontSize: 12,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: '#fafafa',
      backgroundType: 'color'
    }
  });

  // 内容页 - 大字号 + 宽松间距
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'content-bg',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#fafafa',
            borderWidth: 0
          },
          // 页码
          {
            id: 'page-num',
            type: 'text',
            x: 880, y: 500,
            width: 60, height: 30,
            zIndex: 10,
            content: '01',
            fontSize: 14,
            fontWeight: '300',
            color: '#cccccc',
            textAlign: 'right'
          },
          // 标题 - 大而有力
          {
            id: 'content-title',
            type: 'text',
            x: 200, y: 120,
            width: 600, height: 100,
            zIndex: 20,
            content: '',
            fontSize: 72,
            fontWeight: '300',
            color: '#000000',
            textAlign: 'left',
            lineHeight: 1.1,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 正文 - 宽松行距
          {
            id: 'content-body',
            type: 'text',
            x: 200, y: 250,
            width: 560, height: 250,
            zIndex: 20,
            content: '',
            fontSize: 18,
            fontWeight: '300',
            color: '#333333',
            textAlign: 'left',
            lineHeight: 1.8,
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#fafafa',
      backgroundType: 'color'
    }
  });

  // 图片页 - 全屏冲击力
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image',
      content: JSON.stringify({
        components: [
          {
            id: 'image-bg',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#fafafa',
            borderWidth: 0
          },
          // 大图片占位符
          {
            id: 'main-image',
            type: 'image',
            x: 200, y: 80,
            width: 560, height: 380,
            zIndex: 10,
            src: '',
            alt: '主图',
            objectFit: 'cover',
            borderRadius: 0,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 图片下方文字说明
          {
            id: 'image-caption',
            type: 'text',
            x: 200, y: 480,
            width: 560, height: 30,
            zIndex: 20,
            content: '',
            fontSize: 12,
            fontWeight: '300',
            color: '#999999',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#fafafa',
      backgroundType: 'color'
    }
  });

  console.log(`✅ 极简主义模板创建完成`);
  return template;
}

async function createGradientFlowTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '流光溢彩',
      description: '梦幻渐变与有机形态的视觉诗',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#667eea',
          secondary: '#764ba2',
          background: '#0f0c29',
          text: '#ffffff',
          accent: '#f093fb'
        }
      })
    }
  });

  // 封面 - 流体渐变
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          // 深紫渐变背景
          {
            id: 'bg-gradient',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
            borderWidth: 0
          },
          // 大圆1 - 紫色
          {
            id: 'circle-1',
            type: 'shape',
            shapeType: 'circle',
            x: -100, y: -50,
            width: 500, height: 500,
            zIndex: 1,
            opacity: 0.4,
            backgroundColor: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            borderWidth: 0
          },
          // 大圆2 - 粉色
          {
            id: 'circle-2',
            type: 'shape',
            shapeType: 'circle',
            x: 600, y: 200,
            width: 600, height: 600,
            zIndex: 1,
            opacity: 0.3,
            backgroundColor: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            borderWidth: 0
          },
          // 中圆3 - 青色
          {
            id: 'circle-3',
            type: 'shape',
            shapeType: 'circle',
            x: 200, y: 350,
            width: 300, height: 300,
            zIndex: 1,
            opacity: 0.25,
            backgroundColor: 'linear-gradient(45deg, #4facfe 0%, #00f2fe 100%)',
            borderWidth: 0
          },
          // 标题容器 - 玻璃态效果
          {
            id: 'title-card',
            type: 'shape',
            shapeType: 'rectangle',
            x: 230, y: 180,
            width: 500, height: 180,
            zIndex: 10,
            opacity: 0.15,
            backgroundColor: '#ffffff',
            borderColor: 'rgba(255,255,255,0.3)',
            borderWidth: 1,
            borderRadius: 20
          },
          // 主标题
          {
            id: 'cover-title',
            type: 'text',
            x: 480, y: 230,
            width: 400, height: 80,
            zIndex: 20,
            content: '',
            fontSize: 64,
            fontWeight: '700',
            color: '#ffffff',
            textAlign: 'center',
            textShadow: '0 2px 10px rgba(0,0,0,0.3)',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 480, y: 290,
            width: 400, height: 40,
            zIndex: 20,
            content: '',
            fontSize: 18,
            fontWeight: '300',
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'center',
            letterSpacing: '3px',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 底部装饰线
          {
            id: 'bottom-line',
            type: 'shape',
            shapeType: 'rectangle',
            x: 330, y: 400,
            width: 300, height: 3,
            zIndex: 10,
            opacity: 0.6,
            backgroundColor: 'linear-gradient(90deg, #667eea 0%, #f093fb 100%)',
            borderWidth: 0,
            borderRadius: 2
          },
          // 作者信息
          {
            id: 'cover-author',
            type: 'text',
            x: 480, y: 430,
            width: 300, height: 30,
            zIndex: 20,
            content: '',
            fontSize: 14,
            fontWeight: '300',
            color: 'rgba(255,255,255,0.7)',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      backgroundType: 'gradient'
    }
  });

  // 内容页 - 渐变分割
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          // 背景
          {
            id: 'bg-gradient',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
            borderWidth: 0
          },
          // 左侧装饰条
          {
            id: 'left-bar',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 6, height: 540,
            zIndex: 5,
            backgroundColor: 'linear-gradient(180deg, #667eea 0%, #f093fb 100%)',
            borderWidth: 0
          },
          // 标题
          {
            id: 'content-title',
            type: 'text',
            x: 100, y: 80,
            width: 760, height: 70,
            zIndex: 20,
            content: '',
            fontSize: 56,
            fontWeight: '700',
            color: '#ffffff',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 分割线
          {
            id: 'divider',
            type: 'shape',
            shapeType: 'rectangle',
            x: 100, y: 160,
            width: 100, height: 3,
            zIndex: 10,
            backgroundColor: '#f093fb',
            borderWidth: 0,
            borderRadius: 2
          },
          // 正文
          {
            id: 'content-body',
            type: 'text',
            x: 100, y: 200,
            width: 760, height: 300,
            zIndex: 20,
            content: '',
            fontSize: 20,
            fontWeight: '300',
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
      backgroundType: 'gradient'
    }
  });

  // 双栏页
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '双栏页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'bg-gradient',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
            borderWidth: 0
          },
          // 左卡片
          {
            id: 'left-card',
            type: 'shape',
            shapeType: 'rectangle',
            x: 80, y: 100,
            width: 380, height: 340,
            zIndex: 5,
            opacity: 0.2,
            backgroundColor: '#ffffff',
            borderColor: 'rgba(102,126,234,0.5)',
            borderWidth: 1,
            borderRadius: 16
          },
          {
            id: 'left-body',
            type: 'text',
            x: 110, y: 130,
            width: 320, height: 280,
            zIndex: 10,
            content: '',
            fontSize: 16,
            fontWeight: '300',
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 右卡片
          {
            id: 'right-card',
            type: 'shape',
            shapeType: 'rectangle',
            x: 500, y: 100,
            width: 380, height: 340,
            zIndex: 5,
            opacity: 0.2,
            backgroundColor: '#ffffff',
            borderColor: 'rgba(240,147,251,0.5)',
            borderWidth: 1,
            borderRadius: 16
          },
          {
            id: 'right-body',
            type: 'text',
            x: 530, y: 130,
            width: 320, height: 280,
            zIndex: 10,
            content: '',
            fontSize: 16,
            fontWeight: '300',
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
      backgroundType: 'gradient'
    }
  });

  console.log(`✅ 流光溢彩模板创建完成`);
  return template;
}

async function createGeometricTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '几何美学',
      description: '包豪斯风格的几何构成与色彩游戏',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#FF6B6B',
          secondary: '#4ECDC4',
          background: '#FFE66D',
          text: '#2C3E50',
          accent: '#95E1D3'
        }
      })
    }
  });

  // 封面 - 几何构成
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
            id: 'bg-yellow',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 大红圆
          {
            id: 'red-circle',
            type: 'shape',
            shapeType: 'circle',
            x: -150, y: -100,
            width: 700, height: 700,
            zIndex: 1,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          // 青色三角形效果（用圆模拟）
          {
            id: 'teal-circle',
            type: 'shape',
            shapeType: 'circle',
            x: 750, y: 300,
            width: 500, height: 500,
            zIndex: 2,
            opacity: 0.85,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          },
          // 白色圆 - 负空间
          {
            id: 'white-circle',
            type: 'shape',
            shapeType: 'circle',
            x: 400, y: 200,
            width: 300, height: 300,
            zIndex: 10,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          // 标题 - 粗体有力
          {
            id: 'cover-title',
            type: 'text',
            x: 550, y: 330,
            width: 350, height: 100,
            zIndex: 20,
            content: '',
            fontSize: 72,
            fontWeight: '900',
            color: '#2C3E50',
            textAlign: 'left',
            textTransform: 'uppercase',
            lineHeight: 0.9,
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 副标题标签
          {
            id: 'subtitle-tag',
            type: 'shape',
            shapeType: 'rectangle',
            x: 560, y: 420,
            width: 120, height: 35,
            zIndex: 15,
            backgroundColor: '#2C3E50',
            borderRadius: 4
          },
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 620, y: 438,
            width: 100, height: 20,
            zIndex: 20,
            content: '',
            fontSize: 12,
            fontWeight: '600',
            color: '#FFFFFF',
            textAlign: 'center',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          // 几何装饰 - 小圆点阵列
          {
            id: 'dot-grid-1',
            type: 'shape',
            shapeType: 'circle',
            x: 80, y: 450,
            width: 12, height: 12,
            zIndex: 20,
            backgroundColor: '#2C3E50',
            borderWidth: 0
          },
          {
            id: 'dot-grid-2',
            type: 'shape',
            shapeType: 'circle',
            x: 110, y: 450,
            width: 12, height: 12,
            zIndex: 20,
            backgroundColor: '#2C3E50',
            borderWidth: 0
          },
          {
            id: 'dot-grid-3',
            type: 'shape',
            shapeType: 'circle',
            x: 140, y: 450,
            width: 12, height: 12,
            zIndex: 20,
            backgroundColor: '#95E1D3',
            borderWidth: 0
          },
          // 作者信息
          {
            id: 'cover-author',
            type: 'text',
            x: 80, y: 500,
            width: 200, height: 20,
            zIndex: 20,
            content: '',
            fontSize: 11,
            fontWeight: '500',
            color: '#2C3E50',
            textAlign: 'left',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: '#FFE66D',
      backgroundType: 'color'
    }
  });

  // 内容页 - 网格系统
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '内容页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'bg-yellow',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 顶部装饰条
          {
            id: 'top-bar',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 12,
            zIndex: 10,
            backgroundColor: '#2C3E50',
            borderWidth: 0
          },
          // 标题区
          {
            id: 'title-area',
            type: 'shape',
            shapeType: 'rectangle',
            x: 80, y: 60,
            width: 800, height: 90,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          {
            id: 'content-title',
            type: 'text',
            x: 100, y: 80,
            width: 760, height: 50,
            zIndex: 10,
            content: '',
            fontSize: 48,
            fontWeight: '900',
            color: '#2C3E50',
            textAlign: 'left',
            textTransform: 'uppercase',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 左侧色块
          {
            id: 'left-block',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 170,
            width: 200, height: 370,
            zIndex: 5,
            backgroundColor: '#FF6B6B',
            borderWidth: 0
          },
          // 主内容区
          {
            id: 'content-area',
            type: 'shape',
            shapeType: 'rectangle',
            x: 220, y: 170,
            width: 520, height: 370,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          {
            id: 'content-body',
            type: 'text',
            x: 250, y: 200,
            width: 460, height: 310,
            zIndex: 10,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#2C3E50',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 右侧装饰
          {
            id: 'right-circle',
            type: 'shape',
            shapeType: 'circle',
            x: 820, y: 280,
            width: 180, height: 180,
            zIndex: 5,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          }
        ]
      }),
      background: '#FFE66D',
      backgroundType: 'color'
    }
  });

  // 图片页 - 不对称布局
  await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片页',
      layoutType: 'image',
      content: JSON.stringify({
        components: [
          {
            id: 'bg-yellow',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0, y: 0,
            width: 960, height: 540,
            zIndex: 0,
            backgroundColor: '#FFE66D',
            borderWidth: 0
          },
          // 大图片
          {
            id: 'main-image',
            type: 'image',
            x: 100, y: 60,
            width: 550, height: 360,
            zIndex: 10,
            src: '',
            alt: '主图',
            objectFit: 'cover',
            borderRadius: 0,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          // 右上标题区
          {
            id: 'title-block',
            type: 'shape',
            shapeType: 'rectangle',
            x: 680, y: 60,
            width: 280, height: 120,
            zIndex: 5,
            backgroundColor: '#2C3E50',
            borderWidth: 0
          },
          {
            id: 'image-title',
            type: 'text',
            x: 700, y: 90,
            width: 240, height: 60,
            zIndex: 10,
            content: '',
            fontSize: 28,
            fontWeight: '900',
            color: '#FFFFFF',
            textAlign: 'left',
            textTransform: 'uppercase',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          // 右下说明区
          {
            id: 'desc-block',
            type: 'shape',
            shapeType: 'rectangle',
            x: 680, y: 200,
            width: 280, height: 220,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            borderWidth: 0
          },
          {
            id: 'image-desc',
            type: 'text',
            x: 700, y: 230,
            width: 240, height: 160,
            zIndex: 10,
            content: '',
            fontSize: 14,
            fontWeight: '400',
            color: '#2C3E50',
            textAlign: 'left',
            lineHeight: 1.6,
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          // 底部装饰圆
          {
            id: 'bottom-circle',
            type: 'shape',
            shapeType: 'circle',
            x: 100, y: 440,
            width: 100, height: 100,
            zIndex: 5,
            backgroundColor: '#4ECDC4',
            borderWidth: 0
          }
        ]
      }),
      background: '#FFE66D',
      backgroundType: 'color'
    }
  });

  console.log(`✅ 几何美学模板创建完成`);
  return template;
}

async function main() {
  console.log('🎨 重新设计精美模板...\n');

  try {
    // 清理旧模板
    console.log('🧹 清理旧模板...');
    await cleanupOldTemplates();

    // 创建新模板
    await createMinimalTemplate();
    await createGradientFlowTemplate();
    await createGeometricTemplate();

    console.log('\n✨ 新模板创建完成！');
    console.log('\n📊 模板列表:');
    const templates = await prisma.template.findMany({
      where: { isSystem: true },
      include: { _count: { select: { slides: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3
    });

    templates.forEach((t: any) => {
      console.log(`  - ${t.name}: ${t._count.slides} 个版式页`);
    });

    console.log('\n💡 设计亮点:');
    console.log('  1. 极简主义 - 大量留白 + 超大字号 + 精细间距');
    console.log('  2. 流光溢彩 - 梦幻渐变 + 有机形态 + 玻璃态效果');
    console.log('  3. 几何美学 - 包豪斯风格 + 大胆色彩 + 网格系统');

  } catch (error) {
    console.error('❌ 创建模板失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
