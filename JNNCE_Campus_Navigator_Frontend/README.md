# JNNCE Campus Navigator – Frontend

This folder contains the frontend only: HTML, CSS, JavaScript and Leaflet.js.

## 1. Open in VS Code

1. Extract `JNNCE_Campus_Navigator_Frontend.zip`.
2. Open Visual Studio Code.
3. Select **File → Open Folder**.
4. Choose the extracted `JNNCE_Campus_Navigator_Frontend` folder.
5. Open `index.html`.

## 2. Run the website

Recommended beginner method:

1. In VS Code, open **Extensions** (left sidebar).
2. Search for **Live Server** by Ritwick Dey and install it.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Your browser should open the website.

Internet is required for Google Fonts, Leaflet.js and OpenStreetMap tiles because these are loaded from online CDNs/services.

## 3. Files

- `index.html` – page structure and content
- `style.css` – colours, layout, responsive design
- `script.js` – search, category filters, facility cards, map markers and backend requests

## 4. Demo data and campus accuracy

The page starts with sample facility names so you can test the interface immediately. These records are explicitly marked **To be verified**. They are not confirmation that every facility exists at the listed place. The demo records contain no made-up coordinates, so the map will initially show a world view without campus pins.

Your team must physically verify facility names, access, building/floor information, coordinates and walkable paths before publishing them.

## 5. Connecting your teammates' Flask backend

The frontend currently expects these example endpoints. Your team must confirm the exact endpoint names and JSON format with the backend developer.

### GET `/api/facilities`

Expected example response:

```json
[
  {
    "id": "library",
    "name": "Library",
    "category": "Academic",
    "building": "Verified building name",
    "description": "Library and reading facilities",
    "access": "Students",
    "verified": true,
    "latitude": 13.000000,
    "longitude": 75.000000
  }
]
```

Replace the example coordinates above with actual surveyed values. The numbers are format examples only, not JNNCE coordinates.

### POST `/api/route`

Request body:

```json
{
  "start_id": "main-gate",
  "destination_id": "library"
}
```

Expected response:

```json
{
  "coordinates": [
    [13.000000, 75.000000],
    [13.000100, 75.000100]
  ],
  "distance_meters": 120
}
```

Each coordinate is `[latitude, longitude]`. The backend should return points from its surveyed pedestrian-path graph, not a straight line between buildings.

### Set backend address

At the top of `script.js`, change:

```js
const API_BASE = "http://127.0.0.1:5000/api";
```

if your backend uses another address or port.

If the frontend and backend run on different origins, the Flask backend may need to enable CORS for the frontend's local development address.

## 6. Important

This is a frontend starter implementation, not the complete integrated project. Real directions require your teammates' Flask API, facility database, verified coordinates and Dijkstra route data. Keep the OpenStreetMap attribution visible and follow its tile usage policy.
