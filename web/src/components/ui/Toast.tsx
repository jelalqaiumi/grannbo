import type * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { CloseIcon } from '../icons/CloseIcon';
import {
  ToastContext,
  type ToastApi,
  type ToastOptions,
  type ToastVariant,
} from './toastContext';

interface ToastEntry {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  durationMs: number;
}

const TOAST_REGION =
  'pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 outline-none';
const TOAST_STACK = 'flex flex-col items-end gap-2';
const TOAST_BASE =
  'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg p-4 shadow-lg';
const TOAST_VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: 'bg-white text-primary-900',
  success: 'bg-success-100 text-success-700',
  error: 'bg-danger-100 text-danger-700',
};
const TOAST_CLOSE =
  'shrink-0 rounded-sm p-1 outline-current focus-visible:outline-2 focus-visible:outline-offset-2';

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [toasts, setToasts] = useState<readonly ToastEntry[]>([]);
  const nextId = useRef(0);
  const regionRef = useRef<HTMLElement>(null);

  const dismiss = useCallback((id: string): void => {
    setToasts((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const close = useCallback(
    (id: string): void => {
      dismiss(id);
      regionRef.current!.focus();
    },
    [dismiss],
  );

  const show = useCallback(
    ({
      title,
      description,
      variant = 'info',
      durationMs = variant === 'error' ? 0 : 5000,
    }: ToastOptions): string => {
      if (title.trim() === '')
        throw new Error('Toast: title får inte vara tom.');
      if (!Number.isInteger(durationMs) || durationMs < 0)
        throw new Error(
          'Toast: durationMs måste vara ett heltal som är 0 eller större.',
        );
      if (durationMs > 2147483647)
        throw new Error('Toast: durationMs får vara högst 2147483647.');
      nextId.current += 1;
      const id = `toast-${nextId.current}`;
      setToasts((current) => [
        ...current,
        { id, title, description, variant, durationMs },
      ]);
      return id;
    },
    [],
  );

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={api}>
      {children}
      <section
        ref={regionRef}
        tabIndex={-1}
        aria-label="Notiser"
        className={TOAST_REGION}
      >
        <div role="status" className={TOAST_STACK}>
          {toasts
            .filter((entry) => entry.variant !== 'error')
            .map((entry) => (
              <ToastItem
                key={entry.id}
                toast={entry}
                onDismiss={dismiss}
                onClose={close}
              />
            ))}
        </div>
        <div role="alert" className={TOAST_STACK}>
          {toasts
            .filter((entry) => entry.variant === 'error')
            .map((entry) => (
              <ToastItem
                key={entry.id}
                toast={entry}
                onDismiss={dismiss}
                onClose={close}
              />
            ))}
        </div>
      </section>
    </ToastContext>
  );
}

function ToastItem({
  toast,
  onDismiss,
  onClose,
}: {
  toast: ToastEntry;
  onDismiss: (id: string) => void;
  onClose: (id: string) => void;
}): React.JSX.Element {
  const { id, title, description, variant, durationMs } = toast;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (durationMs === 0 || paused) return;
    const timer = setTimeout(() => onDismiss(id), durationMs);
    return () => clearTimeout(timer);
  }, [id, durationMs, paused, onDismiss]);

  return (
    <div
      className={cn(TOAST_BASE, TOAST_VARIANT_CLASSES[variant])}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="flex-1">
        <p className="font-semibold">{title}</p>
        {description ? <p className="mt-1 text-sm">{description}</p> : null}
      </div>
      <button
        type="button"
        aria-label="Stäng notis"
        className={TOAST_CLOSE}
        onClick={() => onClose(id)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose(id);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
