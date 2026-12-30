/*
  JNNCE Campus Navigator - Frontend

  Demo records are deliberately marked unverified.
  Expected Flask endpoints:
    GET /api/facilities
    GET /api/route/<start>/<destination>
*/

const API_BASE = "http://127.0.0.1:5000/api";

const icons = {
  Academic: "▤",
  Administration: "▣",
  Washrooms: "♧",
  Food: "☕",
  Hostels: "⌂",
  Sports: "⚽",
  Transport: "⌖",
  "Health & Safety": "＋",
  Other: "✧"
};

let facilities = [];
let activeCategory = "All";
let map, markerLayer, routeLayer, labelLayer;

const listEl = document.getElementById("facility-list");
const searchInput = document.getElementById("search-input");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty-state");
const startSelect = document.getElementById("start-select");
const destinationSelect = document.getElementById("destination-select");
const routeMessage = document.getElementById("route-message");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

const demoFacilities = [
  {
    id: "main-gate",
    name: "Main Gate",
    category: "Transport",
    building: "JNNCE Main Entrance",
    description: "Main entry point to the JNNCE campus.",
    access: "To be verified",
    verified: false,
    latitude: 13.965687,
    longitude: 75.579971
  },
  
  
  {
    id: "admin-office",
    name: "Administrative Office",
    category: "Administration",
    building: "Administrative Block",
    description: "Administrative services and official enquiries.",
    access: "To be verified",
    verified: false,
    latitude: 13.966884,
    longitude: 75.579787
  },
  {
    id: "library",
    name: "Library",
    category: "Academic",
    building: "B02 - Library",
    description: "Library and reading facilities for students.",
    access: "To be verified",
    verified: false,
    latitude: 13.965893,
    longitude: 75.578127
  },
  
  
  {
    id: "canteen",
    name: "Canteen",
    category: "Food",
    building: "JNNCE Canteen",
    description: "Food and refreshments for the campus community.",
    access: "To be verified",
    verified: false,
    latitude: 13.964593,
    longitude: 75.578993
  },
  
  
{
  id: "sports-ground",
  name: "Sports Ground",
  category: "Sports",
  building: "Campus area to be verified",
  description: "Outdoor sports and recreation area.",
  access: "To be verified",
  verified: false,
  latitude: 13.967679,
  longitude: 75.578916
},
{
  id: "parking",
  name: "Parking Area",
  category: "Transport",
  building: "Parking zone to be verified",
  description: "Campus parking area.",
  access: "To be verified",
  verified: false,
  latitude: 13.964856,
  longitude: 75.579756
},
  
 
  {
    id: "ai-ml",
    name: "AI/ML",
    category: "Academic",
    building: "B02",
    description: "Artificial Intelligence and Machine Learning department.",
    access: "To be verified",
    verified: false,
    latitude: 13.965804,
    longitude: 75.577944
  },
  {
    id: "civil",
    name: "Civil Department",
    category: "Academic",
    building: "B03",
    description: "Civil Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.966408,
    longitude: 75.579294
  },
  {
    id: "mech",
    name: "Mech",
    category: "Academic",
    building: "B03",
    description: "Mechanical Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.965974,
    longitude: 75.579350
  },
  {
    id: "girls-waiting-room",
    name: "Girl's Waiting Room",
    category: "Other",
    building: "B01",
    description: "Girls' waiting room.",
    access: "To be verified",
    verified: false,
    latitude: 13.965948,
    longitude: 75.579538
  },
  {
    id: "ete",
    name: "ETE",
    category: "Academic",
    building: "B01",
    description: "Electronics and Telecommunication Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.966342,
    longitude: 75.579549
  },
  {
    id: "is-lab4",
    name: "IS Lab4",
    category: "Academic",
    building: "B01",
    description: "Information Science laboratory 4.",
    access: "To be verified",
    verified: false,
    latitude: 13.966638,
    longitude: 75.579631
  },
  {
    id: "principal-chamber",
    name: "Principal Chamber",
    category: "Administration",
    building: "B01",
    description: "Principal's chamber.",
    access: "To be verified",
    verified: false,
    latitude: 13.966585,
    longitude: 75.579544
  },
  {
    id: "ece",
    name: "ECE",
    category: "Academic",
    building: "B01",
    description: "Electronics and Communication Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.966151,
    longitude: 75.579552
  },
  {
    id: "eee",
    name: "EEE",
    category: "Academic",
    building: "B05",
    description: "Electrical and Electronics Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.965673,
    longitude: 75.578850
  },
  {
    id: "society",
    name: "Society",
    category: "Other",
    building: "B07",
    description: "Campus society facility.",
    access: "To be verified",
    verified: false,
    latitude: 13.964369,
    longitude: 75.579080
  },
  {
    id: "canara-bank",
    name: "Canara Bank",
    category: "Administration",
    building: "B08",
    description: "Canara Bank campus facility.",
    access: "To be verified",
    verified: false,
    latitude: 13.964494,
    longitude: 75.579397
  },
  {
    id: "data-science",
    name: "Data Science",
    category: "Academic",
    building: "B06",
    description: "Data Science department.",
    access: "To be verified",
    verified: false,
    latitude: 13.965651,
    longitude: 75.579344
  },
  {
    id: "is-lab3",
    name: "IS Lab3",
    category: "Academic",
    building: "B01",
    description: "Information Science laboratory 3.",
    access: "To be verified",
    verified: false,
    latitude: 13.966154,
    longitude: 75.579462
  },
  {
    id: "is-lab2",
    name: "IS Lab2",
    category: "Academic",
    building: "B01",
    description: "Information Science laboratory 2.",
    access: "To be verified",
    verified: false,
    latitude: 13.966408,
    longitude: 75.579480
  },
  {
    id: "is-lab1",
    name: "IS Lab1",
    category: "Academic",
    building: "B01",
    description: "Information Science laboratory 1.",
    access: "To be verified",
    verified: false,
    latitude: 13.966538,
    longitude: 75.579509
  },
  {
    id: "is-lab5",
    name: "IS Lab5",
    category: "Academic",
    building: "B01",
    description: "Information Science laboratory 5.",
    access: "To be verified",
    verified: false,
    latitude: 13.966710,
    longitude: 75.579606
  },
  {
    id: "ise",
    name: "ISE Department",
    category: "Academic",
    building: "B01",
    description: "Information Science and Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.966269,
    longitude: 75.579439
  },
  {
    id: "step-block",
    name: "Step Block",
    category: "Other",
    building: "B09",
    description: "Step Block.",
    access: "To be verified",
    verified: false,
    latitude: 13.964757,
    longitude: 75.579493
  },
  {
    id: "cse",
    name: "CSE Department",
    category: "Academic",
    building: "B04",
    description: "Computer Science and Engineering department.",
    access: "To be verified",
    verified: false,
    latitude: 13.964830,
    longitude: 75.578959
  },
  {
    id: "idea-lab",
    name: "IDEA Lab",
    category: "Academic",
    building: "B10",
    description: "IDEA Lab facility.",
    access: "To be verified",
    verified: false,
    latitude: 13.965089,
    longitude: 75.579053
  },
  {
    id: "sharavathi-hostel",
    name: "Sharavathi Boys Hostel",
    category: "Hostels",
    building: "B11",
    description: "Sharavathi Boys Hostel.",
    access: "To be verified",
    verified: false,
    latitude: 13.964648,
    longitude: 75.578658
  },
  {
    id: "krishna-hostel",
    name: "Krishna Boys Hostel",
    category: "Hostels",
    building: "B12",
    description: "Krishna Boys Hostel.",
    access: "To be verified",
    verified: false,
    latitude: 13.964347,
    longitude: 75.577990
  },
  {
    id: "bus-shed",
    name: "Bus Shed",
    category: "Transport",
    building: "Separate campus facility",
    description: "Campus bus shed.",
    access: "To be verified",
    verified: false,
    latitude: 13.965491,
    longitude: 75.578526
  }
];

function initMap() {
  map = L.map("map", {
    scrollWheelZoom: false
  }).setView([13.9655, 75.5785], 16);

 L.tileLayer("https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png?key=cb1_5xkd_2_49c785aff81bd1ef04e5031b",  {
  subdomains: "abcd",
  maxZoom: 18,
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
}).addTo(map);
labelLayer = L.layerGroup().addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

function hasCoordinates(place) {
  return Number.isFinite(Number(place.latitude)) &&
    Number.isFinite(Number(place.longitude)) &&
    place.latitude !== null &&
    place.longitude !== null &&
    place.latitude !== "" &&
    place.longitude !== "";
}

function updateMap(places = facilities, fitAll = true) {
  markerLayer.clearLayers();

  const located = places.filter(hasCoordinates);

  located.forEach(place => {
    const marker = L.marker([
      Number(place.latitude),
      Number(place.longitude)
    ]).addTo(markerLayer);

    marker.bindPopup(
      `<strong>${escapeHTML(place.name)}</strong><br>` +
      
      `${escapeHTML(place.building || "")}` +
      `${place.building && place.floor ? " · " : ""}` +
      `${escapeHTML(place.floor || "")}`
    );
  });

  if (located.length && fitAll) {
    const bounds = L.latLngBounds(
      located.map(p => [
        Number(p.latitude),
        Number(p.longitude)
      ])
    );

    map.fitBounds(bounds, {
      padding: [35, 35],
      maxZoom: 17
    });
  }
}
function renderFacilityLabels() {
  labelLayer.clearLayers();

  facilities.forEach(place => {
    if (!place.latitude || !place.longitude) return;

    const label = L.marker(
      [Number(place.latitude), Number(place.longitude)],
      {
        icon: L.divIcon({
          className: "campus-label",
          html: escapeHTML(place.name),
          iconSize: [140, 24],
          iconAnchor: [70, 12]
        })
      }
    ).addTo(labelLayer);

    label.bindPopup(
      `<strong>${escapeHTML(place.name)}</strong><br>` +
      `${escapeHTML(place.building || "")}` +
      `${place.building && place.floor ? " · " : ""}` +
      `${escapeHTML(place.floor || "")}`
    );
  });
}
    
  
  


function renderFacilities() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = facilities.filter(place => {
    const matchesCategory =
      activeCategory === "All" ||
      place.category === activeCategory;

    const searchable =
      `${place.name} ${place.category} ${place.building || ""} ${place.floor || ""} ${place.description || ""}`.toLowerCase();

    return matchesCategory && searchable.includes(query);
  });

  countEl.textContent =
    `${filtered.length} ${filtered.length === 1 ? "place" : "places"} found`;

  listEl.innerHTML = filtered.map(place => `
    <article class="facility-card">
      <div class="facility-icon">
        ${icons[place.category] || "⌖"}
      </div>

      <div class="facility-info">
        <h3>${escapeHTML(place.name)}</h3>

        <p>
          ${escapeHTML(place.description || "Facility information will be updated after verification.")}
        </p>

        <div class="facility-meta">
          <span class="tag">${escapeHTML(place.category)}</span>
        </div>

        <div class="facility-actions">
          <button data-action="show" data-id="${escapeHTML(place.id)}">
            View on map ↗
          </button>

          <button data-action="destination" data-id="${escapeHTML(place.id)}">
            Set destination →
          </button>
        </div>
      </div>
    </article>
  `).join("");

  emptyEl.classList.toggle("hidden", filtered.length !== 0);
}


function populateSelects() {
  const options = facilities.map(p =>
    `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`
  ).join("");

  startSelect.innerHTML =
    `<option value="">Select starting point</option>${options}`;

  destinationSelect.innerHTML =
    `<option value="">Select destination</option>${options}`;
}

async function loadFacilities() {
  try {
    const response = await fetch(`${API_BASE}/facilities`);

    if (!response.ok) {
      throw new Error("API not ready");
    }

    const data = await response.json();

    facilities = Array.isArray(data)
      ? data
      : (data.facilities || []);

    if (!facilities.length) {
      throw new Error("No facility records returned");
    }

    countEl.textContent = `${facilities.length} places available`;

  } catch (error) {
    facilities = demoFacilities;

    console.info(
      "Using clearly labelled demo facility records. Backend can be connected later."
    );
  }

  renderFacilities();
  populateSelects();
  renderFacilityLabels();
  updateMap([], false);
}

document.getElementById("category-list").addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");

  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderFacilities();
});




searchInput.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;

  event.preventDefault();

  renderFacilities();

  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    updateMap();
    return;
  }

  const place = facilities.find(
    p => p.name.toLowerCase() === query
  );

  if (!place) {
    routeMessage.textContent =
      "No exact facility name found. Please check your spelling.";
    return;
  }

  if (!hasCoordinates(place)) {
    routeMessage.textContent =
      `${place.name}: coordinates are not available.`;
    return;
  }

  document.getElementById("map-section").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  setTimeout(() => {
    map.invalidateSize(true);

    // Display only the searched location
    updateMap([place], false);

    map.setView(
      [
        Number(place.latitude),
        Number(place.longitude)
      ],
      19,
      { animate: true }
    );

    markerLayer.eachLayer(marker => {
      marker.openPopup();
    });

  }, 500);

  routeMessage.textContent =
    `${place.name} highlighted on the map.`;
});



listEl.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const place = facilities.find(
    p => String(p.id) === button.dataset.id
  );

  if (!place) return;

  if (button.dataset.action === "destination") {
    destinationSelect.value = place.id;

    routeMessage.textContent =
      `${place.name} selected as your destination.`;

    document.getElementById("map-section").scrollIntoView({
      behavior: "smooth"
    });

  } else if (button.dataset.action === "show") {

    if (hasCoordinates(place)) {
      updateMap([place], false);

      map.setView([
        Number(place.latitude),
        Number(place.longitude)
      ], 19, { animate: true });

      markerLayer.eachLayer(marker => {
        marker.openPopup();
      });

      document.getElementById("map-section").scrollIntoView({
        behavior: "smooth"
      });

    } else {
      routeMessage.textContent =
        `${place.name}: coordinates have not been verified and added yet.`;

      document.querySelector(".quick-card").scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }
});

document.getElementById("clear-search").addEventListener("click", () => {
  searchInput.value = "";
  activeCategory = "All";

  document.querySelectorAll(".category").forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.category === "All"
    );
  });

  renderFacilities();
  updateMap();
});



document.getElementById("directions-button").addEventListener("click", async () => {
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

  const startPlace = facilities.find(
    place => String(place.id) === startId
  );

  const destinationPlace = facilities.find(
    place => String(place.id) === destinationId
  );

  if (!startPlace || !destinationPlace) {
    routeMessage.textContent =
      "Selected locations could not be found.";
    return;
  }

  routeMessage.textContent = "Finding walking route...";

  try {
    const response = await fetch(
      `${API_BASE}/route/${encodeURIComponent(
        startPlace.name.replaceAll(" ", "-")
      )}/${encodeURIComponent(
        destinationPlace.name.replaceAll(" ", "-")
      )}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not find a walking route.");
    }

    if (!data.route_coordinates || data.route_coordinates.length < 2) {
      throw new Error("The routing service returned an invalid route.");
    }

    // Remove the previous route.
    routeLayer.clearLayers();
    // Mark the starting point.
const startMarker = L.marker([
  Number(startPlace.latitude),
  Number(startPlace.longitude)
]).addTo(routeLayer);

startMarker.bindTooltip("START: " + startPlace.name, {
  permanent: true,
  direction: "top",
  className: "start-label"
});

// Mark the destination.
const destinationMarker = L.marker([
  Number(destinationPlace.latitude),
  Number(destinationPlace.longitude)
]).addTo(routeLayer);

destinationMarker.bindTooltip(
  "DESTINATION: " + destinationPlace.name,
  {
    permanent: true,
    direction: "top",
    className: "destination-label"
  }
);

    // Draw the actual OpenStreetMap route.
    const route = L.polyline(
      data.route_coordinates,
      {
        color: "#267e78",
        weight: 6,
        opacity: 0.95
      }
    ).addTo(routeLayer);

    // Fit the map to the route.
    map.fitBounds(route.getBounds(), {
      padding: [50, 50]
    });

    routeMessage.textContent =
      `Walking route: ${data.start} to ${data.destination}. ` +
      `Distance: Placeholder. Walking time: Placeholder.`;

    document.getElementById("map-section").scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {
    console.error("Walking route error:", error);

    routeMessage.textContent =
      error.message || "Unable to load the walking route.";
  }
});

initMap();
loadFacilities();