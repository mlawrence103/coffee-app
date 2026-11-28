import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BagInput,
  BeanInput,
  GearModelInput,
  ProfileUpdate,
  RoasterInput,
  SessionInput,
  SettingsUpdate,
  UserGearInput,
} from '@coffee/shared';
import { api } from '../lib/api';
import type {
  Bag,
  Bean,
  GearModel,
  Profile,
  Roaster,
  Session,
  Settings,
  UserGear,
} from '../lib/types';

/** One place for cache keys, so mutations know what to refresh. */
export const keys = {
  me: ['me'] as const,
  settings: ['settings'] as const,
  bags: ['bags'] as const,
  gear: ['gear'] as const,
  gearModels: (q = '') => ['gear-models', q] as const,
  sessions: ['sessions'] as const,
};

export const useProfile = () =>
  useQuery({ queryKey: keys.me, queryFn: () => api.get<Profile>('/me') });

export const useSettings = () =>
  useQuery({ queryKey: keys.settings, queryFn: () => api.get<Settings>('/settings') });

export const useBags = () =>
  useQuery({ queryKey: keys.bags, queryFn: () => api.get<Bag[]>('/bags') });

export const useGear = () =>
  useQuery({ queryKey: keys.gear, queryFn: () => api.get<UserGear[]>('/gear') });

export const useGearModels = (q: string) =>
  useQuery({
    queryKey: keys.gearModels(q),
    queryFn: () => api.get<GearModel[]>(`/gear-models?q=${encodeURIComponent(q)}`),
  });

export const useSessions = () =>
  useQuery({ queryKey: keys.sessions, queryFn: () => api.get<Session[]>('/sessions') });

export function useLogSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SessionInput) => api.post<Session>('/sessions', input),
    onSuccess: () => {
      // A brew changes the feed, the bag's remaining grams and gear brew counts.
      qc.invalidateQueries({ queryKey: keys.sessions });
      qc.invalidateQueries({ queryKey: keys.bags });
      qc.invalidateQueries({ queryKey: keys.gear });
    },
  });
}

/** Adds a bag, creating the roaster and bean first when they are new. */
export function useAddBag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      roaster: RoasterInput;
      bean: Omit<BeanInput, 'roasterId'>;
      bag: Omit<BagInput, 'beanId'>;
    }) => {
      const roaster = await api.post<Roaster>('/roasters', input.roaster);
      const bean = await api.post<Bean>('/beans', { ...input.bean, roasterId: roaster.id });
      return api.post<Bag>('/bags', { ...input.bag, beanId: bean.id });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.bags }),
  });
}

/** Adds gear, creating a private catalog model when it is not in the list yet. */
export function useAddGear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      gearModelId?: string;
      newModel?: GearModelInput;
      gear: Omit<UserGearInput, 'gearModelId'>;
    }) => {
      const gearModelId =
        input.gearModelId ?? (await api.post<GearModel>('/gear-models', input.newModel)).id;
      return api.post<UserGear>('/gear', { ...input.gear, gearModelId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.gear });
      qc.invalidateQueries({ queryKey: ['gear-models'] });
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProfileUpdate) => api.patch<Profile>('/me', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.me }),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SettingsUpdate) => api.patch<Settings>('/settings', input),
    onSuccess: (data) => qc.setQueryData(keys.settings, data),
  });
}
