import { Link } from 'react-router';
import { formatDuration, formatRatio } from '@coffee/shared';
import { useSessions } from '../hooks/queries';
import { num } from '../lib/api';
import { Empty, ErrorText, PageHeader, Stars, humanize } from '../components/ui';

export function BrewsPage() {
  const { data: sessions, isLoading, error } = useSessions();

  return (
    <>
      <PageHeader
        title="Brews"
        action={
          <Link to="/brews/new" className="bg-brand rounded-lg px-4 py-2 font-medium text-white">
            Log
          </Link>
        }
      />
      <ErrorText error={error} />
      {isLoading && <Empty>Loading…</Empty>}
      {sessions?.length === 0 && <Empty>No brews yet. Tap Log to record your first cup.</Empty>}
      <ul className="divide-y divide-stone-200">
        {sessions?.map((s) => {
          const bean = s.bag?.bean ?? s.bean;
          const dose = num(s.brew?.doseG);
          const yieldG = num(s.brew?.yieldG);
          return (
            <li key={s.id} className="flex flex-col gap-1 px-4 py-3">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-medium">
                  {bean ? `${bean.roaster.name} · ${bean.name}` : (s.drinkName ?? 'Unknown coffee')}
                </p>
                <time className="shrink-0 text-xs text-stone-500" dateTime={s.occurredAt}>
                  {new Date(s.occurredAt).toLocaleDateString()}
                </time>
              </div>
              <p className="text-sm text-stone-600">
                {s.kind === 'CAFE'
                  ? `Cafe${s.drinkName ? ` · ${s.drinkName}` : ''}`
                  : [
                      s.brew && humanize(s.brew.method),
                      dose && yieldG && `${dose} g → ${yieldG} g (${formatRatio(dose, yieldG)})`,
                      s.brew?.brewTimeS != null && formatDuration(s.brew.brewTimeS),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
              </p>
              {s.tasting && <Stars value={s.tasting.rating} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
