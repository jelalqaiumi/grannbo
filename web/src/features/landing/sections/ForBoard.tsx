import type { JSX } from 'react';
import { IllustrationFigure } from '../IllustrationFigure';
import { FOR_BOARD, type BoardIllustration } from '../content';

const BOARD_SECTION =
  'mx-auto grid max-w-content gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-2';
const BOARD_TITLE =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const BOARD_INTRO = 'mt-4 text-lg text-neutral-600';
const BOARD_LIST = 'mt-6 list-disc space-y-2 pl-5 text-primary-900';
const BOARD_FIGURES = 'flex flex-col gap-8';
const BOARD_PANEL =
  'w-full overflow-hidden rounded-lg border border-neutral-300 bg-white';
const BOARD_PANEL_TITLE = 'bg-primary-900 px-4 py-3 font-medium text-white';
const BOARD_PANEL_ROWS = 'flex flex-col divide-y divide-neutral-300';
const BOARD_PANEL_ROW = 'px-4 py-3 text-primary-900';

function AdminIllustration({
  illustration,
}: {
  illustration: BoardIllustration;
}): JSX.Element {
  return (
    <IllustrationFigure
      badge={FOR_BOARD.badge}
      label={illustration.label}
      caption={FOR_BOARD.caption}
      surfaceClassName={BOARD_PANEL}
    >
      <p className={BOARD_PANEL_TITLE}>{illustration.title}</p>
      <div className={BOARD_PANEL_ROWS}>
        {illustration.rows.map((row) => (
          <p key={row} className={BOARD_PANEL_ROW}>
            {row}
          </p>
        ))}
      </div>
    </IllustrationFigure>
  );
}

export function ForBoard(): JSX.Element {
  return (
    <section aria-labelledby="for-styrelsen-rubrik" className={BOARD_SECTION}>
      <div>
        <h2 id="for-styrelsen-rubrik" className={BOARD_TITLE}>
          {FOR_BOARD.title}
        </h2>
        <p className={BOARD_INTRO}>{FOR_BOARD.intro}</p>
        <ul className={BOARD_LIST}>
          {FOR_BOARD.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
      <div className={BOARD_FIGURES}>
        {FOR_BOARD.illustrations.map((illustration) => (
          <AdminIllustration
            key={illustration.label}
            illustration={illustration}
          />
        ))}
      </div>
    </section>
  );
}
