/**
 * Response shapes the web app reads from the API. Decimal columns arrive as strings.
 * Input shapes come from @coffee/shared (Zod-inferred) so client and server agree.
 */
import type {
  BagStatus,
  BrewGearRole,
  BrewMethod,
  GearType,
  GrindScaleType,
  Process,
  RoastLevel,
  SessionKind,
  TempUnit,
  Visibility,
  VolumeUnit,
  WeightUnit,
} from '@coffee/shared';

type Decimal = string;

export interface Roaster {
  id: string;
  name: string;
}

export interface Bean {
  id: string;
  name: string;
  originCountry: string | null;
  process: Process | null;
  roastLevel: RoastLevel | null;
  roaster: Roaster;
}

export interface Bag {
  id: string;
  beanId: string;
  roastDate: string | null;
  weightG: number;
  remainingG: Decimal;
  status: BagStatus;
  bean: Bean;
}

export interface GearModel {
  id: string;
  type: GearType;
  brand: string;
  model: string;
  grindScaleType: GrindScaleType | null;
}

export interface UserGear {
  id: string;
  nickname: string | null;
  isActive: boolean;
  lastMaintenanceAt: string | null;
  gearModel: GearModel;
  brewCount: number;
}

export interface Brew {
  id: string;
  method: BrewMethod;
  doseG: Decimal;
  yieldG: Decimal;
  waterTempC: Decimal | null;
  grindSetting: Decimal | null;
  brewTimeS: number | null;
  notes: string | null;
  gear: { userGearId: string; role: BrewGearRole }[];
}

export interface Tasting {
  rating: number;
  notes: string | null;
}

export interface Session {
  id: string;
  kind: SessionKind;
  occurredAt: string;
  drinkName: string | null;
  bag: Bag | null;
  bean: Bean | null;
  brew: Brew | null;
  tasting: Tasting | null;
}

export interface Profile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  profileVisibility: Visibility;
  _count: { sessions: number; bags: number; gear: number };
}

export interface Settings {
  weightUnit: WeightUnit;
  tempUnit: TempUnit;
  volumeUnit: VolumeUnit;
  defaultVisibility: Visibility;
  defaultGrinderId: string | null;
  defaultBrewerId: string | null;
  defaultRecipeId: string | null;
}

export const gearLabel = (g: UserGear) => g.nickname ?? `${g.gearModel.brand} ${g.gearModel.model}`;
