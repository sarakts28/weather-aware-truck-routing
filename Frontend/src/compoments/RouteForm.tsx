
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  InputAdornment,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import dayjs from "dayjs";
import axios from "axios";
import LocationAutocomplete from "./LocationautoComplete";
import type {
  RouteFormData,
  RoutePayload,
  RouteFormProps,
  FormErrors,
  CheckpointInterval,
} from "../types/route.types";

const RouteForm = ({
  onSubmit,
  loading = false,
}: RouteFormProps) => {
  const [formData, setFormData] = useState<RouteFormData>({
    origin: {
        id: "51991d98921b94524059e9ed748cd0903f40f00103f9014a25737000000000c002089203064c61686f7265",
        label:"Lahore, Lahore District, Pakistan",
        latitude:31.5656822,
        longitude:74.3141829
    },
    destination:  {
        id:"51cd470845a99c524059f54fcb6a151e3f40f00103f90173c3c51000000000c002089203054b61737572",
        label: "Kasur, PB, Pakistan",
        latitude:31.1175143,
        longitude:74.4478314
    },
    departure_time: dayjs().add(3, "hours"),
    load_weight: "",
    checkpoint_interval: 25,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");

  const isLoading = loading || submitting;

  // Generic function to update typed form fields
  const handleChange = <K extends keyof RouteFormData,>(
    name: K,
    value: RouteFormData[K]
  ): void => {
    console.log(name, value)
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "origin" ? { destination: "" } : {}),
    }));

    setSubmitError("");
  };

  // Validate all form fields
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.origin) {
      newErrors.origin = "Please select an origin";
    }

    if (!formData.destination) {
      newErrors.destination = "Please select a destination";
    }

    if (formData.origin && formData.destination) {
      const sameLocation =
        formData.origin.id === formData.destination.id ||
        (
          formData.origin.latitude ===
            formData.destination.latitude &&
          formData.origin.longitude ===
            formData.destination.longitude
        );

      if (sameLocation) {
        newErrors.destination =
          "Origin and destination cannot be the same";
      }
    }

    if (
      !formData.departure_time ||
      !formData.departure_time.isValid()
    ) {
      newErrors.departure_time =
        "Please select a valid departure date and time";
    } else if (formData.departure_time.isBefore(dayjs())) {
      newErrors.departure_time =
        "Departure time cannot be in the past";
    } else if (
      formData.departure_time.isAfter(
        dayjs().add(48, "hour")
      )
    ) {
      newErrors.departure_time =
        "Departure must be within the next 48 hours";
    }

    const weight = Number(formData.load_weight);

    if (formData.load_weight.trim() === "") {
      newErrors.load_weight = "Load weight is required";
    } else if (!Number.isFinite(weight) || weight < 0) {
      newErrors.load_weight =
        "Load weight must be zero or greater";
    }

    if (![10, 25, 50].includes(formData.checkpoint_interval)) {
      newErrors.checkpoint_interval =
        "Invalid checkpoint interval";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  // Submit validated form
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (isLoading || !validateForm()) return;

    const { origin, destination, departure_time } = formData;

    if (!origin || !destination || !departure_time) return;

    const payload: RoutePayload = {
      origin: origin.label,
      destination: destination.label,
      departure_time: departure_time.toISOString(),
      load_weight: Number(formData.load_weight),
      checkpoint_interval: formData.checkpoint_interval,
    };

    try {
      setSubmitting(true);
      setSubmitError("");

      await onSubmit(payload);
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setSubmitError(
          error.response?.data?.message ||
            "Unable to calculate routes. Please try again."
        );
      } else {
        setSubmitError("Something went wrong.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper
        elevation={2}
        sx={{
          p: 3,
          borderRadius: 3,
          mb: 3,
        }}
      >
        <Typography
          variant="h5"
          gutterBottom
        >
          Plan Your Route
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Find the safest and most efficient truck route.
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(3, minmax(0, 1fr))",
                lg: "1.2fr 1.2fr 1.3fr 0.8fr 1fr auto",
              },
              gap: 2,
              alignItems: "start",
            }}
          >
            <LocationAutocomplete
              label="Origin"
              value={formData.origin}
              onChange={(value) =>
                handleChange("origin", value)
              }
              error={errors.origin}
              disabled={isLoading}
            />

            <LocationAutocomplete
              label="Destination"
              value={formData.destination}
              onChange={(value) =>
                handleChange("destination", value)
              }
              error={errors.destination}
              disabled={isLoading}
            />

            <DateTimePicker
              label="Departure Date & Time"
              value={formData.departure_time}
              onChange={(value) =>
                handleChange("departure_time", value)
              }
              disabled={isLoading}
              disablePast
            //   maxDateTime={dayjs().add(48, "hour")}
              format="DD/MM/YYYY hh:mm A"
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: true,
                  error: Boolean(errors.departure_time),
                  helperText: errors.departure_time,
                },
              }}
            />

            <TextField
              fullWidth
              required
              type="number"
              label="Load Weight"
              disabled={isLoading}
              value={formData.load_weight}
              onChange={(event) =>
                handleChange(
                  "load_weight",
                  event.target.value
                )
              }
              error={Boolean(errors.load_weight)}
              helperText={errors.load_weight}
              slotProps={{
                htmlInput: {
                  min: 0,
                  step: "any",
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      lbs
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              select
              fullWidth
              required
              label="Checkpoint Interval"
              disabled={isLoading}
              value={formData.checkpoint_interval}
              onChange={(event) =>
                handleChange(
                  "checkpoint_interval",
                  Number(event.target.value) as CheckpointInterval
                )
              }
              error={Boolean(errors.checkpoint_interval)}
              helperText={errors.checkpoint_interval}
            >
              <MenuItem value={10}>10 miles</MenuItem>
              <MenuItem value={25}>25 miles</MenuItem>
              <MenuItem value={50}>50 miles</MenuItem>
            </TextField>

            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              startIcon={
                isLoading ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <SearchIcon />
                )
              }
              sx={{
                minHeight: 56,
                px: 3,
                whiteSpace: "nowrap",
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              {isLoading ? "Searching..." : "Search Routes"}
            </Button>
          </Box>

          {submitError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {submitError}
            </Alert>
          )}
        </Box>
      </Paper>
    </LocalizationProvider>
  );
};

export default RouteForm;
