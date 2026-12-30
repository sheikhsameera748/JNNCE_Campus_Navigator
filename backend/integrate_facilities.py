
import sqlite3
import re
from database import DATABASE, create_tables

facilities = [
    ("Main Gate", "Transport", 13.965687, 75.579971, "JNNCE Main Entrance", []),
    ("Administrative Office", "Administration", 13.966884, 75.579787, "Administrative Block", []),
    ("Library", "Academic", 13.965893, 75.578127, "B02 - Library", []),
    ("Canteen", "Food", 13.964593, 75.578993, "JNNCE Canteen", []),
    ("Sports Ground", "Sports", 13.967679, 75.578916, "Campus area", []),
    ("Parking Area", "Transport", 13.964856, 75.579756, "Parking zone", []),
    ("AI/ML", "Academic", 13.965804, 75.577944, "B02", []),
    ("Civil Department", "Academic", 13.966408, 75.579294, "B03", []),
    ("Mech", "Academic", 13.965974, 75.579350, "B03", []),
    ("Girl's Waiting Room", "Other", 13.965948, 75.579538, "B01", ["Waiting Room"]),
    ("ETE Department", "Academic", 13.966342, 75.579549, "B01", ["ETE"]),
    ("IS Lab 4", "Academic", 13.966638, 75.579631, "B01", ["IS Lab4"]),
    ("Principal's Chamber", "Administration", 13.966585, 75.579544, "B01", ["Principal Chamber"]),
    ("ECE Department", "Academic", 13.966151, 75.579552, "B01", ["ECE"]),
    ("EEE", "Academic", 13.965673, 75.578850, "B05", []),
    ("Society", "Other", 13.964369, 75.579080, "B07", []),
    ("Canara Bank", "Administration", 13.964494, 75.579397, "B08", []),
    ("Data Science", "Academic", 13.965651, 75.579344, "B06", []),
    ("IS Lab 3", "Academic", 13.966154, 75.579462, "B01", ["IS Lab3"]),
    ("IS Lab 2", "Academic", 13.966408, 75.579480, "B01", ["IS Lab2"]),
    ("IS Lab 1", "Academic", 13.966538, 75.579509, "B01", ["IS Lab1"]),
    ("IS Lab 5", "Academic", 13.966710, 75.579606, "B01", ["IS Lab5"]),
    ("ISE Department", "Academic", 13.966269, 75.579439, "B01", []),
    ("Step Block", "Other", 13.964757, 75.579493, "B09", []),
    ("CSE Department", "Academic", 13.964830, 75.578959, "B04", []),
    ("IDEA Lab", "Academic", 13.965089, 75.579053, "B10", []),
    ("Sharavathi Boys Hostel", "Hostels", 13.964648, 75.578658, "B11", []),
    ("Krishna Boys Hostel", "Hostels", 13.964347, 75.577990, "B12", []),
    ("Bus Shed", "Transport", 13.965491, 75.578526, "Separate campus facility", [])
]


def integrate():
    create_tables()
    connection = sqlite3.connect(DATABASE)

    added = 0
    updated = 0

    try:
        building_floor_ids = {}

        # Step 1: Create buildings and placeholder floors.
        for _, _, _, _, location, _ in facilities:
            match = re.search(r"\bB\d{2}\b", location)

            if not match:
                continue

            building_code = match.group(0)

            building = connection.execute(
                "SELECT id FROM buildings WHERE name = ?",
                (building_code,)
            ).fetchone()

            if building:
                building_id = building[0]
            else:
                cursor = connection.execute("""
                    INSERT INTO buildings (name, description)
                    VALUES (?, ?)
                """, (building_code, "Campus building"))

                building_id = cursor.lastrowid

            floor = connection.execute("""
                SELECT id FROM floors
                WHERE building_id = ? AND floor_number = 0
            """, (building_id,)).fetchone()

            if floor:
                floor_id = floor[0]
            else:
                cursor = connection.execute("""
                    INSERT INTO floors
                    (building_id, floor_number, floor_name, description)
                    VALUES (?, 0, ?, ?)
                """, (
                    building_id,
                    "Floor not specified",
                    "Actual floor information pending"
                ))

                floor_id = cursor.lastrowid

            building_floor_ids[building_code] = floor_id

        # Step 2: Update or insert facilities.
        for name, category, lat, lng, location, aliases in facilities:
            match = re.search(r"\bB\d{2}\b", location)

            floor_id = (
                building_floor_ids[match.group(0)]
                if match else None
            )

            names_to_check = [name] + aliases
            placeholders = ",".join("?" for _ in names_to_check)

            existing = connection.execute(
                f"""
                SELECT id FROM facilities
                WHERE LOWER(name) IN ({placeholders})
                LIMIT 1
                """,
                tuple(value.lower() for value in names_to_check)
            ).fetchone()

            if existing:
                connection.execute("""
                    UPDATE facilities
                    SET latitude = ?,
                        longitude = ?,
                        category = ?,
                        verified = 1,
                        floor_id = COALESCE(floor_id, ?),
                        description = ?
                    WHERE id = ?
                """, (
                    lat,
                    lng,
                    category,
                    floor_id,
                    f"Location: {location}",
                    existing[0]
                ))

                updated += 1

            else:
                connection.execute("""
                    INSERT INTO facilities
                    (name, category, latitude, longitude,
                     verified, floor_id, description)
                    VALUES (?, ?, ?, ?, 1, ?, ?)
                """, (
                    name,
                    category,
                    lat,
                    lng,
                    floor_id,
                    f"Location: {location}"
                ))

                added += 1

        connection.commit()

        print("\nBuilding and facility integration completed!")
        print("New facilities added:", added)
        print("Existing facilities updated:", updated)

        print("Total buildings:", connection.execute(
            "SELECT COUNT(*) FROM buildings"
        ).fetchone()[0])

        print("Total floors:", connection.execute(
            "SELECT COUNT(*) FROM floors"
        ).fetchone()[0])

        print("Total facilities:", connection.execute(
            "SELECT COUNT(*) FROM facilities"
        ).fetchone()[0])

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    integrate()
