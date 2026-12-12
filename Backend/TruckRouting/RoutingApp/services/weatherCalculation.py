import requests
from datetime import datetime, timezone
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

RISK_LEVELS = [
    "Low",
    "Moderate",
    "High",
    "Severe",
    "No Travel"
]


def calculate_wind_risk(wind):

    if wind < 25:
        return "Low"
    elif wind < 35:
        return "Moderate"
    elif wind < 45:
        return "High"
    elif wind < 55:
        return "Severe"
    else:
        return "No Travel"


def calculate_rain_risk(rain):

    if rain < 0.10:
        return "Low"
    elif rain < 0.25:
        return "Moderate"
    elif rain < 0.50:
        return "High"
    elif rain <= 1.00:
        return "Severe"
    else:
        return "No Travel"


def calculate_snow_risk(snow):

    if snow < 0.5:
        return "Low"
    elif snow < 1.0:
        return "Moderate"
    elif snow < 2.0:
        return "High"
    elif snow <= 3.0:
        return "Severe"
    else:
        return "No Travel"


def calculate_risk(wind, rain, snow):

    wind_risk = calculate_wind_risk(wind)
    rain_risk = calculate_rain_risk(rain)
    snow_risk = calculate_snow_risk(snow)

    overall_risk = max(
        [wind_risk, rain_risk, snow_risk],
        key=RISK_LEVELS.index
    )

    return {
        "wind_risk": wind_risk,
        "rain_risk": rain_risk,
        "snow_risk": snow_risk,
        "overall_risk": overall_risk
    }


def get_weather(latitude, longitude, eta):

    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "hourly": (
            "temperature_2m,"
            "wind_speed_10m,"
            "rain,"
            "snowfall,"
            "visibility"
        ),
        "wind_speed_unit": "mph",
        "precipitation_unit": "mm",
        "timezone": "GMT",
        "forecast_days": 7
    }

    session = requests.Session()
    retry = Retry(
        total=3,
        backoff_factor=2,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"],
        respect_retry_after_header=True,
        raise_on_status=False
    )

    session.mount(
        "https://",
        HTTPAdapter(max_retries=retry)
    )

    response = session.get(
        url,
        params=params,
        timeout=15
    )

    # response = requests.get(
    #     url,
    #     params=params,
    #     timeout=15
    # )

    print("Weather API Status:", response.status_code, flush=True)

    if response.status_code != 200:
        print("Weather API Error:", response.text, flush=True)


    response.raise_for_status()

    data = response.json()

    hourly = data["hourly"]

    # Convert TomTom ETA into UTC
    eta_time = datetime.fromisoformat(
        eta.replace("Z", "+00:00")
    ).astimezone(timezone.utc)

    # Weather API returns UTC timestamps
    forecast_times = [
        datetime.fromisoformat(time).replace(
            tzinfo=timezone.utc
        )
        for time in hourly["time"]
    ]

    if not forecast_times:
        raise ValueError("No weather forecasts available")

    if not forecast_times[0] <= eta_time <= forecast_times[-1]:
        raise ValueError("ETA is outside forecast range")

    # Find the nearest forecast to TomTom ETA
    closest_index = min(
        range(len(forecast_times)),
        key=lambda i: abs(
            forecast_times[i] - eta_time
        )
    )

    # Hourly precipitation represents the preceding hour.
    # Select the hour ending at or after the ETA.
    precipitation_index = next(
        i for i, time in enumerate(forecast_times)
        if time >= eta_time
    )

    wind = hourly["wind_speed_10m"][closest_index]

    rain_mm = hourly["rain"][precipitation_index]

    snow_cm = hourly["snowfall"][precipitation_index]

    if any(value is None for value in [wind, rain_mm, snow_cm]):
        raise ValueError("Incomplete weather forecast")

    # Convert millimeters to inches
    rain = rain_mm / 25.4

    # Convert centimeters to inches
    snow = snow_cm / 2.54

    risk = calculate_risk(wind, rain, snow)

    return {
        "weather": {
            "forecast_time": forecast_times[
                closest_index
            ].isoformat(),

            "precipitation_hour_ending": forecast_times[
                precipitation_index
            ].isoformat(),

            "temperature_celsius": hourly[
                "temperature_2m"
            ][closest_index],

            "wind_speed_mph": round(wind, 2),

            "rain_inches_per_hour": round(rain, 3),

            "snow_inches_per_hour": round(snow, 3),

            "visibility_meters": hourly[
                "visibility"
            ][closest_index]
        },

        "risk": risk
    }