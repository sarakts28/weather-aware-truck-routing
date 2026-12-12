from django.conf import settings
from .utilies import format_routes
import requests


def get_location_geocode(location):
    api_key = settings.GEO_API_KEY

    url = "https://api.geoapify.com/v1/geocode/search"

    params = {
        "text": location,
        "apiKey": api_key
    }

    response = requests.get(url, params=params, timeout=15)
    response.raise_for_status()

    features = response.json().get('features', [])

    if not features:
        return None

    return features[0]['geometry']['coordinates']


def calculate_distance(originCoordinates, destinationCoordinates, check_intervale):
    print(originCoordinates, destinationCoordinates, settings.TOM_TOM_API_KEY)
    
    origin = f"{originCoordinates[1]},{originCoordinates[0]}"
    destination = f"{destinationCoordinates[1]},{destinationCoordinates[0]}"

    url = f"https://api.tomtom.com/routing/1/calculateRoute/{origin}:{destination}/json?"

   
    params = {
    "key": settings.TOM_TOM_API_KEY,
    # "apiVersion": 1,
    "maxAlternatives": 2,
    "alternativeType": "anyRoute",
    "travelMode": "truck",
    # "routeType": "fast",
    "traffic": "live",
    "routeRepresentation": "polyline",
    "extendedRouteRepresentation": [
        "distance",
        "travelTime"
    ]
    }

 

    response = requests.get(url, params=params, timeout=15)
    
    print("Total Routes:", len(response.json()["routes"]))

    response.raise_for_status()
    return format_routes(response.json(), check_intervale)
