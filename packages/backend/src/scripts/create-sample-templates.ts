const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTechTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '科技未来',
      description: '充满未来感的科技风格演示模板，适合技术分享、产品发布等场景',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#00f5ff',
          secondary: '#ff00aa',
          background: '#0a0e27',
          text: '#e0e0e0',
          accent: '#6366f1'
        },
        fonts: {
          heading: 'Inter, system-ui, sans-serif',
          body: 'Inter, system-ui, sans-serif'
        }
      })
    }
  });

  // 封面页
  const coverSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          {
            id: 'cover-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0a0e27 100%)',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-circle-1',
            type: 'shape',
            shapeType: 'circle',
            x: -100,
            y: -100,
            width: 400,
            height: 400,
            rotation: 0,
            zIndex: 1,
            opacity: 0.1,
            backgroundColor: '#00f5ff',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-circle-2',
            type: 'shape',
            shapeType: 'circle',
            x: 700,
            y: 300,
            width: 500,
            height: 500,
            rotation: 0,
            zIndex: 1,
            opacity: 0.05,
            backgroundColor: '#ff00aa',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-title',
            type: 'text',
            x: 480,
            y: 220,
            width: 800,
            height: 80,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 64,
            fontWeight: '700',
            color: '#00f5ff',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 480,
            y: 300,
            width: 600,
            height: 50,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 24,
            fontWeight: '400',
            color: '#b0b0b0',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          {
            id: 'cover-author',
            type: 'text',
            x: 480,
            y: 480,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#808080',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0a0e27 100%)',
      backgroundType: 'gradient'
    }
  });

  // 正文页 - 左图右文
  const contentSlide1 = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '图文页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'content-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: '#0a0e27',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'content-title-1',
            type: 'text',
            x: 50,
            y: 40,
            width: 860,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 42,
            fontWeight: '700',
            color: '#00f5ff',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'content-image-1',
            type: 'image',
            x: 50,
            y: 130,
            width: 400,
            height: 280,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            src: '',
            alt: '配图',
            objectFit: 'cover',
            borderRadius: 16,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          {
            id: 'content-body-1',
            type: 'text',
            x: 500,
            y: 130,
            width: 410,
            height: 280,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#e0e0e0',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#0a0e27',
      backgroundType: 'color'
    }
  });

  // 正文页 - 纯文本
  const contentSlide2 = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '纯文本页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'text-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: '#0a0e27',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'text-title-2',
            type: 'text',
            x: 50,
            y: 50,
            width: 860,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 42,
            fontWeight: '700',
            color: '#00f5ff',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'text-body-2',
            type: 'text',
            x: 50,
            y: 140,
            width: 860,
            height: 350,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 20,
            fontWeight: '400',
            color: '#e0e0e0',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#0a0e27',
      backgroundType: 'color'
    }
  });

  // 结束页
  const endSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'thank-you',
      content: JSON.stringify({
        components: [
          {
            id: 'end-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-circle-1',
            type: 'shape',
            shapeType: 'circle',
            x: 350,
            y: 150,
            width: 260,
            height: 260,
            rotation: 0,
            zIndex: 1,
            opacity: 0.1,
            backgroundColor: '#00f5ff',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-text-1',
            type: 'text',
            x: 480,
            y: 240,
            width: 400,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '感谢聆听',
            fontSize: 56,
            fontWeight: '700',
            color: '#00f5ff',
            textAlign: 'center',
            isPlaceholder: false
          },
          {
            id: 'end-text-2',
            type: 'text',
            x: 480,
            y: 320,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: 'Thank You',
            fontSize: 28,
            fontWeight: '400',
            color: '#ff00aa',
            textAlign: 'center',
            isPlaceholder: false
          },
          {
            id: 'end-contact',
            type: 'text',
            x: 480,
            y: 400,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 16,
            fontWeight: '400',
            color: '#808080',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
      backgroundType: 'gradient'
    }
  });

  console.log(`✅ 创建模板: ${template.name} (${template.id})`);
  return template;
}

async function createBusinessTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '商务精英',
      description: '专业简洁的商务风格模板，适合商务汇报、工作总结等正式场合',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#1e40af',
          secondary: '#3b82f6',
          background: '#ffffff',
          text: '#1f2937',
          accent: '#f59e0b'
        },
        fonts: {
          heading: 'Georgia, serif',
          body: 'Arial, sans-serif'
        }
      })
    }
  });

  // 封面页
  const coverSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          {
            id: 'cover-bar-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 120,
            height: 540,
            rotation: 0,
            zIndex: 1,
            opacity: 1,
            backgroundColor: '#1e40af',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-bar-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 8,
            height: 540,
            rotation: 0,
            zIndex: 2,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-line',
            type: 'shape',
            shapeType: 'rectangle',
            x: 160,
            y: 150,
            width: 80,
            height: 4,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-title',
            type: 'text',
            x: 160,
            y: 180,
            width: 720,
            height: 100,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 56,
            fontWeight: '700',
            color: '#1e40af',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 160,
            y: 280,
            width: 720,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 24,
            fontWeight: '400',
            color: '#6b7280',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          {
            id: 'cover-author',
            type: 'text',
            x: 160,
            y: 480,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#9ca3af',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: '#ffffff',
      backgroundType: 'color'
    }
  });

  // 目录页
  const tocSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '目录页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'toc-bar-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 120,
            height: 540,
            rotation: 0,
            zIndex: 1,
            opacity: 1,
            backgroundColor: '#1e40af',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'toc-bar-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 8,
            height: 540,
            rotation: 0,
            zIndex: 2,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'toc-title',
            type: 'text',
            x: 160,
            y: 60,
            width: 720,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '目录',
            fontSize: 48,
            fontWeight: '700',
            color: '#1e40af',
            textAlign: 'left',
            isPlaceholder: false
          },
          {
            id: 'toc-line',
            type: 'shape',
            shapeType: 'rectangle',
            x: 160,
            y: 120,
            width: 100,
            height: 3,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'toc-body',
            type: 'text',
            x: 160,
            y: 160,
            width: 720,
            height: 320,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 20,
            fontWeight: '400',
            color: '#374151',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#ffffff',
      backgroundType: 'color'
    }
  });

  // 内容页
  const contentSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '内容页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'content-bar-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 120,
            height: 540,
            rotation: 0,
            zIndex: 1,
            opacity: 1,
            backgroundColor: '#1e40af',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'content-bar-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 8,
            height: 540,
            rotation: 0,
            zIndex: 2,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'content-title',
            type: 'text',
            x: 160,
            y: 60,
            width: 720,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 42,
            fontWeight: '700',
            color: '#1e40af',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'content-body',
            type: 'text',
            x: 160,
            y: 150,
            width: 720,
            height: 350,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#374151',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#ffffff',
      backgroundType: 'color'
    }
  });

  // 结束页
  const endSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'thank-you',
      content: JSON.stringify({
        components: [
          {
            id: 'end-bar-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 120,
            height: 540,
            rotation: 0,
            zIndex: 1,
            opacity: 1,
            backgroundColor: '#1e40af',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-bar-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 8,
            height: 540,
            rotation: 0,
            zIndex: 2,
            opacity: 1,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-text-1',
            type: 'text',
            x: 160,
            y: 220,
            width: 720,
            height: 80,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '感谢聆听',
            fontSize: 64,
            fontWeight: '700',
            color: '#1e40af',
            textAlign: 'left',
            isPlaceholder: false
          },
          {
            id: 'end-text-2',
            type: 'text',
            x: 160,
            y: 300,
            width: 720,
            height: 50,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: 'Thank you for your attention',
            fontSize: 28,
            fontWeight: '400',
            color: '#6b7280',
            textAlign: 'left',
            isPlaceholder: false
          },
          {
            id: 'end-contact',
            type: 'text',
            x: 160,
            y: 400,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 16,
            fontWeight: '400',
            color: '#9ca3af',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: '#ffffff',
      backgroundType: 'color'
    }
  });

  console.log(`✅ 创建模板: ${template.name} (${template.id})`);
  return template;
}

async function createCreativeTemplate() {
  const template = await prisma.template.create({
    data: {
      name: '创意无限',
      description: '充满活力的创意风格模板，适合设计展示、创意提案等需要视觉冲击力的场合',
      isSystem: true,
      themeConfig: JSON.stringify({
        colors: {
          primary: '#ec4899',
          secondary: '#8b5cf6',
          background: '#fef2f2',
          text: '#1f2937',
          accent: '#f59e0b'
        },
        fonts: {
          heading: 'Poppins, sans-serif',
          body: 'Inter, sans-serif'
        }
      })
    }
  });

  // 封面页
  const coverSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 0,
      name: '封面页',
      layoutType: 'cover',
      content: JSON.stringify({
        components: [
          {
            id: 'cover-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-shape-1',
            type: 'shape',
            shapeType: 'circle',
            x: -80,
            y: -80,
            width: 350,
            height: 350,
            rotation: 0,
            zIndex: 1,
            opacity: 0.3,
            backgroundColor: '#ec4899',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-shape-2',
            type: 'shape',
            shapeType: 'circle',
            x: 700,
            y: 350,
            width: 400,
            height: 400,
            rotation: 0,
            zIndex: 1,
            opacity: 0.2,
            backgroundColor: '#8b5cf6',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-shape-3',
            type: 'shape',
            shapeType: 'rectangle',
            x: 700,
            y: -50,
            width: 200,
            height: 200,
            rotation: 45,
            zIndex: 1,
            opacity: 0.15,
            backgroundColor: '#f59e0b',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'cover-card',
            type: 'shape',
            shapeType: 'rectangle',
            x: 230,
            y: 120,
            width: 500,
            height: 300,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#ec4899',
            borderWidth: 3,
            borderRadius: 20
          },
          {
            id: 'cover-title',
            type: 'text',
            x: 480,
            y: 240,
            width: 420,
            height: 80,
            rotation: 0,
            zIndex: 11,
            opacity: 1,
            content: '',
            fontSize: 52,
            fontWeight: '700',
            color: '#ec4899',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'cover-subtitle',
            type: 'text',
            x: 480,
            y: 320,
            width: 420,
            height: 50,
            rotation: 0,
            zIndex: 11,
            opacity: 1,
            content: '',
            fontSize: 22,
            fontWeight: '400',
            color: '#8b5cf6',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'subtitle'
          },
          {
            id: 'cover-author',
            type: 'text',
            x: 480,
            y: 380,
            width: 320,
            height: 30,
            rotation: 0,
            zIndex: 11,
            opacity: 1,
            content: '',
            fontSize: 16,
            fontWeight: '400',
            color: '#9ca3af',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)',
      backgroundType: 'gradient'
    }
  });

  // 内容页 - 左右分栏
  const contentSlide1 = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 1,
      name: '双栏内容页',
      layoutType: 'content',
      content: JSON.stringify({
        components: [
          {
            id: 'content-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: '#fdf2f8',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'content-title',
            type: 'text',
            x: 480,
            y: 50,
            width: 860,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 44,
            fontWeight: '700',
            color: '#ec4899',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'content-card-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 50,
            y: 140,
            width: 400,
            height: 350,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#ec4899',
            borderWidth: 2,
            borderRadius: 16,
            isPlaceholder: false
          },
          {
            id: 'content-body-1',
            type: 'text',
            x: 250,
            y: 160,
            width: 340,
            height: 310,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#374151',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          },
          {
            id: 'content-card-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 510,
            y: 140,
            width: 400,
            height: 350,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#8b5cf6',
            borderWidth: 2,
            borderRadius: 16,
            isPlaceholder: false
          },
          {
            id: 'content-body-2',
            type: 'text',
            x: 710,
            y: 160,
            width: 340,
            height: 310,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#374151',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#fdf2f8',
      backgroundType: 'color'
    }
  });

  // 图片展示页
  const imageSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 2,
      name: '图片展示页',
      layoutType: 'image',
      content: JSON.stringify({
        components: [
          {
            id: 'image-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: '#fdf2f8',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'image-title',
            type: 'text',
            x: 50,
            y: 50,
            width: 860,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 44,
            fontWeight: '700',
            color: '#ec4899',
            textAlign: 'left',
            isPlaceholder: true,
            placeholderRole: 'title'
          },
          {
            id: 'image-card-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 50,
            y: 140,
            width: 270,
            height: 200,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#ec4899',
            borderWidth: 3,
            borderRadius: 12,
            isPlaceholder: false
          },
          {
            id: 'image-placeholder-1',
            type: 'image',
            x: 60,
            y: 150,
            width: 250,
            height: 180,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            src: '',
            alt: '图片1',
            objectFit: 'cover',
            borderRadius: 8,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          {
            id: 'image-card-2',
            type: 'shape',
            shapeType: 'rectangle',
            x: 345,
            y: 140,
            width: 270,
            height: 200,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#8b5cf6',
            borderWidth: 3,
            borderRadius: 12,
            isPlaceholder: false
          },
          {
            id: 'image-placeholder-2',
            type: 'image',
            x: 355,
            y: 150,
            width: 250,
            height: 180,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            src: '',
            alt: '图片2',
            objectFit: 'cover',
            borderRadius: 8,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          {
            id: 'image-card-3',
            type: 'shape',
            shapeType: 'rectangle',
            x: 640,
            y: 140,
            width: 270,
            height: 200,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            backgroundColor: '#ffffff',
            borderColor: '#f59e0b',
            borderWidth: 3,
            borderRadius: 12,
            isPlaceholder: false
          },
          {
            id: 'image-placeholder-3',
            type: 'image',
            x: 650,
            y: 150,
            width: 250,
            height: 180,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            src: '',
            alt: '图片3',
            objectFit: 'cover',
            borderRadius: 8,
            isPlaceholder: true,
            placeholderRole: 'image'
          },
          {
            id: 'image-caption',
            type: 'text',
            x: 480,
            y: 380,
            width: 860,
            height: 80,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 18,
            fontWeight: '400',
            color: '#6b7280',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'body'
          }
        ]
      }),
      background: '#fdf2f8',
      backgroundType: 'color'
    }
  });

  // 结束页
  const endSlide = await prisma.templateSlide.create({
    data: {
      templateId: template.id,
      order: 3,
      name: '结束页',
      layoutType: 'thank-you',
      content: JSON.stringify({
        components: [
          {
            id: 'end-bg-1',
            type: 'shape',
            shapeType: 'rectangle',
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            rotation: 0,
            zIndex: 0,
            opacity: 1,
            backgroundColor: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-shape-1',
            type: 'shape',
            shapeType: 'circle',
            x: 350,
            y: 120,
            width: 260,
            height: 260,
            rotation: 0,
            zIndex: 1,
            opacity: 0.2,
            backgroundColor: '#ec4899',
            borderWidth: 0,
            isPlaceholder: false
          },
          {
            id: 'end-emoji',
            type: 'text',
            x: 480,
            y: 200,
            width: 100,
            height: 80,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '🎨',
            fontSize: 64,
            fontWeight: '400',
            color: '#ec4899',
            textAlign: 'center',
            isPlaceholder: false
          },
          {
            id: 'end-text-1',
            type: 'text',
            x: 480,
            y: 300,
            width: 400,
            height: 60,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '感谢聆听',
            fontSize: 52,
            fontWeight: '700',
            color: '#ec4899',
            textAlign: 'center',
            isPlaceholder: false
          },
          {
            id: 'end-text-2',
            type: 'text',
            x: 480,
            y: 360,
            width: 400,
            height: 40,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: 'Let\'s create something amazing',
            fontSize: 22,
            fontWeight: '400',
            color: '#8b5cf6',
            textAlign: 'center',
            isPlaceholder: false
          },
          {
            id: 'end-contact',
            type: 'text',
            x: 480,
            y: 440,
            width: 400,
            height: 30,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            content: '',
            fontSize: 16,
            fontWeight: '400',
            color: '#9ca3af',
            textAlign: 'center',
            isPlaceholder: true,
            placeholderRole: 'author'
          }
        ]
      }),
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      backgroundType: 'gradient'
    }
  });

  console.log(`✅ 创建模板: ${template.name} (${template.id})`);
  return template;
}

async function main() {
  console.log('🎨 开始创建示例模板...\n');

  try {
    await createTechTemplate();
    await createBusinessTemplate();
    await createCreativeTemplate();

    console.log('\n✨ 所有模板创建完成！');
    console.log('\n📊 模板统计:');
    const templates = await prisma.template.findMany({
      where: { isSystem: true },
      include: { _count: { select: { slides: true } } }
    });

    templates.forEach((t: any) => {
      console.log(`  - ${t.name}: ${t._count.slides} 个版式页`);
    });
  } catch (error) {
    console.error('❌ 创建模板失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
