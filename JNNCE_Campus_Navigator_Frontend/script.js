/*
  JNNCE Campus Navigator - Frontend
  Connected to the Flask + SQLite backend.
  Demo facilities are not mixed with real database records.
*/

const API_BASE = "http://127.0.0.1:5000/api";

const icons = {
  Department: "=É≈Û",
  Facility: "=ÉÙÏ",
  Office: "=É≈¢n+≈",
  Academic: "=ÉÙ‹",
  Administration: "=É≈Û",
  Washrooms: "=É‹+",
  Food: "=ÉÏ+n+≈",
  Hostels: "=É≈·",
  Sports: "G‹+",
  Transport: "=É‹Ó",
  Other: "=ÉÙÓ"
};

let facilities = [];
let visibleFacilities = [];
let activeCategory = "All";
let searchRequestNumber = 0;
let map;
let markerLayer;
let routeLayer;

const listEl = document.getElementById("facility-list");
const searchInput = document.getElementById("search-input");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty-state");
const startSelect = document.getElementById("start-select");
const destinationSelect = document.getElementById("destination-select");
const routeMessage = document.getElementById("route-message");
const categoryList = document.getElementById("category-list");
const buildingFilter = document.getElementById("building-filter");
const floorFilter = document.getElementById("floor-filter");
const directionsButton = document.getElementById("directions-button");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status}).`);
  }

  return data;
}

function initMap() {
  map = L.map("map", {
    scrollWheelZoom: false
  }).setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  markerLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

/* Convert backend records into consistent frontend records. */
function normalizeFacility(place) {
  const floorNumber = place.floor_number;

  return {
    id: Number(place.id),
    name: place.name || "Unnamed facility",
    category: place.category || "Other",
    description: place.description || "",
    building:
      place.building_name ||
      place.building ||
      "",
    floor:
      place.floor_name ||
      (floorNumber !== undefined && floorNumber !== null
        ? `Floor ${floorNumber}`
        : ""),
    room_number: place.room_number || "",
    latitude: place.latitude,
    longitude: place.longitude,
    verified: place.verified === true || place.verified === 1
  };
}

function hasCoordinates(place) {
  const latitude = Number(place.latitude);
  const longitude = Number(place.longitude);

  return (
    place.verified === true &&
    place.latitude !== null &&
    place.longitude !== null &&
    place.latitude !== "" &&
    place.longitude !== "" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function updateMap() {
  markerLayer.clearLayers();

  const located = facilities.filter(hasCoordinates);

  located.forEach(place => {
    const marker = L.marker([
      Number(place.latitude),
      Number(place.longitude)
    ]).addTo(markerLayer);

    marker.bindPopup(`
      <strong>${escapeHTML(place.name)}</strong><br>
      ${escapeHTML(place.category)}<br>
      ${escapeHTML(place.building)}
      ${escapeHTML(place.floor)}
    `);
  });

  if (located.length > 0) {
    const bounds = L.latLngBounds(
      located.map(place => [
        Number(place.latitude),
        Number(place.longitude)
      ])
    );

    map.fitBounds(bounds, {
      padding: [35, 35],
      maxZoom: 17
    });
  }
}

/* Build category filters from actual backend data. */
function renderCategories(categories) {
  const uniqueCategories = [
    "All",
    ...new Set(categories.filter(Boolean))
  ];

  if (!uniqueCategories.includes(activeCategory)) {
    activeCategory = "All";
  }

  categoryList.innerHTML = uniqueCategories.map(category => `
    <button
      type="button"
      class="category ${category === activeCategory ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("");
}

function renderFacilities() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = visibleFacilities.filter(place => {
    const matchesCategory =
      activeCategory === "All" ||
      place.category === activeCategory;

    const searchable = [
      place.name,
      place.category,
      place.building,
      place.floor,
      place.room_number,
      place.description
    ].join(" ").toLowerCase();

    return matchesCategory && searchable.includes(query);
  });

  countEl.textContent =
    `${filtered.length} ${filtered.length === 1 ? "place" : "places"} found`;

  listEl.innerHTML = filtered.map(place => {
    const locationDetails = [
      place.building,
      place.floor,
      place.room_number
        ? `Room ${place.room_number}`
        : ""
    ].filter(Boolean).join(" G«Û ");

    return `
      <article class="facility-card">
        <div class="facility-icon">
          ${icons[place.category] || "=ÉÙÏ"}
        </div>

        <div class="facility-info">
          <h3>${escapeHTML(place.name)}</h3>

          <p>
            ${escapeHTML(
              place.description ||
              locationDetails ||
              "Facility information will be updated after verification."
            )}
          </p>

          <div class="facility-meta">
            <span class="tag">
              ${escapeHTML(place.category)}
            </span>

            <span class="status">
              ${place.verified ? "G£Ù Verified" : "To be verified"}
            </span>
          </div>

          ${
            locationDetails
              ? `<p>${escapeHTML(locationDetails)}</p>`
              : ""
          }

          <div class="facility-actions">
            <button data-action="show" data-id="${place.id}">
              View on map GÂ˘
            </button>

            <button data-action="destination" data-id="${place.id}">
              Set destination GÂ∆
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  emptyEl.classList.toggle("hidden", filtered.length !== 0);
}

function populateSelects() {
  const options = facilities.map(place => `
    <option value="${place.id}">
      ${escapeHTML(place.name)}
    </option>
  `).join("");

  startSelect.innerHTML =
    `<option value="">Select starting point</option>${options}`;

  destinationSelect.innerHTML =
    `<option value="">Select destination</option>${options}`;
}

/* Load real database facilities. */
async function loadFacilities() {
  countEl.textContent = "Loading facilities...";
  directionsButton.disabled = true;
  directionsButton.title = "Checking verified campus walking paths...";

  try {
    const [facilityData, buildingData, navigationStatus] = await Promise.all([
      fetchJSON(`${API_BASE}/facilities`),
      fetchJSON(`${API_BASE}/buildings`),
      fetchJSON(`${API_BASE}/navigation/status`)
    ]);

    facilities = (Array.isArray(facilityData) ? facilityData : [])
      .filter(place => place.id !== null && place.id !== undefined)
      .map(normalizeFacility);
    visibleFacilities = [...facilities];

    renderCategories(facilities.map(place => place.category));
    renderFacilities();
    populateSelects();
    updateMap();

    const buildings = Array.isArray(buildingData) ? buildingData : [];
    buildingFilter.innerHTML = '<option value="">All buildings</option>' +
      buildings.map(building => `<option value="${building.id}">${escapeHTML(building.name)}</option>`).join("");

    directionsButton.disabled = !navigationStatus.ready_for_navigation;
    directionsButton.title = navigationStatus.message || "";
    routeMessage.textContent = navigationStatus.ready_for_navigation
      ? "Verified walking routes are available. Select your start and destination."
      : `Navigation unavailable: ${navigationStatus.message || "Verified walking-path data is not available."}`;

    countEl.textContent = facilities.length
      ? `${facilities.length} database facilities loaded`
      : "No facilities have been added yet.";
  } catch (error) {
    facilities = [];
    visibleFacilities = [];
    renderCategories([]);
    renderFacilities();
    populateSelects();
    updateMap();
    directionsButton.disabled = true;
    countEl.textContent = "Could not load facilities.";
    routeMessage.textContent = "Backend connection failed: " + error.message;
    console.error("Initial data loading error:", error);
  }
}

async function runBackendSearch() {
  const requestNumber = ++searchRequestNumber;
  const query = searchInput.value.trim();
  try {
    const data = query
      ? await fetchJSON(`${API_BASE}/search?q=${encodeURIComponent(query)}`)
      : facilities;
    if (requestNumber !== searchRequestNumber) return;
    visibleFacilities = (Array.isArray(data) ? data : []).map(normalizeFacility);
    renderFacilities();
  } catch (error) {
    if (requestNumber !== searchRequestNumber) return;
    routeMessage.textContent = "Search could not be completed: " + error.message;
  }
}

async function loadBuildingFloors(buildingId) {
  floorFilter.innerHTML = '<option value="">All floors</option>';
  floorFilter.disabled = !buildingId;
  if (!buildingId) {
    visibleFacilities = [...facilities];
    renderFacilities();
    return;
  }
  try {
    const floors = await fetchJSON(`${API_BASE}/buildings/${encodeURIComponent(buildingId)}/floors`);
    floorFilter.innerHTML = '<option value="">All floors</option>' +
      floors.map(floor => `<option value="${floor.id}">${escapeHTML(floor.floor_name)}</option>`).join("");
    const building = facilities.filter(place => String(place.building) === String(
      buildingFilter.options[buildingFilter.selectedIndex].text
    ));
    visibleFacilities = building;
    renderFacilities();
  } catch (error) {
    routeMessage.textContent = "Could not load floors: " + error.message;
  }
}

/* Category filtering. */
categoryList.addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");

  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.category === activeCategory
    );
  });

  renderFacilities();
});

searchInput.addEventListener("input", runBackendSearch);

buildingFilter.addEventListener("change", event => {
  loadBuildingFloors(event.target.value);
});

floorFilter.addEventListener("change", async event => {
  const floorId = event.target.value;
  if (!floorId) {
    await loadBuildingFloors(buildingFilter.value);
    return;
  }
  try {
    const data = await fetchJSON(`${API_BASE}/floors/${encodeURIComponent(floorId)}/facilities`);
    visibleFacilities = data.map(normalizeFacility);
    renderFacilities();
  } catch (error) {
    routeMessage.textContent = "Could not load facilities for this floor: " + error.message;
  }
});

/* Facility card actions. */
listEl.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const place = facilities.find(
    item => String(item.id) === button.dataset.id
  );

  if (!place) return;

  if (button.dataset.action === "destination") {
    destinationSelect.value = String(place.id);

    routeMessage.textContent =
      `${place.name} selected as your destination.`;

    document.getElementById("map-section")
      .scrollIntoView({ behavior: "smooth" });

  } else if (button.dataset.action === "show") {

    if (hasCoordinates(place)) {
      map.setView([
        Number(place.latitude),
        Number(place.longitude)
      ], 18);

      markerLayer.eachLayer(marker => {
        if (
          marker.getLatLng().lat === Number(place.latitude) &&
          marker.getLatLng().lng === Number(place.longitude)
        ) {
          marker.openPopup();
        }
      });

    } else {
      routeMessage.textContent =
        `${place.name}: verified coordinates are not available yet.`;
    }

    document.getElementById("map-section")
      .scrollIntoView({ behavior: "smooth" });
  }
});

/* Clear search and reset filters. */
document.getElementById("clear-search")
  .addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "All";
    buildingFilter.value = "";
    floorFilter.innerHTML = '<option value="">All floors</option>';
    floorFilter.disabled = true;
    visibleFacilities = [...facilities];

    document.querySelectorAll(".category").forEach(item => {
      item.classList.toggle(
        "active",
        item.dataset.category === "All"
      );
    });

    renderFacilities();
  });

/* Request a walking route from the backend. */
document.getElementById("directions-button")
  .addEventListener("click", async () => {

    const startId = startSelect.value;
    const destinationId = destinationSelect.value;

    if (!startId || !destinationId) {
      routeMessage.textContent =
        "Please select both a starting point and a destination.";
      return;
    }

    if (startId === destinationId) {
      routeMessage.textContent =
        "Your starting point and destination are the same.";
      return;
    }

    if (directionsButton.disabled) {
      routeMessage.textContent = "Navigation is disabled because verified campus walking-path data is unavailable.";
      return;
    }

    routeMessage.textContent =
      "Requesting verified route from the Flask backend...";

    try {
      const result = await fetchJSON(`${API_BASE}/route`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          start_id: Number(startId),
          destination_id: Number(destinationId)
        })
      });

      if (
        !Array.isArray(result.coordinates) ||
        result.coordinates.length < 2
      ) {
        throw new Error(
          result.error ||
          "The backend did not return valid route coordinates."
        );
      }

      const points = result.coordinates.map(point => {
        if (!Array.isArray(point) || point.length < 2) {
          throw new Error("Invalid route coordinate format.");
        }

        const latitude = Number(point[0]);
        const longitude = Number(point[1]);

        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude) ||
          latitude < -90 ||
          latitude > 90 ||
          longitude < -180 ||
          longitude > 180
        ) {
          throw new Error("Invalid route coordinates received.");
        }

        return [latitude, longitude];
      });

      routeLayer.clearLayers();

      const route = L.polyline(points, {
        color: "#267e78",
        weight: 5,
        opacity: 0.9
      }).addTo(routeLayer);
      L.marker(points[0]).bindPopup(`Start: ${escapeHTML(result.start || "Selected start")}`).addTo(routeLayer);
      L.marker(points[points.length - 1]).bindPopup(`Destination: ${escapeHTML(result.destination || "Selected destination")}`).addTo(routeLayer);

      map.fitBounds(route.getBounds(), {
        padding: [35, 35]
      });

      const distance = Number(result.distance_meters);

      const distanceText = Number.isFinite(distance)
        ? ` Approx. ${(distance / 1000).toFixed(2)} km.`
        : "";

      const time = Number(result.estimated_walking_time_minutes);
      const directions = Array.isArray(result.directions) ? result.directions : [];
      routeMessage.textContent =
        `Verified route displayed.${distanceText}${Number.isFinite(time) ? ` Estimated walking time: ${time} min.` : ""} ${directions.join(". ")}`;

      document.getElementById("map-section")
        .scrollIntoView({ behavior: "smooth" });

    } catch (error) {
      routeLayer.clearLayers();

      routeMessage.textContent =
        "Route unavailable: " + error.message;

      console.info("Navigation response:", error.message);
    }
  });

/* Start the application. */
initMap();
loadFacilities();

// Highlight an exact facility search on the map.
searchInput.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;

  event.preventDefault();

  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    updateMap();
    renderFacilities();
    return;
  }

  const place = facilities.find(
    item => item.name.toLowerCase() === query
  );

  renderFacilities();

  if (!place) {
    routeMessage.textContent =
      "No exact facility name found. Please check your spelling.";
    return;
  }

  if (!hasCoordinates(place)) {
    routeMessage.textContent =
      `${place.name}: verified coordinates are not available.`;
    return;
  }

  map.setView([
    Number(place.latitude),
    Number(place.longitude)
  ], 19);

  markerLayer.eachLayer(marker => {
    if (
      marker.getLatLng().lat === Number(place.latitude) &&
      marker.getLatLng().lng === Number(place.longitude)
    ) {
      marker.openPopup();
    }
  });

  document.getElementById("map-section").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  routeMessage.textContent =
    `${place.name} highlighted on the map.`;
});
