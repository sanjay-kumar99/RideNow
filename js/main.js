/* RideNow — Home page: Map, fare calculation, booking */

let map, pickupMarker, dropMarker, routeLine;
let pickupCoords = null;
let dropCoords = null;
let activeMode = "pickup";

document.addEventListener("DOMContentLoaded", () => {
  initMap();
  initBookingForm();
  initLocationMode();
  initSearchGeocoding();
  setMinDateTime();
});

function setMinDateTime() {
  const dateTime = document.getElementById("rideDateTime");
  if (!dateTime) return;
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  dateTime.min = now.toISOString().slice(0, 16);
}

function initMap() {
  const mapEl = document.getElementById("map");
  if (!mapEl) return;

  map = L.map("map").setView([28.6139, 77.209], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  map.on("click", (e) => {
    setLocation(activeMode, e.latlng.lat, e.latlng.lng);
  });

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => map.setView([pos.coords.latitude, pos.coords.longitude], 13),
      () => {},
    );
  }
}

function initLocationMode() {
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".mode-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeMode = btn.dataset.mode;
    });
  });
}

function initSearchGeocoding() {
  const pickupSearch = document.getElementById("pickupSearch");
  const dropSearch = document.getElementById("dropSearch");

  if (pickupSearch) {
    pickupSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        geocodeAddress(pickupSearch.value, "pickup");
      }
    });
  }

  if (dropSearch) {
    dropSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        geocodeAddress(dropSearch.value, "drop");
      }
    });
  }
}

async function geocodeAddress(query, mode) {
  if (!query.trim()) return;

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
    );
    const data = await res.json();
    if (data.length > 0) {
      const { lat, lon, display_name } = data[0];
      setLocation(mode, parseFloat(lat), parseFloat(lon), display_name);
      map.setView([lat, lon], 14);
    } else {
      Swal.fire({
        icon: "warning",
        title: "Location not found",
        text: "Try a different search term.",
      });
    }
  } catch {
    Swal.fire({
      icon: "error",
      title: "Search failed",
      text: "Please try again.",
    });
  }
}

function setLocation(mode, lat, lng, address) {
  const iconColor = mode === "pickup" ? "green" : "red";
  const icon = L.divIcon({
    className: "custom-marker",
    html: `<div style="background:${iconColor};width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  if (mode === "pickup") {
    if (pickupMarker) map.removeLayer(pickupMarker);
    pickupCoords = { lat, lng };
    pickupMarker = L.marker([lat, lng], { icon }).addTo(map);
    document.getElementById("pickupLocation").value =
      address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    clearError("pickupLocation");
  } else {
    if (dropMarker) map.removeLayer(dropMarker);
    dropCoords = { lat, lng };
    dropMarker = L.marker([lat, lng], { icon }).addTo(map);
    document.getElementById("dropLocation").value =
      address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    clearError("dropLocation");
  }

  drawRoute();
  calculateFare();
}

function drawRoute() {
  if (routeLine) {
    map.removeLayer(routeLine);
    routeLine = null;
  }

  if (pickupCoords && dropCoords) {
    routeLine = L.polyline(
      [
        [pickupCoords.lat, pickupCoords.lng],
        [dropCoords.lat, dropCoords.lng],
      ],
      { color: "#2563eb", weight: 4, opacity: 0.8, dashArray: "10, 10" },
    ).addTo(map);

    map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });
  }
}

function calculateFare() {
  const carType = document.getElementById("carType")?.value;
  const distanceEl = document.getElementById("fareDistance");
  const carTypeEl = document.getElementById("fareCarType");
  const priceEl = document.getElementById("farePricePerKm");
  const totalEl = document.getElementById("fareTotal");

  if (!carType || !distanceEl) return;

  const typeInfo = RideNow.carTypes[carType];
  let distance = 0;

  if (pickupCoords && dropCoords) {
    distance = RideNow.haversineDistance(
      pickupCoords.lat,
      pickupCoords.lng,
      dropCoords.lat,
      dropCoords.lng,
    );
  }

  const fare = distance * typeInfo.pricePerKm;

  distanceEl.textContent = distance.toFixed(2) + " KM";
  carTypeEl.textContent = typeInfo.name;
  priceEl.textContent = `₹${typeInfo.pricePerKm}/KM`;

  totalEl.textContent = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(fare);
  return {
    distance,
    fare,
    carType: typeInfo.name,
    pricePerKm: typeInfo.pricePerKm,
  };
}

function initBookingForm() {
  const form = document.getElementById("bookingForm");
  const carType = document.getElementById("carType");

  if (carType) {
    carType.addEventListener("change", calculateFare);
  }

  if (form) {
    form.addEventListener("submit", handleBooking);
  }
}

function validateBookingForm() {
  let valid = true;
  const pickup = document.getElementById("pickupLocation");
  const drop = document.getElementById("dropLocation");
  const dateTime = document.getElementById("rideDateTime");
  const carType = document.getElementById("carType");

  if (!pickup.value.trim() || !pickupCoords) {
    showError("pickupLocation", "Please select a pickup location on the map");
    valid = false;
  } else {
    clearError("pickupLocation");
  }

  if (!drop.value.trim() || !dropCoords) {
    showError("dropLocation", "Please select a drop location on the map");
    valid = false;
  } else {
    clearError("dropLocation");
  }

  if (!dateTime.value) {
    showError("rideDateTime", "Please select date and time");
    valid = false;
  } else {
    const selected = new Date(dateTime.value);
    if (selected < new Date()) {
      showError("rideDateTime", "Please select a future date and time");
      valid = false;
    } else {
      clearError("rideDateTime");
    }
  }

  if (!carType.value) {
    showError("carType", "Please select a car type");
    valid = false;
  } else {
    clearError("carType");
  }

  return valid;
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "Error");
  if (field) field.classList.add("error");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("show");
  }
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "Error");
  if (field) field.classList.remove("error");
  if (errorEl) errorEl.classList.remove("show");
}

async function handleBooking(e) {
  e.preventDefault();

  if (!validateBookingForm()) return;

  const fareInfo = calculateFare();

  RideNow.showSpinner(true);

  await new Promise((resolve) => setTimeout(resolve, 1500));

  RideNow.showSpinner(false);

  const booking = RideNow.saveBooking({
    pickup: document.getElementById("pickupLocation").value,
    drop: document.getElementById("dropLocation").value,
    pickupCoords,
    dropCoords,
    dateTime: document.getElementById("rideDateTime").value,
    carType: fareInfo.carType,
    distance: fareInfo.distance,
    pricePerKm: fareInfo.pricePerKm,
    totalFare: fareInfo.fare,
  });

  Swal.fire({
    icon: "success",
    title: "Booking Confirmed!",
    html: `
      <div style="text-align:left;font-size:0.95rem;line-height:1.8;">
        <p><strong>Booking ID:</strong> #${booking.id}</p>
        <p><strong>Pickup:</strong> ${booking.pickup}</p>
        <p><strong>Drop:</strong> ${booking.drop}</p>
        <p><strong>Date & Time:</strong> ${new Date(booking.dateTime).toLocaleString()}</p>
        <p><strong>Car Type:</strong> ${booking.carType}</p>
        <p><strong>Distance:</strong> ${booking.distance.toFixed(2)} KM</p>
       <p><strong>Total Fare:</strong> ${new Intl.NumberFormat("en-IN", {
         style: "currency",
         currency: "INR",
       }).format(booking.totalFare)}</p>
      </div>
    `,
    confirmButtonText: "Great!",
    confirmButtonColor: "#2563eb",
  });
}
