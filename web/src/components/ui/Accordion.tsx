import type * as React from 'react';
import { useId, useState } from 'react';
import { cn } from '../../lib/cn';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  headingLevel: 2 | 3 | 4;
}

const ACCORDION_BASE =
  'divide-y divide-neutral-300 border-y border-neutral-300';
const ACCORDION_BUTTON =
  'flex w-full items-center justify-between gap-4 py-5 text-left font-heading text-xl font-semibold text-primary-900 outline-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2';
const ACCORDION_PANEL = 'pb-5';

export function Accordion({
  items,
  headingLevel,
}: AccordionProps): React.JSX.Element {
  const baseId = useId();
  const [openIndexes, setOpenIndexes] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const Heading = `h${headingLevel}` as const;

  function toggle(index: number): void {
    setOpenIndexes((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  return (
    <div className={ACCORDION_BASE}>
      {items.map((item, index) => {
        if (item.title.trim() === '')
          throw new Error('Accordion: title får inte vara tom.');
        const open = openIndexes.has(index);
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={item.id}>
            <Heading>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                className={ACCORDION_BUTTON}
                onClick={() => toggle(index)}
              >
                <span>{item.title}</span>
                <ChevronDownIcon
                  className={cn(
                    'shrink-0 motion-safe:transition-transform',
                    open && 'rotate-180',
                  )}
                />
              </button>
            </Heading>
            <div id={panelId} hidden={!open} className={ACCORDION_PANEL}>
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
