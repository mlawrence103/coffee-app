import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { VISIBILITY } from '@coffee/shared';
import { useProfile, useSettings, useUpdateProfile, useUpdateSettings } from '../hooks/queries';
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

/** Identity and privacy. Reached from the Profile page's top-right link. */
export function AccountPage() {
  const { data: profile, isLoading, error } = useProfile();
  const { data: settings } = useSettings();
  const updateProfile = useUpdateProfile();
  const updateSettings = useUpdateSettings();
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
    updateProfile.mutate({ displayName, username });
  }

  return (
    <>
      <PageHeader
        title="Account Settings"
        action={
          <Link to="/profile" className="text-brand px-2 py-2 font-medium">
            Done
          </Link>
        }
      />
      <ErrorText error={error ?? updateSettings.error} />
      {isLoading && <Empty>Loading…</Empty>}
      <div className="flex flex-col gap-4 p-4">
        {profile && (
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
            <ErrorText error={updateProfile.error} />
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isSuccess ? 'Saved' : 'Save account'}
            </Button>
          </form>
        )}

        {settings && (
          <>
            <h2 className="mt-2 text-sm font-semibold uppercase text-stone-500">Privacy</h2>
            <Field label="New brews are visible to">
              <Select
                value={settings.defaultVisibility}
                onChange={(e) =>
                  updateSettings.mutate({
                    defaultVisibility: e.target.value as (typeof VISIBILITY)[number],
                  })
                }
              >
                {VISIBILITY.map((v) => (
                  <option key={v} value={v}>
                    {v === 'PRIVATE' ? 'Only me' : humanize(v)}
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
