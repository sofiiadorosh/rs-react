export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface GeoLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface SavedLocation extends GeoLocation {
  units: Units;
  status: Status;
  weather?: Weather;
  error?: string;
}

export type PersistedLocation = Pick<
  SavedLocation,
  'id' | 'name' | 'latitude' | 'longitude' | 'units'
>;
