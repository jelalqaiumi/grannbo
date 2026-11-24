import type { JSX } from 'react';
import { MessagePage } from '../../components/layout/MessagePage';

export function DemoPlaceholderPage(): JSX.Element {
  return (
    <MessagePage
      documentTitle="Demo | Grannbo"
      title="Demon är inte öppen än"
      description="Här kommer du att kunna logga in som boende eller styrelse i den fiktiva föreningen Brf Solgläntan."
    />
  );
}
