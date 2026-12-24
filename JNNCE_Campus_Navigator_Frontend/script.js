/*
  JNNCE Campus Navigator - Frontend
  Demo records are deliberately marked unverified and contain no invented coordinates.
  Expected Flask endpoints (adjust these paths to match your team's backend):
    GET  /api/facilities
    POST /api/route  { "start_id": "...", "destination_id": "..." }
*/
const API_BASE = "http://127.0.0.1:5000/api";

const demoFacilities = [
  {id:"main-gate",name:"Main Gate",category:"Transport",building:"Campus entrance",description:"Main entry point to the JNNCE campus.",access:"To be verified",verified:false},
  {id:"reception",name:"Reception / Help Desk",category:"Administration",building:"Building to be verified",description:"Starting point for general enquiries and visitor assistance.",access:"To be verified",verified:false},
  {id:"admission",name:"Admission Office",category:"Administration",building:"Building and floor to be verified",description:"Admission-related enquiries and assistance.",access:"To be verified",verified:false},
  {id:"admin-office",name:"Administrative Office",category:"Administration",building:"Building to be verified",description:"Administrative services and official enquiries.",access:"To be verified",verified:false},
  {id:"library",name:"Library",category:"Academic",building:"Building to be verified",description:"Library and reading facilities for students.",access:"To be verified",verified:false},
  {id:"academic-block",name:"Academic Blocks",category:"Academic",building:"Campus area to be verified",description:"Department blocks, classrooms and learning spaces.",access:"To be verified",verified:false},
  {id:"computer-lab",name:"Computer Laboratories",category:"Academic",building:"Block and floor to be verified",description:"Computer laboratory facilities.",access:"To be verified",verified:false},
  {id:"canteen",name:"Canteen",category:"Food",building:"Location to be verified",description:"Food and refreshments for the campus community.",access:"To be verified",verified:false},
  {id:"mens-washroom",name:"Men's Washroom",category:"Washrooms",building:"Nearest building to be verified",description:"Men's washroom facility.",access:"To be verified",verified:false},
  {id:"womens-washroom",name:"Women's Washroom",category:"Washrooms",building:"Nearest building to be verified",description:"Women's washroom facility.",access:"To be verified",verified:false},
  {id:"drinking-water",name:"Drinking Water",category:"Washrooms",building:"Nearby landmark to be verified",description:"Drinking-water point.",access:"To be verified",verified:false},
  {id:"hostel",name:"Hostel",category:"Hostels",building:"Hostel area to be verified",description:"Hostel access point. Confirm access restrictions with campus.",access:"To be verified",verified:false},
  {id:"sports-ground",name:"Sports Ground",category:"Sports",building:"Campus area to be verified",description:"Outdoor sports and recreation area.",access:"To be verified",verified:false},
  {id:"parking",name:"Parking Area",category:"Transport",building:"Parking zone to be verified",description:"Campus parking area.",access:"To be verified",verified:false},
  {id:"medical-room",name:"First Aid / Medical Room",category:"Health & Safety",building:"Location to be verified",description:"First-aid or medical assistance point, subject to campus verification.",access:"To be verified",verified:false},
  {id:"auditorium",name:"Auditorium",category:"Other",building:"Building to be verified",description:"Auditorium or event space, if available.",access:"To be verified",verified:false}
];

const icons = {Academic:"▤",Administration:"▣",Washrooms:"♧",Food:"☕",Hostels:"⌂",Sports:"⚽",Transport:"⌖","Health & Safety":"＋",Other:"✧"};
let facilities = [];
let activeCategory = "All";
let map, markerLayer, routeLayer;

const listEl = document.getElementById("facility-list");
const searchInput = document.getElementById("search-input");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty-state");
const startSelect = document.getElementById("start-select");
const destinationSelect = document.getElementById("destination-select");
const routeMessage = document.getElementById("route-message");

function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function initMap() {
  map = L.map("map", {scrollWheelZoom:false}).setView([20, 0], 2);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom:19,
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

function hasCoordinates(place) {
  return Number.isFinite(Number(place.latitude)) && Number.isFinite(Number(place.longitude))
    && place.latitude !== null && place.longitude !== null
    && place.latitude !== "" && place.longitude !== "";
}

function updateMap() {
  markerLayer.clearLayers();
  const located = facilities.filter(hasCoordinates);
  located.forEach(place => {
    const marker = L.marker([Number(place.latitude), Number(place.longitude)]).addTo(markerLayer);
    marker.bindPopup(`<strong>${escapeHTML(place.name)}</strong><br>${escapeHTML(place.category)}<br>${escapeHTML(place.building || "")}`);
  });
  if (located.length) {
    const bounds = L.latLngBounds(located.map(p => [Number(p.latitude), Number(p.longitude)]));
    map.fitBounds(bounds, {padding:[35,35],maxZoom:17});
  }
}

function renderFacilities() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = facilities.filter(place => {
    const matchesCategory = activeCategory === "All" || place.category === activeCategory;
    const searchable = `${place.name} ${place.category} ${place.building || ""} ${place.description || ""}`.toLowerCase();
    return matchesCategory && searchable.includes(query);
  });
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "place" : "places"} found`;
  listEl.innerHTML = filtered.map(place => `
    <article class="facility-card">
      <div class="facility-icon">${icons[place.category] || "⌖"}</div>
      <div class="facility-info">
        <h3>${escapeHTML(place.name)}</h3>
        <p>${escapeHTML(place.description || "Facility information will be updated after verification.")}</p>
        <div class="facility-meta"><span class="tag">${escapeHTML(place.category)}</span><span class="status">${place.verified ? "✓ Verified" : "To be verified"}</span></div>
        <div class="facility-actions"><button data-action="show" data-id="${escapeHTML(place.id)}">View on map ↗</button><button data-action="destination" data-id="${escapeHTML(place.id)}">Set destination →</button></div>
      </div>
    </article>`).join("");
  emptyEl.classList.toggle("hidden", filtered.length !== 0);
}

function populateSelects() {
  const options = facilities.map(p => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`).join("");
  startSelect.innerHTML = `<option value="">Select starting point</option>${options}`;
  destinationSelect.innerHTML = `<option value="">Select destination</option>${options}`;
}

async function loadFacilities() {
  try {
    const response = await fetch(`${API_BASE}/facilities`);
    if (!response.ok) throw new Error("API not ready");
    const data = await response.json();
    facilities = Array.isArray(data) ? data : (data.facilities || []);
    if (!facilities.length) throw new Error("No facility records returned");
    countEl.textContent = `${facilities.length} places available`;
  } catch (error) {
    facilities = demoFacilities;
    console.info("Using clearly labelled demo facility records. Backend can be connected later.");
  }
  renderFacilities();
  populateSelects();
  updateMap();
}

document.getElementById("category-list").addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item === button));
  renderFacilities();
});
searchInput.addEventListener("input", renderFacilities);

listEl.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const place = facilities.find(p => String(p.id) === button.dataset.id);
  if (!place) return;
  if (button.dataset.action === "destination") {
    destinationSelect.value = place.id;
    routeMessage.textContent = `${place.name} selected as your destination.`;
    document.getElementById("map-section").scrollIntoView({behavior:"smooth"});
  } else if (button.dataset.action === "show") {
    if (hasCoordinates(place)) {
      map.setView([Number(place.latitude), Number(place.longitude)], 18);
      markerLayer.eachLayer(marker => {
        if (marker.getLatLng().lat === Number(place.latitude) && marker.getLatLng().lng === Number(place.longitude)) marker.openPopup();
      });
      document.getElementById("map-section").scrollIntoView({behavior:"smooth"});
    } else {
      routeMessage.textContent = `${place.name}: coordinates have not been verified and added yet.`;
      document.querySelector(".quick-card").scrollIntoView({behavior:"smooth",block:"center"});
    }
  }
});

document.getElementById("clear-search").addEventListener("click", () => {
  searchInput.value = "";
  activeCategory = "All";
  document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item.dataset.category === "All"));
  renderFacilities();
});

document.getElementById("directions-button").addEventListener("click", async () => {
  const startId = startSelect.value;
  const destinationId = destinationSelect.value;
  if (!startId || !destinationId) {
    routeMessage.textContent = "Please select both a starting point and a destination.";
    return;
  }
  if (startId === destinationId) {
    routeMessage.textContent = "Your starting point and destination are the same.";
    return;
  }
  routeMessage.textContent = "Requesting route from the Flask backend…";
  try {
    const response = await fetch(`${API_BASE}/route`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({start_id:startId,destination_id:destinationId})
    });
    if (!response.ok) throw new Error("Route API is not available yet.");
    const result = await response.json();
    if (!Array.isArray(result.coordinates) || result.coordinates.length < 2) {
      throw new Error(result.message || "The backend did not return route coordinates.");
    }
    routeLayer.clearLayers();
    const points = result.coordinates.map(point => [Number(point[0]),Number(point[1])]);
    const route = L.polyline(points,{color:"#267e78",weight:5,opacity:.9}).addTo(routeLayer);
    map.fitBounds(route.getBounds(),{padding:[35,35]});
    const distance = result.distance_meters ? ` Approx. ${(result.distance_meters/1000).toFixed(2)} km.` : "";
    routeMessage.textContent = `Route displayed.${distance}`;
    document.getElementById("map-section").scrollIntoView({behavior:"smooth"});
  } catch (error) {
    routeMessage.textContent = "Directions need the Flask route API and surveyed campus paths. " + error.message;
  }
});

initMap();
loadFacilities();
