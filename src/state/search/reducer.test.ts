import { describe, it, expect } from 'vitest';
import { initialSearchState, searchReducer } from './reducer.ts';
import type {
  ForecastSuccessAction,
  GeocodeSuccessAction,
  SearchAction,
  SearchErrorAction,
} from './actions.ts';
import type { SearchState } from '../../types/search.ts';
import type { GeoLocation, Weather } from '../../types/weather.ts';

interface SearchSubmitCase {
  name: string;
  state: SearchState;
}

interface IgnoreCase<T extends SearchAction> {
  name: string;
  state: SearchState;
  action: T;
}

const KYIV_UKRAINE: GeoLocation = {
  id: '703448',
  name: 'Kyiv, Ukraine',
  latitude: 50.45,
  longitude: 30.52,
};

const LONDON_ENGLAND: GeoLocation = {
  id: '2643743',
  name: 'London, England, United Kingdom',
  latitude: 51.51,
  longitude: -0.13,
};

const LONDON_CANADA: GeoLocation = {
  id: '6058560',
  name: 'London, Ontario, Canada',
  latitude: 42.98,
  longitude: -81.23,
};

const NETWORK_ERROR_MESSAGE = 'Unable to connect. Check your internet connection and try again.';

function createLocation(overrides: Partial<GeoLocation> = {}): GeoLocation {
  return {
    ...LONDON_ENGLAND,
    ...overrides,
  };
}

function createWeather(overrides: Partial<Weather> = {}): Weather {
  return {
    tempC: 15,
    code: 0,
    fetchedAt: 1700000000000,
    ...overrides,
  };
}

const searchSubmitCases: SearchSubmitCase[] = [
  {
    name: 'idle',
    state: {
      status: 'idle',
    },
  },
  {
    name: 'loading geocode',
    state: {
      status: 'loading',
      phase: 'geocode',
      params: {
        city: 'London',
        units: 'metric',
      },
      requestId: 1,
    },
  },
  {
    name: 'selecting',
    state: {
      status: 'selecting',
      locations: [createLocation(), createLocation(LONDON_CANADA)],
      units: 'metric',
    },
  },
  {
    name: 'loading forecast',
    state: {
      status: 'loading',
      phase: 'forecast',
      location: createLocation(),
      units: 'metric',
      requestId: 1,
    },
  },
  {
    name: 'success',
    state: {
      status: 'success',
      snapshot: {
        ...createLocation(),
        weather: createWeather(),
        units: 'metric',
      },
    },
  },
  {
    name: 'error',
    state: {
      status: 'error',
      error: 'Something went wrong',
    },
  },
];

const geocodeSuccessCases: IgnoreCase<GeocodeSuccessAction>[] = [
  {
    name: 'with stale request id',
    state: {
      status: 'loading',
      phase: 'geocode',
      params: {
        city: 'London',
        units: 'imperial',
      },
      requestId: 2,
    },
    action: {
      type: 'GEOCODE_SUCCESS',
      payload: {
        locations: [createLocation(KYIV_UKRAINE)],
        requestId: 1,
        nextRequestId: 3,
      },
    },
  },
  {
    name: 'when state is not loading',
    state: {
      status: 'idle',
    },
    action: {
      type: 'GEOCODE_SUCCESS',
      payload: {
        locations: [createLocation(KYIV_UKRAINE)],
        requestId: 1,
        nextRequestId: 2,
      },
    },
  },
  {
    name: 'when phase is not geocode',
    state: {
      status: 'loading',
      phase: 'forecast',
      location: createLocation(KYIV_UKRAINE),
      units: 'metric',
      requestId: 2,
    },
    action: {
      type: 'GEOCODE_SUCCESS',
      payload: {
        locations: [createLocation(KYIV_UKRAINE)],
        requestId: 2,
        nextRequestId: 3,
      },
    },
  },
];

const forecastSuccessCases: IgnoreCase<ForecastSuccessAction>[] = [
  {
    name: 'with stale request id',
    state: {
      status: 'loading',
      phase: 'forecast',
      location: createLocation(LONDON_CANADA),
      units: 'imperial',
      requestId: 3,
    },
    action: {
      type: 'FORECAST_SUCCESS',
      payload: {
        weather: createWeather(),
        requestId: 2,
      },
    },
  },
  {
    name: 'when state is not loading',
    state: {
      status: 'idle',
    },
    action: {
      type: 'FORECAST_SUCCESS',
      payload: {
        weather: createWeather(),
        requestId: 2,
      },
    },
  },
  {
    name: 'when phase is not forecast',
    state: {
      status: 'loading',
      phase: 'geocode',
      params: {
        city: 'London',
        units: 'imperial',
      },
      requestId: 2,
    },
    action: {
      type: 'FORECAST_SUCCESS',
      payload: {
        weather: createWeather(),
        requestId: 2,
      },
    },
  },
];

const searchErrorCases: IgnoreCase<SearchErrorAction>[] = [
  {
    name: 'with stale request id',
    state: {
      status: 'loading',
      phase: 'forecast',
      location: createLocation(LONDON_CANADA),
      units: 'imperial',
      requestId: 2,
    },
    action: {
      type: 'SEARCH_ERROR',
      payload: {
        error: NETWORK_ERROR_MESSAGE,
        phase: 'forecast',
        requestId: 1,
      },
    },
  },
  {
    name: 'when state is not loading',
    state: {
      status: 'idle',
    },
    action: {
      type: 'SEARCH_ERROR',
      payload: {
        error: NETWORK_ERROR_MESSAGE,
        phase: 'forecast',
        requestId: 1,
      },
    },
  },
  {
    name: 'when phase is not forecast',
    state: {
      status: 'loading',
      phase: 'geocode',
      params: {
        city: 'London',
        units: 'imperial',
      },
      requestId: 1,
    },
    action: {
      type: 'SEARCH_ERROR',
      payload: {
        error: NETWORK_ERROR_MESSAGE,
        phase: 'forecast',
        requestId: 1,
      },
    },
  },
];

describe('searchReducer', () => {
  describe('SEARCH_SUBMIT', () => {
    it.each(searchSubmitCases)('should start a new search from $name', ({ state }) => {
      const initialSearchSubmitState = structuredClone(state);
      const searchSubmitAction: SearchAction = {
        type: 'SEARCH_SUBMIT',
        payload: {
          params: {
            city: 'Kyiv',
            units: 'imperial',
          },
          requestId: 2,
        },
      };
      const expectedSearchSubmitState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'Kyiv',
          units: 'imperial',
        },
        requestId: 2,
      };

      const actualSearchSubmitState = searchReducer(state, searchSubmitAction);

      expect(actualSearchSubmitState).toEqual(expectedSearchSubmitState);
      expect(actualSearchSubmitState).not.toBe(state);
      expect(state).toEqual(initialSearchSubmitState);
    });
  });
  describe('GEOCODE_SUCCESS', () => {
    it('should transition to error when no locations are found', () => {
      const initialGeocodeSuccessState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'Kyiv',
          units: 'metric',
        },
        requestId: 1,
      };
      const geocodeSuccessAction: SearchAction = {
        type: 'GEOCODE_SUCCESS',
        payload: {
          locations: [],
          requestId: 1,
          nextRequestId: 2,
        },
      };
      const expectedGeocodeSuccessState: SearchState = {
        status: 'error',
        error: 'No locations found for "Kyiv". Check the spelling and try again.',
      };

      const actualGeocodeSuccessState = searchReducer(
        initialGeocodeSuccessState,
        geocodeSuccessAction,
      );

      expect(actualGeocodeSuccessState).toEqual(expectedGeocodeSuccessState);
    });
    it('should transition to forecast loading when exactly one location is found', () => {
      const initialGeocodeSuccessState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'Kyiv',
          units: 'metric',
        },
        requestId: 1,
      };
      const location = createLocation(KYIV_UKRAINE);
      const geocodeSuccessAction: SearchAction = {
        type: 'GEOCODE_SUCCESS',
        payload: {
          locations: [location],
          requestId: 1,
          nextRequestId: 2,
        },
      };
      const expectedGeocodeSuccessState: SearchState = {
        status: 'loading',
        phase: 'forecast',
        location,
        units: 'metric',
        requestId: 2,
      };

      const actualGeocodeSuccessState = searchReducer(
        initialGeocodeSuccessState,
        geocodeSuccessAction,
      );

      expect(actualGeocodeSuccessState).toEqual(expectedGeocodeSuccessState);
    });
    it('should transition to selecting when multiple locations are found', () => {
      const initialGeocodeSuccessState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'London',
          units: 'imperial',
        },
        requestId: 1,
      };
      const locations = [createLocation(), createLocation(LONDON_CANADA)];
      const geocodeSuccessAction: SearchAction = {
        type: 'GEOCODE_SUCCESS',
        payload: {
          locations,
          requestId: 1,
          nextRequestId: 2,
        },
      };
      const expectedGeocodeSuccessState: SearchState = {
        status: 'selecting',
        locations,
        units: 'imperial',
      };

      const actualGeocodeSuccessState = searchReducer(
        initialGeocodeSuccessState,
        geocodeSuccessAction,
      );

      expect(actualGeocodeSuccessState).toEqual(expectedGeocodeSuccessState);
    });
    it.each(geocodeSuccessCases)('should ignore geocode success $name', ({ state, action }) => {
      const actualGeocodeSuccessState = searchReducer(state, action);

      expect(actualGeocodeSuccessState).toBe(state);
    });
  });
  describe('SELECT_LOCATION', () => {
    it('should transition to forecast loading when a valid location is selected', () => {
      const locations = [createLocation(), createLocation(LONDON_CANADA)];
      const initialSelectLocationState: SearchState = {
        status: 'selecting',
        locations,
        units: 'imperial',
      };
      const selectLocationAction: SearchAction = {
        type: 'SELECT_LOCATION',
        payload: {
          locationId: LONDON_CANADA.id,
          requestId: 2,
        },
      };
      const expectedSelectLocationState: SearchState = {
        status: 'loading',
        phase: 'forecast',
        location: createLocation(LONDON_CANADA),
        units: 'imperial',
        requestId: 2,
      };

      const actualSelectLocationState = searchReducer(
        initialSelectLocationState,
        selectLocationAction,
      );

      expect(actualSelectLocationState).toEqual(expectedSelectLocationState);
    });
    it('should ignore selection when location ID is not found', () => {
      const locations = [createLocation(), createLocation(LONDON_CANADA)];
      const initialSelectLocationState: SearchState = {
        status: 'selecting',
        locations,
        units: 'imperial',
      };
      const selectLocationAction: SearchAction = {
        type: 'SELECT_LOCATION',
        payload: {
          locationId: '7169671',
          requestId: 2,
        },
      };

      const actualSelectLocationState = searchReducer(
        initialSelectLocationState,
        selectLocationAction,
      );

      expect(actualSelectLocationState).toBe(initialSelectLocationState);
    });
    it('should ignore selection when state is not selecting', () => {
      const initialSelectLocationState: SearchState = {
        status: 'idle',
      };
      const selectLocationAction: SearchAction = {
        type: 'SELECT_LOCATION',
        payload: {
          locationId: LONDON_CANADA.id,
          requestId: 2,
        },
      };

      const actualSelectLocationState = searchReducer(
        initialSelectLocationState,
        selectLocationAction,
      );

      expect(actualSelectLocationState).toBe(initialSelectLocationState);
    });
  });
  describe('FORECAST_SUCCESS', () => {
    it('should transition to success when forecast is received', () => {
      const location = createLocation(LONDON_CANADA);
      const weather = createWeather();
      const initialForecastSuccessState: SearchState = {
        status: 'loading',
        phase: 'forecast',
        location,
        units: 'imperial',
        requestId: 2,
      };
      const forecastSuccessAction: SearchAction = {
        type: 'FORECAST_SUCCESS',
        payload: {
          weather,
          requestId: 2,
        },
      };
      const expectedForecastSuccessState: SearchState = {
        status: 'success',
        snapshot: {
          ...location,
          units: 'imperial',
          weather,
        },
      };

      const actualForecastSuccessState = searchReducer(
        initialForecastSuccessState,
        forecastSuccessAction,
      );

      expect(actualForecastSuccessState).toEqual(expectedForecastSuccessState);
    });
    it.each(forecastSuccessCases)('should ignore forecast success $name', ({ state, action }) => {
      const actualForecastSuccessState = searchReducer(state, action);

      expect(actualForecastSuccessState).toBe(state);
    });
  });
  describe('SEARCH_ERROR', () => {
    it('should transition to error when geocoding fails', () => {
      const initialSearchErrorState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'London',
          units: 'imperial',
        },
        requestId: 1,
      };
      const searchErrorAction: SearchAction = {
        type: 'SEARCH_ERROR',
        payload: {
          error: NETWORK_ERROR_MESSAGE,
          phase: 'geocode',
          requestId: 1,
        },
      };
      const expectedSearchErrorState: SearchState = {
        status: 'error',
        error: NETWORK_ERROR_MESSAGE,
      };

      const actualSearchErrorState = searchReducer(initialSearchErrorState, searchErrorAction);
      expect(actualSearchErrorState).toEqual(expectedSearchErrorState);
    });
    it('should transition to error when forecasting fails', () => {
      const location = createLocation(LONDON_CANADA);
      const initialSearchErrorState: SearchState = {
        status: 'loading',
        phase: 'forecast',
        location,
        units: 'imperial',
        requestId: 1,
      };
      const searchErrorAction: SearchAction = {
        type: 'SEARCH_ERROR',
        payload: {
          error: NETWORK_ERROR_MESSAGE,
          phase: 'forecast',
          requestId: 1,
        },
      };
      const expectedSearchErrorState: SearchState = {
        status: 'error',
        error: NETWORK_ERROR_MESSAGE,
      };

      const actualSearchErrorState = searchReducer(initialSearchErrorState, searchErrorAction);

      expect(actualSearchErrorState).toEqual(expectedSearchErrorState);
    });
    it.each(searchErrorCases)('should ignore search error $name', ({ state, action }) => {
      const actualSearchErrorState = searchReducer(state, action);

      expect(actualSearchErrorState).toBe(state);
    });
  });
  describe('CANCEL_SELECTION', () => {
    it('should transition to idle when selection is cancelled', () => {
      const locations = [createLocation(), createLocation(LONDON_CANADA)];
      const initialCancelSelectionState: SearchState = {
        status: 'selecting',
        locations,
        units: 'imperial',
      };
      const cancelSelectionAction: SearchAction = {
        type: 'CANCEL_SELECTION',
      };

      const actualCancelSelectionState = searchReducer(
        initialCancelSelectionState,
        cancelSelectionAction,
      );
      expect(actualCancelSelectionState).toEqual(initialSearchState);
    });
    it('should ignore cancellation when state is not selecting', () => {
      const initialCancelSelectionState: SearchState = {
        status: 'loading',
        phase: 'geocode',
        params: {
          city: 'London',
          units: 'imperial',
        },
        requestId: 1,
      };
      const cancelSelectionAction: SearchAction = {
        type: 'CANCEL_SELECTION',
      };

      const actualCancelSelectionState = searchReducer(
        initialCancelSelectionState,
        cancelSelectionAction,
      );
      expect(actualCancelSelectionState).toBe(initialCancelSelectionState);
    });
  });
});
