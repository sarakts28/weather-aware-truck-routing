from geopy.distance import geodesic
from datetime import datetime, timedelta
from .weatherCalculation import get_weather


def format_routes(data, check_intervale):

    routes = []

    for index, route in enumerate(data["routes"]):

        summary = route["summary"]

        coordinates = []

        for leg in route["legs"]:
            for point in leg["points"]:
                coordinates.append([
                    point["latitude"],
                    point["longitude"]
                ])

        total_miles = summary["lengthInMeters"] / 1609.344

        duration_seconds = summary["travelTimeInSeconds"]

        departure_time = summary["departureTime"]

        intervals = calculate_intervals(
            coordinates,
            check_intervale,
            total_miles,
            duration_seconds,
            departure_time
        )

        routes.append({
            "route_id": index + 1,

            "route_information": {
                "distance_miles": round(total_miles, 2),
                "duration_seconds": duration_seconds,
                "traffic_delay": summary["trafficDelayInSeconds"],
                "departure_time": departure_time,
                "arrival_time": summary["arrivalTime"],
                # "coordinates": coordinates
            },

            "intervals": intervals
        })

    return routes


def calculate_intervals(
    coordinates,
    check_intervale,
    total_miles,
    duration_seconds,
    departure_time
):

    if len(coordinates) < 2 or total_miles <= 0:
        return []

    interval = float(check_intervale)

    if interval <= 0:
        raise ValueError("Interval must be positive")

    departure = datetime.fromisoformat(
        departure_time.replace("Z", "+00:00")
    )

    intervals = []

    # Calculate distance between consecutive points
    segment_distances = [
        geodesic(
            coordinates[i - 1],
            coordinates[i]
        ).miles
        for i in range(1, len(coordinates))
    ]

    geometry_distance = sum(segment_distances)

    if geometry_distance == 0:
        return []

    # Align geometry distance with TomTom's road distance
    scale = total_miles / geometry_distance

    accumulated_distance = 0
    start_mile = 0

    next_checkpoint = min(interval, total_miles)

    start_point = coordinates[0]

    interval_coordinates = [start_point]

    # Calculate estimated arrival time
    def get_eta(miles):

        seconds = (
            miles / total_miles
        ) * duration_seconds

        return (
            departure + timedelta(seconds=seconds)
        ).isoformat()

    for i in range(1, len(coordinates)):

        p1 = coordinates[i - 1]
        p2 = coordinates[i]

        segment_distance = segment_distances[i - 1] * scale

        if segment_distance == 0:
            continue

        segment_end = accumulated_distance + segment_distance

        # Avoid floating-point issues at the destination
        if i == len(coordinates) - 1:
            segment_end = total_miles

        while (
            next_checkpoint <= segment_end + 1e-8
            and start_mile < total_miles
        ):

            ratio = (
                next_checkpoint - accumulated_distance
            ) / segment_distance

            ratio = max(0, min(1, ratio))

            # Calculate exact checkpoint coordinates
            end_point = [
                p1[0] + ratio * (p2[0] - p1[0]),
                p1[1] + ratio * (p2[1] - p1[1])
            ]

            if next_checkpoint == total_miles:
                end_point = coordinates[-1]

            interval_coordinates.append(end_point)

            interval_distance = next_checkpoint - start_mile

            interval_duration = (
                interval_distance / total_miles
            ) * duration_seconds

            # Calculate start and end ETA
            start_eta = get_eta(start_mile)
            end_eta = get_eta(next_checkpoint)

            # Fetch weather and calculate risk
            # using endpoint coordinates and ETA
            weather_result = get_weather(
                latitude=end_point[0],
                longitude=end_point[1],
                eta=end_eta
            )

            intervals.append({

                "interval_id": len(intervals) + 1,

                "start_mile": round(start_mile, 2),

                "end_mile": round(next_checkpoint, 2),

                "distance_miles": round(
                    interval_distance, 2
                ),

                "duration_seconds": round(
                    interval_duration
                ),

                "start_point": {
                    "latitude": start_point[0],
                    "longitude": start_point[1],
                    "eta": start_eta
                },

                "end_point": {
                    "latitude": end_point[0],
                    "longitude": end_point[1],
                    "eta": end_eta
                },

                "coordinates": interval_coordinates,

                "weather": weather_result["weather"],

                "risk": weather_result["risk"]
            })

            # Previous endpoint becomes the next start point
            start_point = end_point
            start_mile = next_checkpoint

            interval_coordinates = [start_point]

            next_checkpoint = min(
                next_checkpoint + interval,
                total_miles
            )

        accumulated_distance = segment_end

        interval_coordinates.append(p2)

    return intervals