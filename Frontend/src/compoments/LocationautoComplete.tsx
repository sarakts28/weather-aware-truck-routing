
import { useState, useEffect } from "react";
import {
  Autocomplete,
  TextField,
  CircularProgress,
  InputAdornment,
} from "@mui/material";

import LocationOnIcon from "@mui/icons-material/LocationOn";

import { getLocationSuggestions } from "../services/locationService";

import type {
  LocationOption,
  LocationAutocompleteProps,
} from "../types/route.types";

const LocationAutocomplete = ({
  label,
  value,
  onChange,
  error,
  disabled = false,
}: LocationAutocompleteProps) => {
  const [inputValue, setInputValue] = useState<string>( value?.label ?? "");
  const [options, setOptions] = useState<LocationOption[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>("");

  useEffect(() => {
    if (
      inputValue.trim().length < 3 ||
      inputValue === value?.label
    ) {
      setOptions(value ? [value] : []);
      setLoading(false);
      setApiError("");
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setApiError("");
    setOptions([]);

    const timer = setTimeout(async () => {
      try {
        const locations = await getLocationSuggestions(
          inputValue,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setOptions(locations);
        }
      } catch {
        if (!controller.signal.aborted) {
          setOptions([]);
          setApiError("Unable to fetch locations");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputValue, value]);
  


  return (
    <Autocomplete<LocationOption>
      fullWidth
      disabled={disabled}
      options={options}
      value={value}
      inputValue={inputValue}
      loading={loading}
      filterOptions={(options) => options}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, selected) =>
        option.id === selected.id
      }
      onChange={(_, newValue) => {
        onChange(newValue);
        setInputValue(newValue?.label || "");
      }}
      onInputChange={(_, newInputValue, reason) => {
        if (reason === "input") {
          setInputValue(newInputValue);
          if (value) onChange(null);
        } else if (reason === "clear") {
          setInputValue("");
          onChange(null);
        } else if (reason !== "reset") {
          setInputValue(newInputValue);
        }
      }}
      noOptionsText={
        apiError ||
        (inputValue.length < 3
          ? "Enter at least 3 characters"
          : "No locations found")
      }
      renderInput={(params) => (
        <TextField
          {...params}
          required
          label={label}
          error={Boolean(error || apiError)}
          helperText={error || apiError}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <>
                  <InputAdornment position="start">
                    <LocationOnIcon fontSize="small" />
                  </InputAdornment>
                  {params.slotProps.input.startAdornment}
                </>
              ),
              endAdornment: (
                <>
                  {loading && (
                    <CircularProgress
                      size={18}
                      color="inherit"
                    />
                  )}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
};

export default LocationAutocomplete;
