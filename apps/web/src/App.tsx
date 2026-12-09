import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { BrewsPage } from './pages/BrewsPage';
import { LogBrewPage } from './pages/LogBrewPage';
import { BeansPage } from './pages/BeansPage';
import { GearPage } from './pages/GearPage';
import { ProfilePage } from './pages/ProfilePage';
import { AccountPage } from './pages/AccountPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <BrewsPage /> },
      { path: '/brews/new', element: <LogBrewPage /> },
      { path: '/beans', element: <BeansPage /> },
      { path: '/gear', element: <GearPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/account', element: <AccountPage /> },
      { path: '/settings', element: <Navigate to="/profile" replace /> },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
