import { useState, type FormEvent } from 'react';
import { GEAR_TYPE, type GearType } from '@coffee/shared';
import { useAddGear, useGear, useGearModels } from '../hooks/queries';
import { gearLabel } from '../lib/types';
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

export function GearPage() {
  const { data: gear, isLoading, error } = useGear();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Gear"
        action={
          <Button variant="ghost" onClick={() => setAdding((a) => !a)}>
            {adding ? 'Cancel' : 'Add gear'}
          </Button>
        }
      />
      {adding && <AddGearForm onDone={() => setAdding(false)} />}
      <ErrorText error={error} />
      {isLoading && <Empty>Loading…</Empty>}
      {gear?.length === 0 && !adding && (
        <Empty>Add your grinder and brewer to start tracking.</Empty>
      )}
      <ul className="divide-y divide-stone-200">
        {gear?.map((g) => (
          <li key={g.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="font-medium">{gearLabel(g)}</p>
              <p className="text-sm text-stone-600">
                {humanize(g.gearModel.type)}
                {!g.isActive && ' · retired'}
              </p>
            </div>
            <span className="text-sm text-stone-600">
              {g.brewCount} brew{g.brewCount === 1 ? '' : 's'}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AddGearForm({ onDone }: { onDone: () => void }) {
  const addGear = useAddGear();
  const [search, setSearch] = useState('');
  const { data: models } = useGearModels(search);
  const [modelId, setModelId] = useState('');
  const [type, setType] = useState<GearType>('GRINDER');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [nickname, setNickname] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    addGear.mutate(
      modelId
        ? { gearModelId: modelId, gear: { nickname: nickname || undefined, isActive: true } }
        : {
            newModel: { type, brand, model },
            gear: { nickname: nickname || undefined, isActive: true },
          },
      { onSuccess: onDone },
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 border-b border-stone-200 p-4">
      <Field label="Search gear">
        <Input
          placeholder="Comandante, V60…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Field>
      <Field label="Pick a model">
        <Select value={modelId} onChange={(e) => setModelId(e.target.value)}>
          <option value="">Not listed — add it below</option>
          {models?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.brand} {m.model} ({humanize(m.type)})
            </option>
          ))}
        </Select>
      </Field>
      {!modelId && (
        <>
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value as GearType)}>
              {GEAR_TYPE.map((t) => (
                <option key={t} value={t}>
                  {humanize(t)}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand">
              <Input required value={brand} onChange={(e) => setBrand(e.target.value)} />
            </Field>
            <Field label="Model">
              <Input required value={model} onChange={(e) => setModel(e.target.value)} />
            </Field>
          </div>
        </>
      )}
      <Field label="Nickname (optional)">
        <Input
          placeholder="Travel grinder"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />
      </Field>
      <ErrorText error={addGear.error} />
      <Button type="submit" disabled={addGear.isPending}>
        Save gear
      </Button>
    </form>
  );
}
