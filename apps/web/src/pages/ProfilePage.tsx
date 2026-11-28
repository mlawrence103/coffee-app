import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useProfile, useUpdateProfile } from '../hooks/queries';
import { Button, Empty, ErrorText, Field, Input, PageHeader } from '../components/ui';

export function ProfilePage() {
  const { data: profile, isLoading, error } = useProfile();
  const update = useUpdateProfile();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setUsername(profile.username);
    }
  }, [profile]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    update.mutate({ displayName, username });
  }

  return (
    <>
      <PageHeader
        title="Profile"
        action={
          <Link to="/settings" className="text-brand px-2 py-2 font-medium">
            Settings
          </Link>
        }
      />
      <ErrorText error={error} />
      {isLoading && <Empty>Loading…</Empty>}
      {profile && (
        <div className="flex flex-col gap-6 p-4">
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
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <Field label="Display name">
              <Input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </Field>
            <Field label="Username">
              <Input required value={username} onChange={(e) => setUsername(e.target.value)} />
            </Field>
            <p className="text-sm text-stone-500">{profile.email}</p>
            <ErrorText error={update.error} />
            <Button type="submit" disabled={update.isPending}>
              {update.isSuccess ? 'Saved' : 'Save profile'}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
