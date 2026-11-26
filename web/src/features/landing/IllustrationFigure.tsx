import type { JSX, ReactNode } from 'react';
import { Badge } from '../../components/ui';

export interface IllustrationFigureProps {
  badge: string; // synligt märke, dolt för skärmläsare
  label: string; // aria-label på ytan med role="img"
  caption: string; // <figcaption>
  surfaceClassName: string; // klasserna på ytan
  children: ReactNode; // ytans innehåll, dolt för skärmläsare
}

const ILLUSTRATION_FIGURE = 'flex flex-col items-start gap-3';
const ILLUSTRATION_CAPTION = 'text-sm text-neutral-600';

export function IllustrationFigure({
  badge,
  label,
  caption,
  surfaceClassName,
  children,
}: IllustrationFigureProps): JSX.Element {
  return (
    <figure className={ILLUSTRATION_FIGURE}>
      <Badge aria-hidden="true">{badge}</Badge>
      <div role="img" aria-label={label} className={surfaceClassName}>
        <div aria-hidden="true">{children}</div>
      </div>
      <figcaption className={ILLUSTRATION_CAPTION}>{caption}</figcaption>
    </figure>
  );
}
