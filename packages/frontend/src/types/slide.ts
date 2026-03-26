// 幻灯片组件类型
export type ComponentType =
  | 'text'
  | 'image'
  | 'shape'
  | 'chart'
  | 'code'
  | 'video'
  | 'markdown'
  | 'audio'
  | 'button'
  | 'icon'
  | 'divider'
  | 'table'
  | 'progress'
  | 'timeline'
  | 'card'
  | 'badge'
  | 'rating'
  | 'qrcode'
  | 'list'
  | 'quote'
  | 'link'
  | 'iframe'
  | 'glass'        // ⭐ 新增：玻璃态卡片
  | 'stat'         // ⭐ 新增：统计数字
  | 'gradient'     // ⭐ 新增：渐变背景
  | 'pattern'      // ⭐ 新增：几何图案
  | 'number'       // ⭐ 新增：数字强调
  | 'avatar'       // ⭐ 新增：头像
  | 'tag';         // ⭐ 新增：标签组

// 动画类型
export type AnimationType =
  | 'none'
  | 'fadeIn'
  | 'fadeOut'
  | 'slideInLeft'
  | 'slideInRight'
  | 'slideInUp'
  | 'slideInDown'
  | 'scaleIn'
  | 'scaleOut'
  | 'rotateIn'
  | 'bounceIn'
  | 'flipIn'
  | 'zoomIn';

export type EasingFunction = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out';

// 动画配置
export interface Animation {
  type: AnimationType;
  duration: number; // 毫秒
  delay?: number;
  easing?: EasingFunction;
}

// 幻灯片过渡类型
export type TransitionType =
  | 'none'
  | 'fade'
  | 'slide'
  | 'zoom'
  | 'slideLeft'
  | 'slideRight'
  | 'slideUp'
  | 'slideDown'
  | 'scale'
  | 'rotate';

// 幻灯片过渡配置
export interface Transition {
  type: TransitionType;
  duration: number; // 毫秒
  easing?: EasingFunction;
}

// 基础组件属性
export interface BaseComponent {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  zIndex?: number;
  locked?: boolean;
  visible?: boolean;
  animation?: Animation; // 入场动画
}

// 文本组件
export interface TextComponent extends BaseComponent {
  type: 'text';
  content: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  color: string;
  textAlign: 'left' | 'center' | 'right';
  lineHeight?: number;
}

// 图片组件
export interface ImageComponent extends BaseComponent {
  type: 'image';
  src: string;
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  borderRadius?: number;
}

// 形状组件
export interface ShapeComponent extends BaseComponent {
  type: 'shape';
  shapeType: 'rectangle' | 'circle' | 'triangle' | 'star' | 'arrow';
  backgroundColor: string;
  borderColor?: string;
  borderWidth?: number;
}

// 图表组件
export interface ChartComponent extends BaseComponent {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar';
  data: any[];
  options?: any;
}

// 代码组件
export interface CodeComponent extends BaseComponent {
  type: 'code';
  content: string;
  language: string;
  theme?: 'dark' | 'light';
}

// 视频组件
export interface VideoComponent extends BaseComponent {
  type: 'video';
  src: string;
  autoplay?: boolean;
  controls?: boolean;
  loop?: boolean;
}

// Markdown 组件
export interface MarkdownComponent extends BaseComponent {
  type: 'markdown';
  content: string;
  theme?: 'dark' | 'light';
}

// 音频组件
export interface AudioComponent extends BaseComponent {
  type: 'audio';
  src: string;
  autoplay?: boolean;
  loop?: boolean;
  controls?: boolean;
}

// 按钮组件
export interface ButtonComponent extends BaseComponent {
  type: 'button';
  text: string;
  backgroundColor: string;
  textColor: string;
  borderRadius?: number;
  action?: 'link' | 'slide' | 'none';
  linkUrl?: string;
  targetSlide?: number;
}

// 图标组件
export interface IconComponent extends BaseComponent {
  type: 'icon';
  icon: string;
  size: number;
  color: string;
}

// 分割线组件
export interface DividerComponent extends BaseComponent {
  type: 'divider';
  color: string;
  style: 'solid' | 'dashed' | 'dotted';
  thickness: number;
}

// 表格组件
export interface TableComponent extends BaseComponent {
  type: 'table';
  headers: string[];
  rows: string[][];
  headerBackgroundColor: string;
  headerTextColor: string;
  borderColor: string;
}

// 进度条组件
export interface ProgressComponent extends BaseComponent {
  type: 'progress';
  value: number;
  max: number;
  backgroundColor: string;
  fillColor: string;
  showLabel?: boolean;
}

// 时间轴组件
export interface TimelineComponent extends BaseComponent {
  type: 'timeline';
  events: Array<{
    date: string;
    title: string;
    description?: string;
  }>;
  orientation: 'horizontal' | 'vertical';
  lineColor: string;
}

// 徽章组件
export interface BadgeComponent extends BaseComponent {
  type: 'badge';
  text: string;
  color: string;
  variant: 'solid' | 'outline' | 'dot';
  size: 'small' | 'medium' | 'large';
}

// 评分组件
export interface RatingComponent extends BaseComponent {
  type: 'rating';
  value: number;
  max: number;
  color: string;
  size: number;
  readonly?: boolean;
}

// 二维码组件
export interface QRCodeComponent extends BaseComponent {
  type: 'qrcode';
  content: string;
  size: number;
  fillColor: string;
  backgroundColor: string;
}

// 列表组件
export interface ListComponent extends BaseComponent {
  type: 'list';
  items: string[];
  listStyle: 'bullet' | 'number' | 'check' | 'arrow';
  textColor: string;
  fontSize: number;
}

// 引用组件
export interface QuoteComponent extends BaseComponent {
  type: 'quote';
  text: string;
  author?: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}

// 链接组件
export interface LinkComponent extends BaseComponent {
  type: 'link';
  text: string;
  url: string;
  color: string;
  underline?: boolean;
  openInNewTab?: boolean;
}

// iframe组件
export interface IframeComponent extends BaseComponent {
  type: 'iframe';
  src: string;
  allowFullscreen?: boolean;
}

// 组件联合类型
export type SlideComponent =
  | TextComponent
  | ImageComponent
  | ShapeComponent
  | ChartComponent
  | CodeComponent
  | VideoComponent
  | MarkdownComponent
  | AudioComponent
  | ButtonComponent
  | ButtonComponentEnhanced
  | IconComponent
  | IconComponentEnhanced
  | DividerComponent
  | DividerComponentEnhanced
  | TableComponent
  | ProgressComponent
  | TimelineComponent
  | CardComponent
  | BadgeComponent
  | BadgeComponentEnhanced
  | RatingComponent
  | QRCodeComponent
  | ListComponent
  | QuoteComponent
  | LinkComponent
  | IframeComponent
  | GlassComponent        // ⭐ 新增
  | StatComponent          // ⭐ 新增
  | GradientComponent      // ⭐ 新增
  | PatternComponent       // ⭐ 新增
  | NumberComponent        // ⭐ 新增
  | AvatarComponent        // ⭐ 新增
  | TagComponent;          // ⭐ 新增

// 幻灯片页面
export interface Slide {
  id: string;
  projectId: string;
  order: number;
  schemaVersion: number;
  content: {
    title?: string;
    components?: SlideComponent[];
    layout?: SlideLayout;
    theme?: SlideTheme;
  };
  background: string | null;
  backgroundType?: 'color' | 'gradient' | 'image';
  backgroundPosition?: string;
  backgroundSize?: string;
  music?: string | null;
  musicLoop?: boolean;
  transition?: Transition; // 幻灯片过渡效果
  speakerNotes?: string; // 演讲者备注
  createdAt: Date;
  updatedAt: Date;
}

// 幻灯片布局
export type SlideLayout =
  | 'blank'
  | 'title'
  | 'title-content'
  | 'two-column'
  | 'three-column'
  | 'comparison'
  | 'timeline';

// 幻灯片主题
export interface SlideTheme {
  id: string;
  name: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  fontSize?: 'small' | 'medium' | 'large';
  fontFamily?: string;
}

// 组件分类
export type ComponentCategory = 'text' | 'media' | 'shape' | 'decoration' | 'interactive' | 'advanced' | 'data' | 'background';

// 组件模板
export interface ComponentTemplate {
  type: ComponentType;
  defaultSize: { width: number; height: number };
  icon: string;
  label: string;
  category: ComponentCategory;
  defaultProps: Partial<SlideComponent>;
}

// 编辑器状态
export interface EditorState {
  selectedSlideId: string | null;
  selectedComponentId: string | null;
  isDragging: boolean;
  isResizing: boolean;
  clipboard: SlideComponent[] | null;
  history: EditorHistoryItem[];
  historyIndex: number;
}

export interface EditorHistoryItem {
  slides: Slide[];
  timestamp: number;
  description: string;
}

// ============================================
// 新增组件接口定义
// ============================================

// 卡片组件（增强版）
export interface CardComponent extends BaseComponent {
  type: 'card';
  variant: 'elevated' | 'outlined' | 'filled' | 'glass';
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius: number;
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  padding: number;
  blur?: number; // 玻璃态模糊程度
  children?: SlideComponent[]; // 卡片内可以包含其他组件
}

// 玻璃态组件
export interface GlassComponent extends BaseComponent {
  type: 'glass';
  backgroundColor: string; // 底色，带透明度，如 'rgba(255, 255, 255, 0.1)'
  blur: number; // 模糊程度 (px)
  borderWidth: number;
  borderColor: string; // 边框颜色，如 'rgba(255, 255, 255, 0.2)'
  borderRadius: number;
  children?: SlideComponent[];
}

// 统计数字组件
export interface StatComponent extends BaseComponent {
  type: 'stat';
  value: string; // 数字值，如 "98%"
  label: string; // 标签，如 "满意度"
  prefix?: string; // 前缀，如 "↑"
  suffix?: string; // 后缀，如 "+"
  trend?: 'up' | 'down' | 'neutral'; // 趋势
  color: string;
  size: 'sm' | 'md' | 'lg' | 'xl';
}

// 渐变背景组件
export interface GradientComponent extends BaseComponent {
  type: 'gradient';
  direction: 'to-right' | 'to-left' | 'to-bottom' | 'to-top' | 'diagonal' | 'radial';
  colors: string[]; // 渐变色数组，如 ['#667eea', '#764ba2']
  style: 'linear' | 'radial' | 'conic';
}

// 几何图案组件
export interface PatternComponent extends BaseComponent {
  type: 'pattern';
  pattern: 'dots' | 'grid' | 'lines' | 'zigzag' | 'waves' | 'circles' | 'triangles';
  color: string;
  size: number; // 图案单元大小
  opacity: number; // 透明度
  rotation?: number; // 旋转角度
}

// 数字强调组件
export interface NumberComponent extends BaseComponent {
  type: 'number';
  value: string;
  label: string;
  size: 'sm' | 'md' | 'lg' | 'xl' | 'display'; // display 是超大号
  color: string;
  weight: 'normal' | 'medium' | 'bold' | 'heavy';
  decoration?: 'underline' | 'circle' | 'brackets';
}

// 头像组件
export interface AvatarComponent extends BaseComponent {
  type: 'avatar';
  src?: string;
  size: number;
  shape: 'circle' | 'rounded' | 'square';
  fallback?: string; // 头像文字，如 "张三"
  status?: 'online' | 'offline' | 'busy' | 'away';
}

// 标签组组件
export interface TagComponent extends BaseComponent {
  type: 'tag';
  tags: Array<{
    label: string;
    color: string;
    variant: 'solid' | 'outline' | 'soft';
  }>;
  size: 'sm' | 'md' | 'lg';
  direction: 'horizontal' | 'vertical';
  gap: number;
}

// 按钮组件（增强版）
export interface ButtonComponentEnhanced extends BaseComponent {
  type: 'button';
  content: string;
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
  size: 'sm' | 'md' | 'lg' | 'xl';
  shape: 'rounded' | 'pill' | 'square';
  icon?: string; // 可选图标
  iconPosition?: 'left' | 'right';
  backgroundColor?: string;
  textColor?: string;
  action?: 'link' | 'slide' | 'none';
  linkUrl?: string;
  targetSlide?: number;
}

// 图标组件（增强版）
export interface IconComponentEnhanced extends BaseComponent {
  type: 'icon';
  name: string; // 图标名称 (使用 lucide-react 图标库)
  size: number; // 图标大小
  color: string;
  variant?: 'solid' | 'outline' | 'duotone';
}

// 徽章组件（增强版）
export interface BadgeComponentEnhanced extends BaseComponent {
  type: 'badge';
  content: string;
  variant: 'solid' | 'outline' | 'soft' | 'dot';
  color: string;
  size: 'sm' | 'md' | 'lg';
  shape: 'rounded' | 'pill' | 'circle';
}

// 分割线组件（增强版）
export interface DividerComponentEnhanced extends BaseComponent {
  type: 'divider';
  variant: 'solid' | 'dashed' | 'dotted' | 'gradient';
  color: string;
  thickness: number;
  label?: string; // 可选的文字标签
  labelPosition?: 'start' | 'center' | 'end';
}
