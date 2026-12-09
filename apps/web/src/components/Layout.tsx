import { NavLink, Outlet, useLocation } from 'react-router';
import { PiCoffeeBeanDuotone, PiGearSixDuotone, PiCoffeeDuotone, PiUserSquareDuotone } from 'react-icons/pi';

/** `alsoActiveOn`: other pages that belong to the tab, so it stays highlighted there. */
const tabs = [
  { to: '/', label: 'Brews', icon: <PiCoffeeDuotone className="size-6" /> },
  { to: '/beans', label: 'Beans', icon: <PiCoffeeBeanDuotone className="size-6" /> },
  { to: '/gear', label: 'Gear', icon: <PiGearSixDuotone className="size-6" /> },
  {
    to: '/profile',
    label: 'Profile',
    icon: <PiUserSquareDuotone className="size-6" />,
    alsoActiveOn: ['/account'],
  },
];

export function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="md:mx-auto mx-3 md:pt-10 pt-8 flex min-h-dvh max-w-lg flex-col">
      <main className="flex-1 pb-20">
        <Outlet />
      </main>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white">
        <ul className="mx-auto flex max-w-lg">
          {tabs.map((t) => (
            <li key={t.to} className="flex-1">
              <NavLink
                to={t.to}
                end={t.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-14 flex-col items-center justify-center text-xs ${
                    isActive || t.alsoActiveOn?.includes(pathname)
                      ? 'text-brand font-semibold'
                      : 'text-stone-500'
                  }`
                }
              >
                <span aria-hidden className="text-lg">
                  {t.icon}
                </span>
                {t.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
