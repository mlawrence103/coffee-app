import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { BREW_METHOD, formatDuration, type BrewMethod, type SessionInput } from '@coffee/shared';
import { useBags, useGear, useLogSession, useSettings } from '../hooks/queries';
import { gearLabel } from '../lib/types';
import {
  Button,
  ErrorText,
  Field,
  Input,
  PageHeader,
  Select,
  Stars,
  humanize,
} from '../components/ui';
import { useBrewTimer } from '../hooks/useBrewTimer';

type Kind = 'HOME' | 'CAFE';
const optNum = (v: string) => (v.trim() === '' ? undefined : Number(v));

export function LogBrewPage() {
  const navigate = useNavigate();
  const { data: bags } = useBags();
  const { data: gear } = useGear();
  const { data: settings } = useSettings();
  const logSession = useLogSession();
  const timer = useBrewTimer();

  const [kind, setKind] = useState<Kind>('HOME');
  const [bagId, setBagId] = useState('');
  const [drinkName, setDrinkName] = useState('');
  const [method, setMethod] = useState<BrewMethod>('POUR_OVER');
  const [doseG, setDoseG] = useState('15');
  const [yieldG, setYieldG] = useState('250');
  const [grinderId, setGrinderId] = useState('');
  const [brewerId, setBrewerId] = useState('');
  const [grindSetting, setGrindSetting] = useState('');
  const [waterTempC, setWaterTempC] = useState('');
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');

  // Prefill the gear pickers from the user's defaults once settings load.
  useEffect(() => {
    if (settings?.defaultGrinderId) setGrinderId((v) => v || settings.defaultGrinderId!);
    if (settings?.defaultBrewerId) setBrewerId((v) => v || settings.defaultBrewerId!);
  }, [settings]);

  const activeBags = bags?.filter((b) => b.status === 'ACTIVE') ?? [];
  const grinders = gear?.filter((g) => g.isActive && g.gearModel.type === 'GRINDER') ?? [];
  const brewers =
    gear?.filter((g) => g.isActive && ['BREWER', 'ESPRESSO_MACHINE'].includes(g.gearModel.type)) ??
    [];

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const input: SessionInput = {
      id: crypto.randomUUID(),
      kind,
      occurredAt: new Date().toISOString(),
      ...(kind === 'HOME'
        ? {
            bagId: bagId || undefined,
            brew: {
              method,
              doseG: Number(doseG),
              yieldG: Number(yieldG),
              grindSetting: grinderId ? optNum(grindSetting) : undefined,
              waterTempC: optNum(waterTempC),
              brewTimeS: timer.seconds || undefined,
              gear: [
                ...(grinderId ? [{ userGearId: grinderId, role: 'GRINDER' as const }] : []),
                ...(brewerId
                  ? [
                      {
                        userGearId: brewerId,
                        role:
                          brewers.find((g) => g.id === brewerId)?.gearModel.type ===
                          'ESPRESSO_MACHINE'
                            ? ('MACHINE' as const)
                            : ('BREWER' as const),
                      },
                    ]
                  : []),
              ],
            },
          }
        : { drinkName: drinkName || undefined }),
      tasting: rating ? { rating, notes: notes || undefined } : undefined,
    };
    logSession.mutate(input, { onSuccess: () => navigate('/') });
  }

  return (
    <>
      <PageHeader title="Log a cup" />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-stone-200 p-1" role="tablist">
          {(['HOME', 'CAFE'] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              onClick={() => setKind(k)}
              className={`min-h-10 rounded-md text-sm font-medium ${kind === k ? 'bg-white shadow' : ''}`}
            >
              {k === 'HOME' ? 'Home brew' : 'Cafe'}
            </button>
          ))}
        </div>

        {kind === 'HOME' ? (
          <>
            <Field label="Bag">
              <Select value={bagId} onChange={(e) => setBagId(e.target.value)}>
                <option value="">No bag selected</option>
                {activeBags.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bean.roaster.name} · {b.bean.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Method">
              <Select value={method} onChange={(e) => setMethod(e.target.value as BrewMethod)}>
                {BREW_METHOD.map((m) => (
                  <option key={m} value={m}>
                    {humanize(m)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dose (g)">
                <Input
                  inputMode="decimal"
                  required
                  value={doseG}
                  onChange={(e) => setDoseG(e.target.value)}
                />
              </Field>
              <Field label="Yield (g)">
                <Input
                  inputMode="decimal"
                  required
                  value={yieldG}
                  onChange={(e) => setYieldG(e.target.value)}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Grinder">
                <Select value={grinderId} onChange={(e) => setGrinderId(e.target.value)}>
                  <option value="">None</option>
                  {grinders.map((g) => (
                    <option key={g.id} value={g.id}>
                      {gearLabel(g)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Grind setting">
                <Input
                  inputMode="decimal"
                  disabled={!grinderId}
                  value={grindSetting}
                  onChange={(e) => setGrindSetting(e.target.value)}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Brewer">
                <Select value={brewerId} onChange={(e) => setBrewerId(e.target.value)}>
                  <option value="">None</option>
                  {brewers.map((g) => (
                    <option key={g.id} value={g.id}>
                      {gearLabel(g)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Water temp (°C)">
                <Input
                  inputMode="decimal"
                  value={waterTempC}
                  onChange={(e) => setWaterTempC(e.target.value)}
                />
              </Field>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-stone-300 bg-white p-3">
              <span className="font-mono text-2xl tabular-nums" aria-live="polite">
                {formatDuration(timer.seconds)}
              </span>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={timer.reset}>
                  Reset
                </Button>
                <Button type="button" onClick={timer.running ? timer.stop : timer.start}>
                  {timer.running ? 'Stop' : 'Start'}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <Field label="Drink">
            <Input
              placeholder="Cortado"
              value={drinkName}
              onChange={(e) => setDrinkName(e.target.value)}
            />
          </Field>
        )}

        <Field label="Rating">
          <Stars value={rating} onChange={setRating} />
        </Field>
        <Field label="Tasting notes">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white p-3 text-base"
          />
        </Field>

        <ErrorText error={logSession.error} />
        <Button type="submit" disabled={logSession.isPending}>
          {logSession.isPending ? 'Saving…' : 'Save'}
        </Button>
      </form>
    </>
  );
}
