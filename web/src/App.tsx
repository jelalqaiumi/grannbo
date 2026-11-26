import { lazy, Suspense, useState, type JSX } from 'react';
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  type RouteObject,
} from 'react-router';
import { RouteErrorPage } from './features/errors/RouteErrorPage';
import { LandingPage } from './features/landing/LandingPage';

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
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function App(): JSX.Element {
  const [router] = useState(() => createBrowserRouter(routes));
  return <RouterProvider router={router} />;
}
