import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  JSX,
  ReactNode,
} from 'react';
import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from './buttonClassName';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}

export function Button({
  variant,
  size,
  icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps): JSX.Element {
  return (
    <button
      {...rest}
      type={type}
      className={cn(buttonClassName({ variant, size }), className)}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}

type ButtonLinkBase = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export type ButtonLinkProps =
  | (ButtonLinkBase & { to: string; href?: never })
  | (ButtonLinkBase & { href: string; to?: never });

export function ButtonLink({
  variant,
  size,
  className,
  children,
  to,
  href,
  ...rest
}: ButtonLinkProps): JSX.Element {
  const classes = cn(buttonClassName({ variant, size }), className);
  if (to !== undefined) {
    return (
      <Link {...rest} to={to} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a {...rest} href={href} className={classes}>
      {children}
    </a>
  );
}
