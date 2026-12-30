
import heapq

try:
    from .campus_graph import (
        CAMPUS_GRAPH,
        CAMPUS_COORDINATES
    )
except ImportError:
    from campus_graph import (
        CAMPUS_GRAPH,
        CAMPUS_COORDINATES
    )

WALKING_SPEED = 80  # metres per minute


def shortest_path(start, end):

    # Check whether verified campus data is available
    if not CAMPUS_GRAPH:
        raise ValueError(
            "Verified campus walking-path data is not available yet."
        )

    # Validate locations
    if start not in CAMPUS_GRAPH:
        raise ValueError(
            f"Unknown starting point: {start}"
        )

    if end not in CAMPUS_GRAPH:
        raise ValueError(
            f"Unknown destination: {end}"
        )

    # Initialize distances
    distances = {
        place: float("inf")
        for place in CAMPUS_GRAPH
    }

    distances[start] = 0

    previous = {}
    queue = [(0, start)]

    # Dijkstra's shortest-path algorithm
    while queue:

        distance, current = heapq.heappop(queue)

        if distance > distances[current]:
            continue

        if current == end:
            break

        for neighbour, weight in CAMPUS_GRAPH[current].items():

            new_distance = distance + weight

            if new_distance < distances[neighbour]:

                distances[neighbour] = new_distance
                previous[neighbour] = current

                heapq.heappush(
                    queue,
                    (new_distance, neighbour)
                )

    # Check route availability
    if distances[end] == float("inf"):
        raise ValueError(
            f"No verified walking route exists between "
            f"{start} and {end}"
        )

    # Reconstruct path
    path = []
    current = end

    while current != start:

        path.append(current)

        if current not in previous:
            raise ValueError("Unable to reconstruct route")

        current = previous[current]

    path.append(start)
    path.reverse()

    # Validate coordinates for every location
    missing = [
        place for place in path
        if place not in CAMPUS_COORDINATES
    ]

    if missing:
        raise ValueError(
            "Verified coordinates unavailable for: "
            + ", ".join(missing)
        )

    route_coordinates = [
        CAMPUS_COORDINATES[place]
        for place in path
    ]

    distance = distances[end]

    walking_time = round(
        distance / WALKING_SPEED, 1
    )

    directions = [
        f"Proceed from {path[i]} to {path[i + 1]}"
        for i in range(len(path) - 1)
    ]

    return {
        "start": start,
        "destination": end,
        "distance": distance,
        "estimated_walking_time_minutes": walking_time,
        "route_coordinates": route_coordinates,
        "directions": directions
    }
