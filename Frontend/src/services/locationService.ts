
import axios from "axios";
import type {
  GeoapifyResponse,
  LocationOption,
} from "../types/route.types";

export const getLocationSuggestions = async (
  search: string,
  signal?: AbortSignal
): Promise<LocationOption[]> => {
  if (search.trim().length < 3) {
    return [];
  }

  const response = await axios.get<GeoapifyResponse>(
    "https://api.geoapify.com/v1/geocode/autocomplete",
    {
      params: {
        text: search.trim(),
        apiKey: import.meta.env.VITE_GEOAPIFY_API_KEY,
        limit: 5,
        format: "json",
      },
      signal,
    }
  );

  return response.data.results.map((location) => ({
    id: location.place_id,
    label: location.formatted,
    latitude: location.lat,
    longitude: location.lon,
  }));
};
