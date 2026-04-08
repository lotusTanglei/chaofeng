/**
 * 幻灯片 HTML 渲染包装器
 * 
 * 为 AI 生成的 HTML/CSS 提供完整的渲染环境：
 * - viewport meta 确保正确缩放
 * - CSS reset 消除浏览器默认样式
 * - 中文字体加载（Noto Sans SC）
 * - 正确的 body 样式（无滚动条、填满视口）
 */

export function buildSlideHtml(html: string, css: string): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700;900&family=Inter:wght@300;400;500;600;700;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
    }
    body {
      font-family: 'Inter', 'Noto Sans SC', system-ui, -apple-system, sans-serif;
      line-height: 1.5;
    }
    img, svg {
      display: block;
      max-width: 100%;
    }
  </style>
  <style>${css}</style>
</head>
<body>
  ${html}
</body>
</html>`;
}
