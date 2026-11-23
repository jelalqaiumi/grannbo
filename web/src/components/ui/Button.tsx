import type * as React from 'react';
import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from './buttonClassName';

export interface ButtonProps extends React.ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

export function Button({
  variant,
  size,
  icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps): React.JSX.Element {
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

type ButtonLinkBase = Omit<React.ComponentPropsWithRef<'a'>, 'href'> & {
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
}: ButtonLinkProps): React.JSX.Element {
  const classes = cn(buttonClassName({ variant, size }), className);
  if (to !== undefined) {
    if (to === '') {
      throw new Error('ButtonLink: to och href får inte vara tomma.');
    }
    return (
      <Link {...rest} to={to} className={classes}>
        {children}
      </Link>
    );
  }
  if (href === '') {
    throw new Error('ButtonLink: to och href får inte vara tomma.');
  }
  return (
    <a {...rest} href={href} className={classes}>
      {children}
    </a>
  );
}
