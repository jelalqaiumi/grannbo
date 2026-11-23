import { useId, type JSX } from 'react';

export interface LogoProps {
  variant?: 'full' | 'mark';
  tone?: 'onLight' | 'onDark';
  className?: string;
}

const MARK_VIEWBOX = '0 0 335.3 324.7';
const FULL_VIEWBOX = '0 0 1632.6 324.7';

export function Logo({
  variant = 'full',
  tone = 'onLight',
  className,
}: LogoProps): JSX.Element {
  const titleId = useId();
  const onDark = tone === 'onDark';
  const base = onDark ? 'fill-white' : 'fill-primary-900';
  const full = variant === 'full';
  const classes = ['h-12 w-auto', className].filter(Boolean).join(' ');

  return (
    <svg
      role="img"
      aria-labelledby={titleId}
      viewBox={full ? FULL_VIEWBOX : MARK_VIEWBOX}
      className={classes}
    >
      <title id={titleId}>Grannbo</title>
      <rect
        x="77.6"
        y="0"
        width="28.2"
        height="56.4"
        rx="14.1"
        className={base}
      />
      <rect
        x="232.9"
        y="0"
        width="28.2"
        height="56.4"
        rx="14.1"
        className={base}
      />
      <rect
        x="0"
        y="77.6"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="88.2"
        y="77.6"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="176.5"
        y="77.6"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="264.7"
        y="77.6"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="0"
        y="165.8"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <path
        d="M82.9 197.6A5.3 5.3 0 0 1 84.5 193.9L119.8 158.6A5.3 5.3 0 0 1 127.3 158.6L162.6 193.9A5.3 5.3 0 0 1 164.1 197.6V236.4A5.3 5.3 0 0 1 158.8 241.7H88.2A5.3 5.3 0 0 1 82.9 236.4Z"
        className="fill-accent-500"
      />
      <rect
        x="176.5"
        y="165.8"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="264.7"
        y="165.8"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="0"
        y="254.1"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="88.2"
        y="254.1"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="176.5"
        y="254.1"
        width="70.6"
        height="70.6"
        rx="17.7"
        className={base}
      />
      <rect
        x="264.7"
        y="254.1"
        width="70.6"
        height="70.6"
        rx="17.7"
        className="fill-neutral-300"
      />
      {full && (
        <text
          x="435.9"
          y="307"
          fontSize="290.6"
          fontWeight="669"
          letterSpacing="-1.96"
          aria-hidden="true"
          className={`font-body ${base}`}
        >
          Grannbo
        </text>
      )}
    </svg>
  );
}
