import type { GeoLocation, Units, Weather } from './weather.ts';
import type { RequestId } from './request.ts';

export interface SearchParams {
  city: string;
  units: Units;
}

export interface SearchSnapshot extends GeoLocation {
  units: Units;
  weather: Weather;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; phase: 'geocode'; params: SearchParams; requestId: RequestId }
  | { status: 'selecting'; locations: GeoLocation[]; units: Units }
  | {
      status: 'loading';
      phase: 'forecast';
      location: GeoLocation;
      units: Units;
      requestId: RequestId;
    }
  | { status: 'success'; snapshot: SearchSnapshot }
  | { status: 'error'; error: string };
