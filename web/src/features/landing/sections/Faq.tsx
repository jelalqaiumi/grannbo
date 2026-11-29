import type { JSX } from 'react';
import { Accordion } from '../../../components/ui';
import { FAQ } from '../content';

const FAQ_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const FAQ_HEADING =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const FAQ_ITEMS = 'mt-10';
const FAQ_ANSWER = 'text-neutral-600';

export function Faq(): JSX.Element {
  const items = FAQ.items.map((item) => ({
    id: item.id,
    title: item.question,
    content: <p className={FAQ_ANSWER}>{item.answer}</p>,
  }));
  return (
    <section aria-labelledby="vanliga-fragor-rubrik" className={FAQ_SECTION}>
      <h2 id="vanliga-fragor-rubrik" className={FAQ_HEADING}>
        {FAQ.title}
      </h2>
      <div className={FAQ_ITEMS}>
        <Accordion items={items} headingLevel={3} />
      </div>
    </section>
  );
}
