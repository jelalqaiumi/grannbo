import type { JSX } from 'react';
import { IllustrationFigure } from '../IllustrationFigure';
import { MOBILE_APP } from '../content';

const APP_SECTION =
  'mx-auto grid max-w-content items-center gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-2';
const APP_TITLE =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const APP_INTRO = 'mt-4 text-lg text-neutral-600';
const APP_PHONE =
  'mx-auto w-full max-w-xs rounded-xl border-8 border-primary-900 bg-primary-100 px-4 py-8';
const APP_NOTIFICATIONS = 'flex flex-col gap-3';
const APP_NOTIFICATION = 'rounded-lg bg-white p-3';
const APP_NOTIFICATION_TITLE = 'text-sm font-semibold text-primary-900';
const APP_NOTIFICATION_BODY = 'text-sm text-primary-900';

export function MobileApp(): JSX.Element {
  return (
    <section aria-labelledby="mobilappen-rubrik" className={APP_SECTION}>
      <div>
        <h2 id="mobilappen-rubrik" className={APP_TITLE}>
          {MOBILE_APP.title}
        </h2>
        <p className={APP_INTRO}>{MOBILE_APP.intro}</p>
      </div>
      <IllustrationFigure
        badge={MOBILE_APP.badge}
        label={MOBILE_APP.label}
        caption={MOBILE_APP.caption}
        surfaceClassName={APP_PHONE}
      >
        <div className={APP_NOTIFICATIONS}>
          {MOBILE_APP.notifications.map((notification) => (
            <div key={notification.body} className={APP_NOTIFICATION}>
              <p className={APP_NOTIFICATION_TITLE}>{notification.title}</p>
              <p className={APP_NOTIFICATION_BODY}>{notification.body}</p>
            </div>
          ))}
        </div>
      </IllustrationFigure>
    </section>
  );
}
