import type { SearchParams } from '../../types/search.ts';
import type { RequestId } from '../../types/request.ts';
import type { GeoLocation, Weather } from '../../types/weather.ts';

export interface SearchSubmitAction {
  type: 'SEARCH_SUBMIT';
  payload: {
    params: SearchParams;
    requestId: RequestId;
  };
}

export interface GeocodeSuccessAction {
  type: 'GEOCODE_SUCCESS';
  payload: {
    locations: GeoLocation[];
    requestId: RequestId;
    nextRequestId: RequestId;
  };
}

export interface SelectLocationAction {
  type: 'SELECT_LOCATION';
  payload: {
    locationId: string;
    requestId: RequestId;
  };
}

export interface ForecastSuccessAction {
  type: 'FORECAST_SUCCESS';
  payload: {
    weather: Weather;
    requestId: RequestId;
  };
}

export interface SearchErrorAction {
  type: 'SEARCH_ERROR';
  payload: {
    error: string;
    phase: 'geocode' | 'forecast';
    requestId: RequestId;
  };
}

export interface CancelSelectionAction {
  type: 'CANCEL_SELECTION';
}

export type SearchAction =
  | SearchSubmitAction
  | GeocodeSuccessAction
  | SelectLocationAction
  | ForecastSuccessAction
  | SearchErrorAction
  | CancelSelectionAction;
