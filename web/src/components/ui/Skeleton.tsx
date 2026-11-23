import type * as React from 'react';
import { cn } from '../../lib/cn';

export type SkeletonShape = 'rect' | 'text' | 'circle';

export interface SkeletonProps {
  shape?: SkeletonShape;
  className?: string;
}

const SKELETON_BASE = 'bg-primary-100 motion-safe:animate-pulse';

const SKELETON_SHAPE_CLASSES: Record<SkeletonShape, string> = {
  rect: 'rounded-lg',
  text: 'h-4 w-full rounded-sm',
  circle: 'aspect-square rounded-full',
};

export function Skeleton({
  shape = 'rect',
  className,
}: SkeletonProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={cn(SKELETON_BASE, SKELETON_SHAPE_CLASSES[shape], className)}
    />
  );
}
