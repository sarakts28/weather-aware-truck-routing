import axios from "axios";
import type { RoutePayload } from "../types/route.types";

export const PostRoutes = async (
  payload: RoutePayload
) => {
  const response = await axios.post(
    `${import.meta.env.VITE_BASE_URL}route/`,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};