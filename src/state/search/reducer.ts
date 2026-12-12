import type { SearchState } from '../../types/search.ts';
import type {
  ForecastSuccessAction,
  GeocodeSuccessAction,
  SearchAction,
  SearchErrorAction,
  SearchSubmitAction,
  SelectLocationAction,
} from './actions.ts';

export const initialSearchState: SearchState = {
  status: 'idle',
};

export function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case 'SEARCH_SUBMIT': {
      return handleSearchSubmit(action);
    }

    case 'GEOCODE_SUCCESS': {
      return handleGeocodeSuccess(state, action);
    }

    case 'SELECT_LOCATION': {
      return handleSelectLocation(state, action);
    }

    case 'FORECAST_SUCCESS': {
      return handleForecastSuccess(state, action);
    }

    case 'SEARCH_ERROR': {
      return handleSearchError(state, action);
    }

    case 'CANCEL_SELECTION': {
      return handleCancelSelection(state);
    }

    default: {
      throw new Error(`Unhandled action: ${action satisfies never}`);
    }
  }
}

function handleSearchSubmit(action: SearchSubmitAction): SearchState {
  const { params, requestId } = action.payload;
  return {
    status: 'loading',
    phase: 'geocode',
    params,
    requestId,
  };
}

function handleGeocodeSuccess(state: SearchState, action: GeocodeSuccessAction): SearchState {
  const { locations, requestId, nextRequestId } = action.payload;
  if (state.status !== 'loading' || state.phase !== 'geocode' || state.requestId !== requestId) {
    return state;
  }
  if (locations.length === 0) {
    return {
      status: 'error',
      error: `No locations found for "${state.params.city}". Check the spelling and try again.`,
    };
  }
  if (locations.length === 1) {
    const location = locations[0];
    return {
      status: 'loading',
      phase: 'forecast',
      location,
      units: state.params.units,
      requestId: nextRequestId,
    };
  }
  return {
    status: 'selecting',
    locations,
    units: state.params.units,
  };
}

function handleSelectLocation(state: SearchState, action: SelectLocationAction): SearchState {
  const { locationId, requestId } = action.payload;
  if (state.status !== 'selecting') {
    return state;
  }
  const location = state.locations.find(({ id }) => id === locationId);
  if (!location) {
    return state;
  }
  return {
    status: 'loading',
    phase: 'forecast',
    location,
    units: state.units,
    requestId,
  };
}

function handleForecastSuccess(state: SearchState, action: ForecastSuccessAction): SearchState {
  const { weather, requestId } = action.payload;
  if (state.status !== 'loading' || state.phase !== 'forecast' || state.requestId !== requestId) {
    return state;
  }
  return {
    status: 'success',
    snapshot: {
      ...state.location,
      units: state.units,
      weather,
    },
  };
}

function handleSearchError(state: SearchState, action: SearchErrorAction): SearchState {
  const { error, phase, requestId } = action.payload;
  if (state.status !== 'loading' || state.phase !== phase || state.requestId !== requestId) {
    return state;
  }
  return {
    status: 'error',
    error,
  };
}

function handleCancelSelection(state: SearchState): SearchState {
  if (state.status !== 'selecting') {
    return state;
  }
  return { status: 'idle' };
}
