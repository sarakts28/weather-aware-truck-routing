import { useEffect, Fragment } from "react";

import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  Tooltip,
  useMap,
} from "react-leaflet";

import { Box, Paper, Typography } from "@mui/material";

import L from "leaflet";
import dayjs from "dayjs";

import "leaflet/dist/leaflet.css";

import type {
  Coordinates,
  MapRoute,
  RiskLevel,
} from "../types/map.types";

interface RouteMapProps {
  routes: MapRoute[];
}

const routeColors = [
  "#2563eb",
  "#9333ea",
  "#0891b2",
];

const riskColors: Record<RiskLevel, string> = {
  Low: "#16a34a",
  Moderate: "#eab308",
  High: "#f97316",
  Severe: "#dc2626",
  "No Travel": "#7f1d1d",
};

// Extract all coordinates from a route
const getRouteCoordinates = (
  route: MapRoute
): Coordinates[] => {
  return route.intervals.flatMap(
    (interval) => interval.coordinates
  );
};

// Automatically adjust map bounds
const FitMapBounds = ({
  routes,
}: {
  routes: MapRoute[];
}) => {
  const map = useMap();

  useEffect(() => {
    const coordinates = routes.flatMap(
      getRouteCoordinates
    );

    if (coordinates.length > 0) {
      map.fitBounds(L.latLngBounds(coordinates), {
        padding: [50, 50],
        maxZoom: 13,
      });
    }
  }, [routes, map]);

  return null;
};

const RouteMap = ({ routes }: RouteMapProps) => {
  const firstRoute = routes[0];

  const firstInterval = firstRoute?.intervals[0];

  const lastInterval =
    firstRoute?.intervals[
      firstRoute.intervals.length - 1
    ];

  // Extract origin from backend response
  const origin: Coordinates | undefined =
    firstInterval
      ? [
          firstInterval.start_point.latitude,
          firstInterval.start_point.longitude,
        ]
      : undefined;

  // Extract destination from backend response
  const destination: Coordinates | undefined =
    lastInterval
      ? [
          lastInterval.end_point.latitude,
          lastInterval.end_point.longitude,
        ]
      : undefined;

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 3,
        mt: 3,
      }}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        Route Overview
      </Typography>

      <MapContainer
        center={[31.5656, 74.3141]}
        zoom={10}
        scrollWheelZoom
        style={{
          height: "550px",
          width: "100%",
          borderRadius: "12px",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitMapBounds routes={routes} />

        {/* Display all routes */}

        {routes.map((route, index) => (
          <Polyline
            key={route.route_id}
            positions={getRouteCoordinates(route)}
            pathOptions={{
              color:
                routeColors[index % routeColors.length],
              weight: 5,
              opacity: 0.85,
            }}
          >
            <Tooltip sticky>
              Route {route.route_id}
            </Tooltip>

            <Popup>
              <Typography variant="subtitle1">
                Route {route.route_id}
              </Typography>

              <div>
                Distance:{" "}
                {route.route_information.distance_miles} miles
              </div>

              <div>
                Duration:{" "}
                {Math.round(
                  route.route_information.duration_seconds / 60
                )}{" "}
                minutes
              </div>

              <div>
                Departure:{" "}
                {dayjs(
                  route.route_information.departure_time
                ).format("DD MMM, hh:mm A")}
              </div>

              <div>
                Arrival:{" "}
                {dayjs(
                  route.route_information.arrival_time
                ).format("DD MMM, hh:mm A")}
              </div>
            </Popup>
          </Polyline>
        ))}

        {/* Display weather checkpoints */}

        {routes.map((route) => (
          <Fragment key={route.route_id}>
            {route.intervals.map((interval) => {
              const risk = interval.risk.overall_risk;
              const weather = interval.weather;

              const checkpoint: Coordinates = [
                interval.end_point.latitude,
                interval.end_point.longitude,
              ];

              return (
                <CircleMarker
                  key={interval.interval_id}
                  center={checkpoint}
                  radius={9}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 2,
                    fillColor: riskColors[risk],
                    fillOpacity: 1,
                  }}
                >
                  <Tooltip>
                    Route {route.route_id} | Mile{" "}
                    {interval.end_mile}
                  </Tooltip>

                  <Popup>
                    <Typography variant="subtitle1">
                      Route {route.route_id}
                    </Typography>

                    <Typography variant="subtitle2">
                      Checkpoint {interval.interval_id}
                    </Typography>

                    <hr />

                    <div>
                      Interval: {interval.start_mile} -{" "}
                      {interval.end_mile} miles
                    </div>

                    <div>
                      ETA:{" "}
                      {dayjs(
                        interval.end_point.eta
                      ).format("DD MMM, hh:mm A")}
                    </div>

                    <div>
                      Temperature:{" "}
                      {weather.temperature_celsius} °C
                    </div>

                    <div>
                      Wind: {weather.wind_speed_mph} mph
                    </div>

                    <div>
                      Rain:{" "}
                      {weather.rain_inches_per_hour} in/hr
                    </div>

                    <div>
                      Snow:{" "}
                      {weather.snow_inches_per_hour} in/hr
                    </div>

                    <div>
                      Visibility:{" "}
                      {weather.visibility_meters} meters
                    </div>

                    <hr />

                    <div>
                      Wind Risk: {interval.risk.wind_risk}
                    </div>

                    <div>
                      Rain Risk: {interval.risk.rain_risk}
                    </div>

                    <div>
                      Snow Risk: {interval.risk.snow_risk}
                    </div>

                    <Typography
                      sx={{
                        color: riskColors[risk],
                        fontWeight: 700,
                        mt: 1,
                      }}
                    >
                      Overall Risk: {risk}
                    </Typography>
                  </Popup>
                </CircleMarker>
              );
            })}
          </Fragment>
        ))}

        {/* Origin marker */}

        {origin && (
          <CircleMarker
            center={origin}
            radius={12}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#16a34a",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Tooltip permanent direction="top">
              Origin
            </Tooltip>

            <Popup>Starting Location</Popup>
          </CircleMarker>
        )}

        {/* Destination marker */}

        {destination && (
          <CircleMarker
            center={destination}
            radius={12}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#111827",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Tooltip permanent direction="top">
              Destination
            </Tooltip>

            <Popup>Destination Location</Popup>
          </CircleMarker>
        )}
      </MapContainer>

      {/* Route legend */}

      {routes.length > 0 && (
        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexWrap: "wrap",
            mt: 2,
          }}
        >
          {routes.map((route, index) => (
            <Box
              key={route.route_id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 25,
                  height: 4,
                  backgroundColor:
                    routeColors[index % routeColors.length],
                }}
              />

              <Typography variant="body2">
                Route {route.route_id}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* Weather risk legend */}

      <Box
        sx={{
          display: "flex",
          gap: 3,
          flexWrap: "wrap",
          mt: 2,
        }}
      >
        {Object.entries(riskColors).map(([risk, color]) => (
          <Box
            key={risk}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: color,
              }}
            />

            <Typography variant="body2">
              {risk}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

export default RouteMap;