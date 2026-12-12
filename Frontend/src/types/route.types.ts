
import type { Dayjs } from "dayjs";

export interface LocationOption {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
}

export type CheckpointInterval = 10 | 25 | 50;

export interface RouteFormData {
  origin: LocationOption | null;
  destination: LocationOption | null;
  departure_time: Dayjs | null;
  load_weight: string;
  checkpoint_interval: CheckpointInterval;
}

export interface RoutePayload {
  origin: string;
  destination: string;
  departure_time: string;
  load_weight: number;
  checkpoint_interval: CheckpointInterval;
}

export type FormErrors = Partial<
  Record<keyof RouteFormData, string>
>;

export interface RouteFormProps {
  onSubmit: (payload: RoutePayload) => Promise<void> | void;
  loading?: boolean;
}

export interface LocationAutocompleteProps {
  label: string;
  value: LocationOption | null;
  onChange: (value: LocationOption | null) => void;
  error?: string;
  disabled?: boolean;
}

export interface GeoapifyLocation {
  place_id: string;
  formatted: string;
  lat: number;
  lon: number;
}

export interface GeoapifyResponse {
  results: GeoapifyLocation[];
}
