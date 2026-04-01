/**
 * Slide 类型定义
 */

export interface SlideElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'video' | 'icon' | 'chart' | 'code' | 'audio' | 'button' | 'divider' | 'table' | 'progress' | 'markdown' | 'timeline' | 'card' | 'badge' | 'rating' | 'qrcode' | 'list' | 'quote' | 'link' | 'iframe' | 'glass' | 'stat' | 'gradient' | 'pattern' | 'number' | 'avatar' | 'tag';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  zIndex?: number;
  content?: string;
  text?: string;
  color?: string;
  backgroundColor?: string;
  style?: any;
  locked?: boolean;
}

// SlideComponent is an alias for SlideElement for backward compatibility
export type SlideComponent = SlideElement;

export interface Slide {
  id: string;
  presentationId: string;
  order: number;
  title: string;
  description?: string;
  html?: string;
  css?: string;
  js?: string;
  thumbnail?: string;
  elements?: SlideElement[];
  annotations?: ElementAnnotation[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ElementAnnotation {
  selector: string;
  description: string;
  editable: boolean;
  type: 'text' | 'image' | 'color' | 'size' | 'position';
  currentValue?: any;
  suggestions?: string[];
}

export interface ComponentTemplate {
  type: SlideElement['type'];
  defaultSize: { width: number; height: number };
  icon: string;
  label: string;
  category: string;
  defaultProps: Partial<SlideComponent>;
}
