
import sqlite3
from pathlib import Path

DATABASE = Path(__file__).resolve().parent / "campus.db"


def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def _columns(connection, table_name):
    return {
        row["name"]
        for row in connection.execute(
            f"PRAGMA table_info({table_name})"
        ).fetchall()
    }


def create_tables():
    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS buildings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                description TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS floors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                building_id INTEGER NOT NULL,
                floor_number INTEGER NOT NULL,
                floor_name TEXT NOT NULL,
                description TEXT,
                FOREIGN KEY (building_id)
                    REFERENCES buildings(id)
                    ON DELETE CASCADE,
                UNIQUE (building_id, floor_number)
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS facilities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                latitude REAL,
                longitude REAL,
                verified INTEGER NOT NULL DEFAULT 0
            )
        """)

        columns = _columns(connection, "facilities")

        if "floor_id" not in columns:
            connection.execute("""
                ALTER TABLE facilities
                ADD COLUMN floor_id INTEGER
            """)

        if "room_number" not in columns:
            connection.execute("""
                ALTER TABLE facilities
                ADD COLUMN room_number TEXT
            """)

        if "description" not in columns:
            connection.execute("""
                ALTER TABLE facilities
                ADD COLUMN description TEXT
            """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_facilities_floor
            ON facilities(floor_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_facilities_name
            ON facilities(name)
        """)

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def add_building(name, description=None):
    connection = get_connection()

    try:
        cursor = connection.execute(
            "INSERT INTO buildings (name, description) VALUES (?, ?)",
            (name, description)
        )
        connection.commit()
        return cursor.lastrowid
    finally:
        connection.close()


def add_floor(building_id, floor_number, floor_name, description=None):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO floors
            (building_id, floor_number, floor_name, description)
            VALUES (?, ?, ?, ?)
        """, (building_id, floor_number, floor_name, description))

        connection.commit()
        return cursor.lastrowid
    finally:
        connection.close()


def add_facility(
    name,
    category,
    latitude=None,
    longitude=None,
    floor_id=None,
    room_number=None,
    description=None,
    verified=False
):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO facilities
            (name, category, latitude, longitude,
             floor_id, room_number, description, verified)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            name, category, latitude, longitude,
            floor_id, room_number, description,
            int(verified)
        ))

        connection.commit()
        return cursor.lastrowid
    finally:
        connection.close()


def _facility_query(query, parameters=()):
    connection = get_connection()

    try:
        results = connection.execute(query, parameters).fetchall()
        return [dict(row) for row in results]
    finally:
        connection.close()


def get_all_facilities():
    return _facility_query("""
        SELECT facilities.*,
               floors.floor_number,
               floors.floor_name,
               buildings.name AS building_name
        FROM facilities
        LEFT JOIN floors ON facilities.floor_id = floors.id
        LEFT JOIN buildings ON floors.building_id = buildings.id
        ORDER BY facilities.name
    """)


def get_facilities_by_floor(floor_id):
    return _facility_query("""
        SELECT facilities.*, floors.floor_number, floors.floor_name,
               buildings.name AS building_name
        FROM facilities
        LEFT JOIN floors ON facilities.floor_id = floors.id
        LEFT JOIN buildings ON floors.building_id = buildings.id
        WHERE facilities.floor_id = ?
        ORDER BY facilities.name
    """, (floor_id,))


def search_facilities(query):
    search = f"%{query}%"

    return _facility_query("""
        SELECT facilities.*,
               floors.floor_number,
               floors.floor_name,
               buildings.name AS building_name
        FROM facilities
        LEFT JOIN floors ON facilities.floor_id = floors.id
        LEFT JOIN buildings ON floors.building_id = buildings.id
        WHERE facilities.name LIKE ?
           OR facilities.category LIKE ?
           OR facilities.room_number LIKE ?
           OR floors.floor_name LIKE ?
           OR buildings.name LIKE ?
        ORDER BY facilities.name
    """, (search, search, search, search, search))


def get_all_buildings():
    return _facility_query("""
        SELECT * FROM buildings ORDER BY name
    """)


def get_floors_by_building(building_id):
    return _facility_query("""
        SELECT * FROM floors
        WHERE building_id = ?
        ORDER BY floor_number
    """, (building_id,))


def get_building(building_id):
    results = _facility_query(
        "SELECT * FROM buildings WHERE id = ?",
        (building_id,)
    )
    return results[0] if results else None


def get_floor(floor_id):
    results = _facility_query(
        "SELECT * FROM floors WHERE id = ?",
        (floor_id,)
    )
    return results[0] if results else None


def get_categories():
    results = _facility_query("""
        SELECT DISTINCT category
        FROM facilities
        ORDER BY category
    """)
    return [row["category"] for row in results]


def get_locations():
    return get_all_facilities()


if __name__ == "__main__":
    create_tables()
    print(f"Database schema ready: {DATABASE}")
