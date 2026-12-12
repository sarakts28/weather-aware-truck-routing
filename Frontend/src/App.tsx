
// import { Box } from "@mui/material";
// import { RouteForm } from "./compoments";
// import type { RoutePayload } from "./types/route.types";
// import { PostRoutes } from "./services/routeService";
// function App() {
//   const handleSearchRoutes = async (
//     payload: RoutePayload
//   ): Promise<void> => {
//     console.log("Form Data:", payload);
//     const response = await PostRoutes(payload)
//     console.log(response)
//   };

//   return (
//     <Box
//       sx={{
//         p: 3,
//         minHeight: "100vh",
//         backgroundColor: "#f5f7fa",
//       }}
//     >
//       <RouteForm onSubmit={handleSearchRoutes} />
//     </Box>
//   );
// }

// export default App;


import { Container } from "@mui/material";
import Dashboard from "./Screen/Dashboard";

const App = () => {
  return (
    <Container maxWidth="xl">
      {/* Your existing RouteForm component */}
{/* 
      <RouteMap
        routes={mockRoutes}
        origin={origin}
        destination={destination}
      /> */}
      <Dashboard/>
    </Container>
  );
};

export default App;