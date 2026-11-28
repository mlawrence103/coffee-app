import {
  TEMP_UNIT,
  VISIBILITY,
  VOLUME_UNIT,
  WEIGHT_UNIT,
  type SettingsUpdate,
} from '@coffee/shared';
import { useGear, useSettings, useUpdateSettings } from '../hooks/queries';
import { gearLabel } from '../lib/types';
import { Empty, ErrorText, Field, PageHeader, Select, humanize } from '../components/ui';

const unitLabels: Record<string, string> = {
  G: 'Grams',
  OZ: 'Ounces',
  C: '°C',
  F: '°F',
  ML: 'Millilitres',
  FL_OZ: 'Fluid ounces',
};

/** Every change saves immediately. */
export function SettingsPage() {
  const { data: settings, isLoading, error } = useSettings();
  const { data: gear } = useGear();
  const update = useUpdateSettings();
  const save = (patch: SettingsUpdate) => update.mutate(patch);

  const grinders = gear?.filter((g) => g.gearModel.type === 'GRINDER') ?? [];
  const brewers =
    gear?.filter((g) => ['BREWER', 'ESPRESSO_MACHINE'].includes(g.gearModel.type)) ?? [];

  return (
    <>
      <PageHeader title="Settings" />
      <ErrorText error={error ?? update.error} />
      {isLoading && <Empty>Loading…</Empty>}
      {settings && (
        <div className="flex flex-col gap-4 p-4">
          <h2 className="text-sm font-semibold uppercase text-stone-500">Units</h2>
          <Field label="Weight">
            <Select
              value={settings.weightUnit}
              onChange={(e) => save({ weightUnit: e.target.value as (typeof WEIGHT_UNIT)[number] })}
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
              onChange={(e) => save({ volumeUnit: e.target.value as (typeof VOLUME_UNIT)[number] })}
            >
              {VOLUME_UNIT.map((u) => (
                <option key={u} value={u}>
                  {unitLabels[u]}
                </option>
              ))}
            </Select>
          </Field>

          <h2 className="mt-2 text-sm font-semibold uppercase text-stone-500">Brew defaults</h2>
          <Field label="Default grinder">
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
          <Field label="Default brewer">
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

          <h2 className="mt-2 text-sm font-semibold uppercase text-stone-500">Privacy</h2>
          <Field label="New brews are visible to">
            <Select
              value={settings.defaultVisibility}
              onChange={(e) =>
                save({ defaultVisibility: e.target.value as (typeof VISIBILITY)[number] })
              }
            >
              {VISIBILITY.map((v) => (
                <option key={v} value={v}>
                  {v === 'PRIVATE' ? 'Only me' : humanize(v)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      )}
    </>
  );
}
