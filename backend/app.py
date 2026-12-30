from campus_graph import get_graph_status
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3

from database import (
    create_tables,
    get_all_facilities,
    get_all_buildings,
    get_floors_by_building,
    get_facilities_by_floor,
    get_building,
    get_floor,
    get_categories,
    get_locations,
    get_connection,
    search_facilities
)

from navigation import shortest_path


app = Flask(__name__)
CORS(app)

# Create database tables when the server starts.
create_tables()


@app.route("/")
def home():
    return jsonify({
        "message": "JNNCE Campus Navigator API is running"
    })


# Get all campus facilities.
@app.route("/api/facilities", methods=["GET"])
def facilities():
    return jsonify(get_all_facilities())


# Get one facility using its ID.
@app.route("/api/facilities/<int:facility_id>", methods=["GET"])
def facility_details(facility_id):
    connection = get_connection()

    try:
        result = connection.execute(
            "SELECT * FROM facilities WHERE id = ?",
            (facility_id,)
        ).fetchone()

        if result is None:
            return jsonify({"error": "Facility not found"}), 404

        return jsonify(dict(result))

    finally:
        connection.close()


# Search campus facilities.
@app.route("/api/search", methods=["GET"])
def search():
    query = request.args.get("q", "").strip()

    if not query:
        return jsonify([])

    return jsonify(search_facilities(query))


# Get facility categories.
@app.route("/api/categories", methods=["GET"])
def categories():
    return jsonify(get_categories())


# Get all locations.
@app.route("/api/locations", methods=["GET"])
def locations():
    return jsonify(get_locations())


# Get all campus buildings.
@app.route("/api/buildings", methods=["GET"])
def buildings():
    return jsonify(get_all_buildings())


# Get floors inside a building.
@app.route(
    "/api/buildings/<int:building_id>/floors",
    methods=["GET"]
)
def building_floors(building_id):
    building = get_building(building_id)

    if building is None:
        return jsonify({"error": "Building not found"}), 404

    return jsonify(get_floors_by_building(building_id))


# Get facilities on a particular floor.
@app.route(
    "/api/floors/<int:floor_id>/facilities",
    methods=["GET"]
)
def floor_facilities(floor_id):
    floor = get_floor(floor_id)

    if floor is None:
        return jsonify({"error": "Floor not found"}), 404

    return jsonify(get_facilities_by_floor(floor_id))


# Find a walking route using facility IDs.
@app.route("/api/route", methods=["POST"])
def find_route():
    data = request.get_json(silent=True) or {}

    start_id = data.get("start_id")
    destination_id = data.get("destination_id")

    if start_id is None or destination_id is None:
        return jsonify({
            "error": "start_id and destination_id are required"
        }), 400

    if str(start_id) == str(destination_id):
        return jsonify({"error": "Starting point and destination must be different."}), 400

    connection = get_connection()

    try:
        start = connection.execute(
            "SELECT name FROM facilities WHERE id = ?",
            (start_id,)
        ).fetchone()

        destination = connection.execute(
            "SELECT name FROM facilities WHERE id = ?",
            (destination_id,)
        ).fetchone()

    finally:
        connection.close()

    if start is None or destination is None:
        return jsonify({
            "error": "Starting point or destination not found"
        }), 404

    # Never attempt or advertise routing unless the graph and coordinates
    # were loaded from explicitly verified survey records.
    status = get_graph_status()
    if not status["ready_for_navigation"]:
        return jsonify({
            "error": status["message"],
            "navigation_status": status
        }), 503

    try:
        result = shortest_path(
            start["name"],
            destination["name"]
        )
    except ValueError as error:
        return jsonify({"error": str(error)}), 404

    if not result:
        return jsonify({
            "error": "No route found between these locations"
        }), 404

    return jsonify({
        "start": result["start"],
        "destination": result["destination"],
        "distance_meters": result["distance"],
        "coordinates": result["route_coordinates"],
        "estimated_walking_time_minutes": result["estimated_walking_time_minutes"],
        "directions": result["directions"],
        "verified": True
    })


# Keep the older GET route available.
@app.route(
    "/api/route/<string:start>/<string:end>",
    methods=["GET"]
)
def old_route(start, end):
    status = get_graph_status()
    if not status["ready_for_navigation"]:
        return jsonify({"error": status["message"], "navigation_status": status}), 503
    try:
        result = shortest_path(start, end)
    except ValueError as error:
        return jsonify({"error": str(error)}), 404

    if not result:
        return jsonify({"error": "No route found"}), 404

    return jsonify(result)


@app.errorhandler(sqlite3.IntegrityError)
def handle_database_error(error):
    return jsonify({
        "error": "Database constraint error",
        "details": str(error)
    }), 400

@app.errorhandler(sqlite3.Error)
def handle_database_failure(error):
    app.logger.exception("Database operation failed")
    return jsonify({"error": "A database operation failed."}), 500


@app.route("/api/navigation/status", methods=["GET"])
def navigation_status():
    return jsonify(get_graph_status()), 200


if __name__ == "__main__":
    app.run(debug=True)