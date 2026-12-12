import type { Units } from './weather.ts';

export interface GeocodeParams {
  city: string;
}

export interface ForecastParams {
  latitude: number;
  longitude: number;
  units: Units;
}
