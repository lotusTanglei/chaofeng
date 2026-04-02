/**
 * 简单的 Markdown 预览组件
 */

'use client';

import React from 'react';

interface MarkdownPreviewProps {
  content: string;
  className?: string;
}

// 简单的 Markdown 解析函数
function parseMarkdown(md: string): string {
  let html = md;

  // 代码块
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-slate-800 rounded-lg p-4 overflow-x-auto my-4"><code>$2</code></pre>');
  html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-700 px-1.5 py-0.5 rounded text-cyan-400">$1</code>');

  // 标题
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-white mt-6 mb-2">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold text-white mt-8 mb-3">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-white mt-8 mb-4">$1</h1>');

  // 粗体和斜体
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // 列表
  html = html.replace(/^- (.+)$/gm, '<li class="text-gray-300 ml-4">$1</li>');
  html = html.replace(/^(\d+)\. (.+)$/gm, '<li class="text-gray-300 ml-4"><span class="text-cyan-400 mr-2">$1.</span>$2</li>');

  // 分隔线
  html = html.replace(/^---$/gm, '<hr class="border-white/10 my-6" />');

  // 段落
  html = html.split('\n\n').map(para => {
    if (para.startsWith('<h') || para.startsWith('<pre') || para.startsWith('<li')) {
      return para;
    }
    if (para.trim()) {
      return `<p class="text-gray-300 mb-4 leading-relaxed">${para}</p>`;
    }
    return '';
  }).join('\n');

  return html;
}

export function MarkdownPreview({ content, className = '' }: MarkdownPreviewProps) {
  const html = parseMarkdown(content);

  return (
    <div
      className={`prose prose-invert max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
