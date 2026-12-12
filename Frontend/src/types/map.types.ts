export type Coordinates = [number, number];

export type RiskLevel =
  | "Low"
  | "Moderate"
  | "High"
  | "Severe"
  | "No Travel";

export interface RoutePoint {
  latitude: number;
  longitude: number;
  eta: string;
}

export interface Weather {
  forecast_time: string;
  precipitation_hour_ending: string;
  temperature_celsius: number;
  wind_speed_mph: number;
  rain_inches_per_hour: number;
  snow_inches_per_hour: number;
  visibility_meters: number;
}

export interface WeatherRisk {
  wind_risk: RiskLevel;
  rain_risk: RiskLevel;
  snow_risk: RiskLevel;
  overall_risk: RiskLevel;
}

export interface RouteInterval {
  interval_id: number;
  start_mile: number;
  end_mile: number;
  distance_miles: number;
  duration_seconds: number;
  start_point: RoutePoint;
  end_point: RoutePoint;
  coordinates: Coordinates[];
  weather: Weather;
  risk: WeatherRisk;
}

export interface RouteInformation {
  distance_miles: number;
  duration_seconds: number;
  traffic_delay: number;
  departure_time: string;
  arrival_time: string;
}

export interface MapRoute {
  route_id: number;
  route_information: RouteInformation;
  intervals: RouteInterval[];
}

export interface RouteResponse {
  distance: MapRoute[];
}