import type { JSX } from 'react';
import { MessagePage } from '../../components/layout/MessagePage';

export function NotFoundPage(): JSX.Element {
  return (
    <MessagePage
      documentTitle="Sidan finns inte | Grannbo"
      title="Sidan finns inte"
      description="Adressen kan vara felstavad, eller så har sidan flyttats."
    />
  );
}
