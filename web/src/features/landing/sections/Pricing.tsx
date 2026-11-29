import type { JSX } from 'react';
import { Badge, Card } from '../../../components/ui';
import { PRICING } from '../content';

const PRICING_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const PRICING_HEADER = 'flex flex-wrap items-center gap-3';
const PRICING_TITLE =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const PRICING_INTRO = 'mt-4 text-lg text-neutral-600';
const PRICING_LIST = 'mt-10 grid gap-8 md:grid-cols-3';
const PRICING_CARD = 'flex flex-col gap-4';
const PRICING_NAME = 'font-heading text-xl font-semibold text-primary-900';
const PRICING_PRICE = 'text-2xl font-semibold text-primary-900';
const PRICING_FEATURES = 'list-disc space-y-2 pl-5 text-neutral-600';

export function Pricing(): JSX.Element {
  return (
    <section aria-labelledby="prisplan-rubrik" className={PRICING_SECTION}>
      <div className={PRICING_HEADER}>
        <h2 id="prisplan-rubrik" className={PRICING_TITLE}>
          {PRICING.title}
        </h2>
        <Badge variant="accent">{PRICING.badge}</Badge>
      </div>
      <p className={PRICING_INTRO}>{PRICING.intro}</p>
      <ul className={PRICING_LIST}>
        {PRICING.tiers.map((tier) => (
          <Card key={tier.name} as="li" className={PRICING_CARD}>
            <h3 className={PRICING_NAME}>{tier.name}</h3>
            <p className={PRICING_PRICE}>{tier.price}</p>
            <ul className={PRICING_FEATURES}>
              {tier.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </Card>
        ))}
      </ul>
    </section>
  );
}
