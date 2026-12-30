"""Load only explicitly verified campus coordinates and pedestrian paths."""
import csv
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
LOCATION_FILE = BACKEND_DIR / "campus_survey_template.csv"
PATH_FILE = BACKEND_DIR / "walking_paths_template.csv"


def is_verified(value):
    return str(value or "").strip().lower() in {"yes", "true", "1", "verified"}


def load_campus_coordinates():
    coordinates = {}
    if not LOCATION_FILE.exists():
        return coordinates
    with LOCATION_FILE.open(newline="", encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            if not is_verified(row.get("verified")):
                continue
            try:
                name = (row.get("location_name") or "").strip()
                latitude = float(row["latitude"])
                longitude = float(row["longitude"])
                if name and -90 <= latitude <= 90 and -180 <= longitude <= 180:
                    coordinates[name] = [latitude, longitude]
            except (ValueError, TypeError, KeyError):
                continue
    return coordinates


def load_campus_graph():
    graph = {}
    if not PATH_FILE.exists():
        return graph
    with PATH_FILE.open(newline="", encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            if not is_verified(row.get("path_verified")):
                continue
            start = (row.get("start_location") or "").strip()
            end = (row.get("end_location") or "").strip()
            try:
                distance = float(row.get("distance_metres", ""))
            except (ValueError, TypeError):
                continue
            if not start or not end or start == end or distance <= 0:
                continue
            graph.setdefault(start, {})
            graph.setdefault(end, {})
            graph[start][end] = distance
            if is_verified(row.get("bidirectional")):
                graph[end][start] = distance
    return graph


def validate_campus_graph(graph):
    errors = []
    for location, connections in graph.items():
        for neighbour, distance in connections.items():
            if neighbour not in graph:
                errors.append(f"Missing graph location: {neighbour}")
            if distance <= 0:
                errors.append(f"Invalid distance: {location} to {neighbour}")
    return errors


CAMPUS_GRAPH = load_campus_graph()
CAMPUS_COORDINATES = load_campus_coordinates()


def get_graph_status():
    errors = validate_campus_graph(CAMPUS_GRAPH)
    graph_names = set(CAMPUS_GRAPH)
    coordinate_names = set(CAMPUS_COORDINATES)
    missing_coordinates = sorted(graph_names - coordinate_names)
    missing_graph_nodes = sorted(coordinate_names - graph_names)
    ready = bool(CAMPUS_GRAPH) and bool(CAMPUS_COORDINATES) and not errors and not missing_coordinates
    if ready:
        message = "Verified campus walking paths and coordinates are available."
    else:
        message = "Navigation is unavailable until the team adds and verifies campus walking paths and coordinates."
    return {
        "graph_locations": len(CAMPUS_GRAPH),
        "coordinate_locations": len(CAMPUS_COORDINATES),
        "graph_errors": errors,
        "locations_missing_coordinates": missing_coordinates,
        "coordinates_without_paths": missing_graph_nodes,
        "ready_for_navigation": ready,
        "message": message,
    }
