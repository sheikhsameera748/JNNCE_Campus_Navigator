# Project Verification Report

Inspection and checks performed against the uploaded project archive and the updated working copy.

## PASS

- ZIP archive opened and both backend/frontend directories identified.
- Python source compilation: `app.py`, `database.py`, `navigation.py`, `campus_graph.py`.
- JavaScript syntax check using `node --check`.
- SQLite database opened successfully.
- Database schema checked; buildings, floors and facilities tables exist.
- One building and three floors present.
- Exactly five facility rows present; no duplicate confirmed facility names.
- Ground Floor: ECE Department and Waiting Room.
- First Floor: ETE Department and Principal's Chamber.
- Second Floor: ISE Department.
- Foreign-key check returned no violations.
- Backend database helper queries exercised directly: all facilities, buildings, floors, floor facilities and ISE search.
- Navigation loader reports zero verified graph nodes and zero verified coordinate locations, as expected from blank/unverified CSV templates.
- Dijkstra call correctly raises an unavailable-data error rather than returning a fabricated route.
- Dijkstra algorithm unit check using an isolated synthetic three-node test graph passed; synthetic values were used only to test the algorithm and were not added to campus data.

## BLOCKED / NOT TESTED

- Flask HTTP endpoint tests: BLOCKED because Flask and Flask-CORS are not installed in the execution environment and package installation was unavailable due to network/DNS restrictions.
- Live Flask startup and browser end-to-end test: NOT TESTED.
- Leaflet map rendering, mobile browser layout and screenshot capture: NOT TESTED.
- Successful route calculation: BLOCKED BY MISSING DATA (no surveyed and verified paths/coordinates were supplied).
- Additional facility entry for ISE Laboratories: pending confirmation as a separate facility record; not added because the database currently contains only the five confirmed records.

## Important limitation

Compilation and direct SQLite/helper tests do not replace live HTTP or browser testing. Run the installation and smoke-test commands in the root README on the submission computer.
