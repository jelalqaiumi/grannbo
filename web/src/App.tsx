import { lazy, Suspense, useState, type JSX } from 'react';
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  type RouteObject,
} from 'react-router';
import { LandingPage } from './features/landing/LandingPage';

const DemoPlaceholderPage = lazy(() =>
  import('./features/demo/DemoPlaceholderPage').then((module) => ({
    default: module.DemoPlaceholderPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('./features/errors/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
);

const routes: RouteObject[] = [
  {
    element: (
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    ),
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/demo', element: <DemoPlaceholderPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function App(): JSX.Element {
  const [router] = useState(() => createBrowserRouter(routes));
  return <RouterProvider router={router} />;
}
