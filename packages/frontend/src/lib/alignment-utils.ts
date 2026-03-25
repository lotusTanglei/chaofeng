import { SlideComponent } from '@/types/slide';

export type AlignmentType =
  | 'align-left'
  | 'align-center'
  | 'align-right'
  | 'align-top'
  | 'align-middle'
  | 'align-bottom';

export type DistributionType =
  | 'distribute-horizontal'
  | 'distribute-vertical';

/**
 * 计算组件的边界框
 */
function getComponentBounds(components: SlideComponent[]) {
  if (components.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  components.forEach((component) => {
    minX = Math.min(minX, component.x);
    minY = Math.min(minY, component.y);
    maxX = Math.max(maxX, component.x + component.width);
    maxY = Math.max(maxY, component.y + component.height);
  });

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}

/**
 * 对齐组件
 */
export function alignComponents(
  components: SlideComponent[],
  alignmentType: AlignmentType,
  canvasWidth: number = 1920,
  canvasHeight: number = 1080
): SlideComponent[] {
  if (components.length === 0) return components;

  const bounds = getComponentBounds(components);
  if (!bounds) return components;

  return components.map((component) => {
    let newX = component.x;
    let newY = component.y;

    switch (alignmentType) {
      case 'align-left':
        // 左对齐：所有组件左边界对齐到最左边组件
        newX = bounds.minX;
        break;
      case 'align-center':
        // 水平居中对齐：所有组件中心对齐到画布中心
        newX = canvasWidth / 2 - component.width / 2;
        break;
      case 'align-right':
        // 右对齐：所有组件右边界对齐到最右边组件
        newX = bounds.maxX - component.width;
        break;
      case 'align-top':
        // 顶对齐：所有组件顶边界对齐到最顶边组件
        newY = bounds.minY;
        break;
      case 'align-middle':
        // 垂直居中对齐：所有组件中心对齐到画布中心
        newY = canvasHeight / 2 - component.height / 2;
        break;
      case 'align-bottom':
        // 底对齐：所有组件底边界对齐到最底边组件
        newY = bounds.maxY - component.height;
        break;
    }

    return {
      ...component,
      x: newX,
      y: newY,
    };
  });
}

/**
 * 分布组件
 */
export function distributeComponents(
  components: SlideComponent[],
  distributionType: DistributionType
): SlideComponent[] {
  if (components.length < 2) return components;

  // 按 X 或 Y 坐标排序
  const sortedComponents = [...components].sort((a, b) =>
    distributionType === 'distribute-horizontal' ? a.x - b.x : a.y - b.y
  );

  if (distributionType === 'distribute-horizontal') {
    // 水平分布：均匀分布组件的 X 坐标
    const firstComponent = sortedComponents[0];
    const lastComponent = sortedComponents[sortedComponents.length - 1];
    const totalWidth = lastComponent.x - firstComponent.x;
    const spacing = totalWidth / (sortedComponents.length - 1);

    return components.map((component) => {
      const index = sortedComponents.findIndex((c) => c.id === component.id);
      const newX = firstComponent.x + spacing * index;
      return {
        ...component,
        x: newX,
      };
    });
  } else {
    // 垂直分布：均匀分布组件的 Y 坐标
    const firstComponent = sortedComponents[0];
    const lastComponent = sortedComponents[sortedComponents.length - 1];
    const totalHeight = lastComponent.y - firstComponent.y;
    const spacing = totalHeight / (sortedComponents.length - 1);

    return components.map((component) => {
      const index = sortedComponents.findIndex((c) => c.id === component.id);
      const newY = firstComponent.y + spacing * index;
      return {
        ...component,
        y: newY,
      };
    });
  }
}

/**
 * 检查是否可以对齐组件
 */
export function canAlignComponents(components: SlideComponent[], alignmentType: AlignmentType): boolean {
  return components.length > 1;
}

/**
 * 检查是否可以分布组件
 */
export function canDistributeComponents(components: SlideComponent[], distributionType: DistributionType): boolean {
  return components.length > 2;
}
