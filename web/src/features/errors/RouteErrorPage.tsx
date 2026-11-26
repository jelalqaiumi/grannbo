import type { JSX } from 'react';
import { MessagePage } from '../../components/layout/MessagePage';

export function RouteErrorPage(): JSX.Element {
  return (
    <MessagePage
      documentTitle="Sidan kunde inte laddas | Grannbo"
      title="Sidan kunde inte laddas"
      description="Kontrollera anslutningen och ladda om sidan."
    />
  );
}
