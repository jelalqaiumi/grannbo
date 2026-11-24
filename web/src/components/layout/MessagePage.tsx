import type { JSX } from 'react';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { ButtonLink, EmptyState } from '../ui';
import { SiteHeader } from './SiteHeader';

export interface MessagePageProps {
  documentTitle: string;
  title: string;
  description: string;
}

export function MessagePage({
  documentTitle,
  title,
  description,
}: MessagePageProps): JSX.Element {
  useDocumentTitle(documentTitle);
  return (
    <>
      <SiteHeader tone="onLight" />
      <main id="innehall" className="mx-auto max-w-3xl px-4">
        <EmptyState
          headingLevel={1}
          title={title}
          description={description}
          action={
            <ButtonLink to="/" variant="primary">
              Till startsidan
            </ButtonLink>
          }
        />
      </main>
    </>
  );
}
