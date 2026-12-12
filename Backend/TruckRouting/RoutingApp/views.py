from django.shortcuts import render
from .serializer import RouteSerializer
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status
from .services.distanceCalculation import get_location_geocode 
from .services.distanceCalculation import calculate_distance
# Create your views here.
@api_view(['Post'])
def get_route(request):
    print("Content Type:", request.content_type, flush=True)
    print("Request Data:", request.data, flush=True)
    serializer = RouteSerializer(data=request.data)
    if serializer.is_valid():
        location_Origin = get_location_geocode(request.data['origin'])
        location_Destination = get_location_geocode(request.data['destination'])
        if location_Origin is not None and location_Destination is not None:
            location_Origin_data = location_Origin
            location_Destination_data = location_Destination

            distance = calculate_distance(location_Origin_data, location_Destination_data, request.data['checkpoint_interval'])
            return Response({
                "information": request.data,
                "distance": distance
            })
        else:
            return Response({
                "message": "Failed to fetch location origin or destination geocode",
                "error": location_Origin.text or location_Destination.text
            }, status=status.HTTP_400_BAD_REQUEST)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


