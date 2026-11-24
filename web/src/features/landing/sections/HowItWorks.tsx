import type { JSX } from 'react';
import { BookIcon } from '../../../components/icons/BookIcon';
import { ChoosePremiseIcon } from '../../../components/icons/ChoosePremiseIcon';
import { LoginIcon } from '../../../components/icons/LoginIcon';
import { HOW_IT_WORKS_TITLE, STEPS, type Step } from '../content';

const STEP_ICONS: Record<Step['icon'], () => JSX.Element> = {
  'bankid-login': LoginIcon,
  'choose-premise': ChoosePremiseIcon,
  book: BookIcon,
};
const HOW_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const HOW_TITLE =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const HOW_LIST = 'mt-10 grid gap-8 md:grid-cols-3';
const HOW_STEP = 'flex flex-col gap-3';
const HOW_ICON =
  'flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-primary-900';
const HOW_STEP_TITLE = 'font-heading text-xl font-semibold text-primary-900';
const HOW_STEP_TEXT = 'text-neutral-600';

export function HowItWorks(): JSX.Element {
  return (
    <section aria-labelledby="sa-fungerar-det-rubrik" className={HOW_SECTION}>
      <h2 id="sa-fungerar-det-rubrik" className={HOW_TITLE}>
        {HOW_IT_WORKS_TITLE}
      </h2>
      <ol className={HOW_LIST}>
        {STEPS.map((step) => {
          const Icon = STEP_ICONS[step.icon];
          return (
            <li key={step.icon} className={HOW_STEP}>
              <span className={HOW_ICON}>
                <Icon />
              </span>
              <h3 className={HOW_STEP_TITLE}>{step.title}</h3>
              <p className={HOW_STEP_TEXT}>{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
