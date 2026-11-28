import { useState, type FormEvent } from 'react';
import { PROCESS, daysOffRoast, type Process } from '@coffee/shared';
import { useAddBag, useBags } from '../hooks/queries';
import { num } from '../lib/api';
import {
  Button,
  Empty,
  ErrorText,
  Field,
  Input,
  PageHeader,
  Select,
  humanize,
} from '../components/ui';

export function BeansPage() {
  const { data: bags, isLoading, error } = useBags();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Beans"
        action={
          <Button variant="ghost" onClick={() => setAdding((a) => !a)}>
            {adding ? 'Cancel' : 'Add bag'}
          </Button>
        }
      />
      {adding && <AddBagForm onDone={() => setAdding(false)} />}
      <ErrorText error={error} />
      {isLoading && <Empty>Loading…</Empty>}
      {bags?.length === 0 && !adding && <Empty>No beans yet. Add the bag you're brewing.</Empty>}
      <ul className="divide-y divide-stone-200">
        {bags?.map((b) => (
          <li key={b.id} className="px-4 py-3">
            <p className="font-medium">{b.bean.name}</p>
            <p className="text-sm text-stone-600">
              {[
                b.bean.roaster.name,
                b.bean.originCountry,
                b.bean.process && humanize(b.bean.process),
                b.roastDate && `${daysOffRoast(b.roastDate, new Date())} days off roast`,
                `${num(b.remainingG)} / ${b.weightG} g left`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {b.status !== 'ACTIVE' && (
              <span className="text-xs uppercase text-stone-500">{humanize(b.status)}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function AddBagForm({ onDone }: { onDone: () => void }) {
  const addBag = useAddBag();
  const [roaster, setRoaster] = useState('');
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [process, setProcess] = useState<Process | ''>('');
  const [roastDate, setRoastDate] = useState('');
  const [weightG, setWeightG] = useState('250');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    // MVP: every add creates private catalog rows. Once the shared database exists,
    // this becomes a search-then-pick with "create new" as the fallback.
    addBag.mutate(
      {
        roaster: { name: roaster },
        bean: {
          name,
          originCountry: origin || undefined,
          process: process || undefined,
          variety: [],
          isBlend: false,
          isDecaf: false,
        },
        bag: { weightG: Number(weightG), roastDate: roastDate || undefined, status: 'ACTIVE' },
      },
      { onSuccess: onDone },
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 border-b border-stone-200 p-4">
      <Field label="Roaster">
        <Input required value={roaster} onChange={(e) => setRoaster(e.target.value)} />
      </Field>
      <Field label="Coffee">
        <Input
          required
          placeholder="Ethiopia Guji"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Origin">
          <Input value={origin} onChange={(e) => setOrigin(e.target.value)} />
        </Field>
        <Field label="Process">
          <Select value={process} onChange={(e) => setProcess(e.target.value as Process | '')}>
            <option value="">—</option>
            {PROCESS.map((p) => (
              <option key={p} value={p}>
                {humanize(p)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Roast date">
          <Input type="date" value={roastDate} onChange={(e) => setRoastDate(e.target.value)} />
        </Field>
        <Field label="Bag size (g)">
          <Input
            inputMode="numeric"
            required
            value={weightG}
            onChange={(e) => setWeightG(e.target.value)}
          />
        </Field>
      </div>
      <ErrorText error={addBag.error} />
      <Button type="submit" disabled={addBag.isPending}>
        Save bag
      </Button>
    </form>
  );
}
