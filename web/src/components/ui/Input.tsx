import { useId } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends Omit<
  React.ComponentPropsWithRef<'input'>,
  'size' | 'aria-describedby' | 'aria-invalid'
> {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
}

const INPUT_BASE =
  'h-11 w-full rounded-md border bg-white px-3 text-base text-primary-900 outline-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2';

export function Input({
  label,
  hideLabel,
  hint,
  error,
  id: idProp,
  required,
  className,
  ...rest
}: InputProps): React.JSX.Element {
  const generatedId = useId();
  const id = idProp || generatedId;
  const hasHint = Boolean(hint);
  const hasError = Boolean(error);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = cn(hasHint && hintId, hasError && errorId) || undefined;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label
        htmlFor={id}
        className={
          hideLabel ? 'sr-only' : 'text-sm font-medium text-primary-900'
        }
      >
        {label}
        {required ? ' (obligatoriskt)' : null}
      </label>
      <input
        {...rest}
        id={id}
        required={required}
        aria-describedby={describedBy}
        aria-invalid={hasError ? true : undefined}
        className={cn(
          INPUT_BASE,
          hasError ? 'border-danger-700' : 'border-neutral-500',
        )}
      />
      {hasHint ? (
        <p id={hintId} className="text-sm text-neutral-600">
          {hint}
        </p>
      ) : null}
      {hasError ? (
        <p id={errorId} className="text-sm text-danger-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
