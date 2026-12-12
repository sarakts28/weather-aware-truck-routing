import {
    Container,
    LinearProgress,
    Alert,
    Box,
  } from "@mui/material";
  
  import { useState } from "react";
  
  import { RouteForm, RouteMap } from "../compoments";
  
  import type { RoutePayload } from "../types/route.types";
  import type { MapRoute } from "../types/map.types";
  
  import { PostRoutes } from "../services/routeService";
  
  const Dashboard = () => {
    const [mapResponse, setMapResponse] = useState<MapRoute[]>([]);
  
    const [loading, setLoading] = useState(false);
  
    const [error, setError] = useState<string | null>(null);
  
    const handleSubmit = async (
      payload: RoutePayload
    ): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
  
        console.log("Form Data:", payload);
  
        const response = await PostRoutes(payload);
  
        console.log("Backend Response:", response);
  
        if (!Array.isArray(response?.distance)) {
          throw new Error("Invalid route response");
        }
  
        setMapResponse(response.distance);
      } catch (err) {
        console.error(err);
  
        setError("Unable to fetch routes. Please try again.");
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <Container maxWidth="xl">
        <RouteForm onSubmit={handleSubmit} />
  
        {loading && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress />
          </Box>
        )}
  
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
  
        <RouteMap routes={mapResponse} />
      </Container>
    );
  };
  
  export default Dashboard;