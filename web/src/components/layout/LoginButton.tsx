import { useId, type JSX } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../ui';

export type LoginInfo = 'visible' | 'hidden';
export interface LoginButtonProps {
  variant: ButtonVariant;
  size: ButtonSize;
  info: LoginInfo;
}

const LOGIN_WRAPPER = 'flex shrink-0 flex-col items-start gap-2';
const LOGIN_INACTIVE =
  'whitespace-nowrap aria-disabled:pointer-events-none aria-disabled:opacity-60';
const LOGIN_INFO_CLASSES: Record<LoginInfo, string> = {
  visible: 'text-sm text-white',
  hidden: 'sr-only',
};

export function LoginButton({
  variant,
  size,
  info,
}: LoginButtonProps): JSX.Element {
  const infoId = useId();
  return (
    <div className={LOGIN_WRAPPER}>
      <Button
        variant={variant}
        size={size}
        className={LOGIN_INACTIVE}
        aria-disabled="true"
        aria-describedby={infoId}
      >
        Logga in
      </Button>
      <span id={infoId} className={LOGIN_INFO_CLASSES[info]}>
        Inloggningen öppnar snart.
      </span>
    </div>
  );
}
