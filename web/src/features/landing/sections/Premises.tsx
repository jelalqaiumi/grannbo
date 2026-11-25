import type { JSX } from 'react';
import { ResponsiveImage } from '../../../components/media/ResponsiveImage';
import { Card } from '../../../components/ui';
import { PREMISES, PREMISES_TITLE } from '../content';

const LOCAL_WIDTHS = [480, 800, 1200] as const;
const LOCAL_SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';
const LOCAL_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const LOCAL_TITLE =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const LOCAL_LIST = 'mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3';
const LOCAL_CARD = 'flex flex-col overflow-hidden';
const LOCAL_IMAGE = 'aspect-[3/2] w-full object-cover';
const LOCAL_BODY = 'flex flex-col gap-4 p-5';
const LOCAL_NAME = 'font-heading text-xl font-semibold text-primary-900';
const LOCAL_RULES = 'flex flex-col gap-3';
const LOCAL_LABEL = 'text-sm font-medium text-primary-900';
const LOCAL_VALUE = 'text-neutral-600';

export function Premises(): JSX.Element {
  return (
    <section aria-labelledby="lokalerna-rubrik" className={LOCAL_SECTION}>
      <h2 id="lokalerna-rubrik" className={LOCAL_TITLE}>
        {PREMISES_TITLE}
      </h2>
      <ul className={LOCAL_LIST}>
        {PREMISES.map((premise) => (
          <Card key={premise.id} as="li" padding="none" className={LOCAL_CARD}>
            <ResponsiveImage
              basePath={premise.imageBasePath}
              widths={LOCAL_WIDTHS}
              alt={premise.imageAlt}
              sizes={LOCAL_SIZES}
              width={1200}
              height={800}
              className={LOCAL_IMAGE}
            />
            <div className={LOCAL_BODY}>
              <h3 className={LOCAL_NAME}>{premise.name}</h3>
              <dl className={LOCAL_RULES}>
                {premise.rules.map((rule) => (
                  <div key={rule.label}>
                    <dt className={LOCAL_LABEL}>{rule.label}</dt>
                    <dd className={LOCAL_VALUE}>{rule.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Card>
        ))}
      </ul>
    </section>
  );
}
