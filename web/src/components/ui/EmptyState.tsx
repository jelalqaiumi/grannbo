import type * as React from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  headingLevel?: 1 | 2 | 3;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  headingLevel = 2,
}: EmptyStateProps): React.JSX.Element {
  if (title.trim() === '')
    throw new Error('EmptyState: title får inte vara tom.');
  const Heading = `h${headingLevel}` as const;

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <Heading className="font-heading text-3xl font-semibold text-primary-900">
        {title}
      </Heading>
      {description ? (
        <p className="max-w-prose text-neutral-600">{description}</p>
      ) : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}
