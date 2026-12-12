import type { SavedLocation } from './weather.ts';
import type { RequestId } from './request.ts';

export interface SavedLocationsState {
  locations: SavedLocation[];
  requests: Partial<Record<string, RequestId>>;
}
