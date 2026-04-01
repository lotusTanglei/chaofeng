/**
 * AI生成演示文稿的类型定义
 */

// 设计风格
export interface DesignStyle {
  id: string;
  name: string;
  description: string;
  category: string;
  rules: string;
  colorPalette: ColorPalette;
  typography: Typography;
  spacing: Spacing;
  effects?: Effects;
  examples: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent?: string[];
}

export interface Typography {
  headingFont: string;
  bodyFont: string;
  headingSizes: number[];
  bodySize: number;
}

export interface Spacing {
  section: number;
  element: number;
  text: number;
}

export interface Effects {
  gradients?: string[];
  shadows?: string[];
  animations?: string[];
}

// AI演示文稿
export interface AIPresentation {
  id: string;
  title: string;
  description?: string;
  styleId: string;
  metadata?: PresentationMetadata;
  slides: AISlide[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PresentationMetadata {
  type?: string;
  duration?: number;
  targetAudience?: string;
}

// AI生成的幻灯片
export interface AISlide {
  id: string;
  presentationId: string;
  order: number;
  html: string;
  css: string;
  js?: string;
  title: string;
  description?: string;
  thumbnail?: string;
  annotations: ElementAnnotation[];
  version: number;
  updatedAt: Date;
}

// 元素注释
export interface ElementAnnotation {
  selector: string;
  description: string;
  editable: boolean;
  type: 'text' | 'image' | 'color' | 'size' | 'position';
  currentValue?: any;
  suggestions?: string[];
}

// AI生成请求
export interface GenerateRequest {
  prompt: string;
  styleId: string;
  slideCount: number;
  llmConfigId?: string;
  context?: {
    presentationType?: string;
    targetAudience?: string;
    duration?: number;
  };
}

// AI编辑请求
export interface EditRequest {
  slideId: string;
  instruction: string;
  currentCode: {
    html: string;
    css: string;
  };
  annotations: ElementAnnotation[];
}

// AI生成响应
export interface GenerateResponse {
  slides: Array<{
    html: string;
    css: string;
    js?: string;
    annotations: ElementAnnotation[];
    title: string;
    description?: string;
  }>;
  success: boolean;
  message?: string;
}

// AI编辑响应
export interface EditResponse {
  updatedCode: {
    html: string;
    css: string;
  };
  updatedAnnotations: ElementAnnotation[];
  success: boolean;
  message?: string;
}

// 流程分析
export interface FlowAnalysis {
  informationDensity: {
    slideIndex: number;
    density: number;
    status: 'low' | 'optimal' | 'high';
  }[];
  attentionCurve: {
    slideIndex: number;
    predictedAttention: number;
  }[];
  rhythm: {
    pacing: 'consistent' | 'varied' | 'monotonous';
    variety: number;
    engagement: number;
  };
  optimizations: OptimizationSuggestion[];
}

export interface OptimizationSuggestion {
  priority: 'high' | 'medium' | 'low';
  type: string;
  issue: string;
  solution: string;
  slideIndexes: number[];
  implementation?: string;
}
