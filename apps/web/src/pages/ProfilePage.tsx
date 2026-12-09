import { TEMP_UNIT, VOLUME_UNIT, WEIGHT_UNIT, type SettingsUpdate } from '@coffee/shared';
import { Link } from 'react-router';
import { useGear, useProfile, useSettings, useUpdateSettings } from '../hooks/queries';
import { gearLabel } from '../lib/types';
import { Empty, ErrorText, Field, PageHeader, Select } from '../components/ui';

const unitLabels: Record<string, string> = {
  G: 'Grams',
  OZ: 'Ounces',
  C: '°C',
  F: '°F',
  ML: 'Millilitres',
  FL_OZ: 'Fluid ounces',
};

/** Brewing preferences: stats, display units and default gear. Every change saves immediately. */
export function ProfilePage() {
  const { data: profile, error: profileError } = useProfile();
  const { data: settings, isLoading, error } = useSettings();
  const { data: gear } = useGear();
  const update = useUpdateSettings();
  const save = (patch: SettingsUpdate) => update.mutate(patch);

  const grinders = gear?.filter((g) => g.gearModel.type === 'GRINDER') ?? [];
  const brewers =
    gear?.filter((g) => ['BREWER', 'ESPRESSO_MACHINE'].includes(g.gearModel.type)) ?? [];

  return (
    <>
      <PageHeader
        title="Profile"
        action={
          <Link to="/account" className="text-brand px-2 py-2 font-medium">
            Account Settings
          </Link>
        }
      />
      <ErrorText error={profileError ?? error ?? update.error} />
      {isLoading && <Empty>Loading…</Empty>}
      <div className="flex flex-col gap-4 p-4">
        {profile && (
          <dl className="grid grid-cols-3 gap-2 text-center">
            {(
              [
                ['Brews', profile._count.sessions],
                ['Bags', profile._count.bags],
                ['Gear', profile._count.gear],
              ] as const
            ).map(([label, n]) => (
              <div key={label} className="rounded-lg bg-white p-3 shadow-sm">
                <dd className="text-2xl font-semibold">{n}</dd>
                <dt className="text-xs text-stone-500">{label}</dt>
              </div>
            ))}
          </dl>
        )}

        {settings && (
          <>
            <h2 className="mt-2 text-sm font-semibold uppercase text-stone-500">Default gear</h2>
            <Field label="Grinder">
              <Select
                value={settings.defaultGrinderId ?? ''}
                onChange={(e) => save({ defaultGrinderId: e.target.value || null })}
              >
                <option value="">None</option>
                {grinders.map((g) => (
                  <option key={g.id} value={g.id}>
                    {gearLabel(g)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Brewer">
              <Select
                value={settings.defaultBrewerId ?? ''}
                onChange={(e) => save({ defaultBrewerId: e.target.value || null })}
              >
                <option value="">None</option>
                {brewers.map((g) => (
                  <option key={g.id} value={g.id}>
                    {gearLabel(g)}
                  </option>
                ))}
              </Select>
            </Field>

            <h2 className="mt-2 text-sm font-semibold uppercase text-stone-500">Units</h2>
            <Field label="Weight">
              <Select
                value={settings.weightUnit}
                onChange={(e) =>
                  save({ weightUnit: e.target.value as (typeof WEIGHT_UNIT)[number] })
                }
              >
                {WEIGHT_UNIT.map((u) => (
                  <option key={u} value={u}>
                    {unitLabels[u]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Temperature">
              <Select
                value={settings.tempUnit}
                onChange={(e) => save({ tempUnit: e.target.value as (typeof TEMP_UNIT)[number] })}
              >
                {TEMP_UNIT.map((u) => (
                  <option key={u} value={u}>
                    {unitLabels[u]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Volume">
              <Select
                value={settings.volumeUnit}
                onChange={(e) =>
                  save({ volumeUnit: e.target.value as (typeof VOLUME_UNIT)[number] })
                }
              >
                {VOLUME_UNIT.map((u) => (
                  <option key={u} value={u}>
                    {unitLabels[u]}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}
      </div>
    </>
  );
}
