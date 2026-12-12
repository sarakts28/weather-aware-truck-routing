# Weather-Aware Truck Routing

## Project Overview

Weather-Aware Truck Routing is a full-stack web application designed to help truck drivers evaluate alternative routes based on travel distance, estimated travel time, vehicle load, and forecasted weather conditions.

The application integrates third-party routing, geocoding, and weather forecasting APIs to provide route visualization, weather checkpoints, and risk assessment through an interactive map.

This project was developed as part of the Spotter Full-Stack Developer Technical Assessment.

## Features

- Origin and destination autocomplete.
- Departure date and time selection.
- Truck load weight input.
- Alternative route calculation.
- Configurable weather checkpoint intervals of 10, 25, or 50 miles.
- Estimated arrival time calculation.
- Weather forecasting along route checkpoints.
- Weather-based risk classification.
- Interactive route and checkpoint visualization.
- Route comparison and recommendation.
- Frontend and backend input validation.

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | User interface development |
| TypeScript | Type safety |
| Vite | Build and development tooling |
| Material UI | UI components and responsive layouts |
| React Leaflet | Interactive map visualization |
| Axios | Backend API communication |
| Day.js | Date and time handling |
| Geoapify | Location autocomplete |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Django | Backend framework |
| Django REST Framework | REST API development |
| Requests | Third-party API communication |
| Python-dotenv | Environment variable management |
| Django CORS Headers | Cross-origin request configuration |
| Gunicorn | Production WSGI server |
| Pipenv | Dependency management |

## Third-Party API Integrations

### Geoapify

Used for location autocomplete and geocoding. Converts origin and destination names into geographical coordinates required by the routing service.

### TomTom Routing API

Used to calculate alternative routes between the selected origin and destination.

Provides route geometry, travel distance, estimated travel duration, and traffic-related information.

### Open-Meteo

Used to retrieve weather forecasts for geographical checkpoints along each route.

Weather information is evaluated against estimated checkpoint arrival times to assess potential driving risks.

## Application Architecture

```text
React Frontend
      |
      | REST API / JSON
      |
Django REST Framework
      |
      |-- Geoapify Geocoding API
      |
      |-- TomTom Routing API
      |
      |-- Checkpoint Calculation
      |
      |-- Open-Meteo Weather API
      |
      |-- Weather Risk Assessment
      |
      |-- Formatted Route Response
      |
React Map and Route Visualization
```

The frontend is responsible for user interaction, input validation, route comparison, and map visualization.

The backend handles third-party API communication, route processing, checkpoint generation, weather evaluation, and response formatting.

## Application Workflow

1. The user selects an origin and destination.
2. The user enters the departure date, departure time, truck load weight, and checkpoint interval.
3. The frontend validates and submits the request to the Django backend.
4. The backend converts locations into geographical coordinates using Geoapify.
5. TomTom calculates alternative routes.
6. Route geometry is processed to generate distance-based checkpoints.
7. Estimated arrival times are calculated for weather evaluation.
8. Open-Meteo provides forecasted weather information.
9. Weather conditions are classified into risk levels.
10. The processed route information is returned to the frontend.
11. The frontend displays routes, weather checkpoints, and route comparison information.

## Weather Risk Assessment

Weather conditions are classified into five risk categories:

| Risk Level | Description |
|---|---|
| Low | Relatively favorable driving conditions |
| Moderate | Conditions requiring additional awareness |
| High | Potentially hazardous driving conditions |
| Severe | Significant weather-related driving risk |
| No Travel | Extremely hazardous weather conditions |

The assessment evaluates weather parameters including wind speed, rainfall, and snowfall.

Weather information is associated with route checkpoints to help users identify potentially hazardous sections of their journey.

## Route Recommendation

Alternative routes are compared using travel distance, estimated travel duration, and available weather risk information.

The route comparison interface helps users evaluate available alternatives before selecting a route.

## Project Structure

```text
Weather-Aware-Truck-Routing/
│
├── Backend/
│   ├── TruckRouting/
│   │   ├── RoutingApp/
│   │   ├── TruckRouting/
│   │   │   ├── settings.py
│   │   │   ├── urls.py
│   │   │   ├── wsgi.py
│   │   │   └── asgi.py
│   │   └── manage.py
│   │
│   ├── Pipfile
│   ├── Pipfile.lock
│   └── requirements.txt
│
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── .env.example
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Python 3.12
- Node.js
- npm
- Pipenv
- Geoapify API key
- TomTom API key

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Weather-Aware-Truck-Routing
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Install Pipenv if it is not already installed:

```bash
pip install pipenv
```

Install backend dependencies:

```bash
pipenv sync
```

Create a `.env` file inside:

```text
Backend/TruckRouting/TruckRouting/.env
```

Configure the required environment variables:

```env
Django_Key=your_django_secret_key
Debug=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
geoApiKey=your_geoapify_api_key
tomTomApiKey=your_tomtom_api_key
```

Apply Django's default migrations:

```bash
pipenv run python TruckRouting/manage.py migrate
```

Start the backend server:

```bash
pipenv run python TruckRouting/manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 3. Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm ci
```

Create a `.env` file inside the frontend directory and configure the frontend environment variables using the root `.env.example` as a reference.

Start the frontend development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Sample API Request

The frontend submits a JSON payload to the backend route calculation API.

```json
{
  "origin": "Chicago, Illinois, USA",
  "destination": "Detroit, Michigan, USA",
  "departure_time": "2026-12-15T08:00:00Z",
  "load_weight": 35000,
  "checkpoint_interval": 25
}
```

The backend processes the request and returns alternative routes containing route information, geographical coordinates, checkpoint information, weather forecasts, and risk classifications.

## Environment and Security

- Sensitive backend API keys are managed through environment variables.
- Environment files are excluded from version control.
- A common `.env.example` provides configuration guidance.
- Django debug mode is disabled in production.
- Allowed hosts and CORS origins are configurable through environment variables.
- Frontend and backend applications can be deployed independently.

## Database

The application does not require persistent storage for route calculations.

Route and weather information is retrieved