/* RideNow — Cars page filters & rendering */

document.addEventListener('DOMContentLoaded', () => {
  renderCars(RideNow.cars);
  initFilters();
});

function renderCars(cars) {
  const grid = document.getElementById('carsGrid');
  if (!grid) return;

  if (cars.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <i class="fas fa-car"></i>
        <h3>No cars found</h3>
        <p>Try adjusting your filters</p>
      </div>`;
    return;
  }

  grid.innerHTML = cars.map(car => {
    const typeName = RideNow.carTypes[car.type]?.name || car.type;
    return `
      <div class="card" data-type="${car.type}" data-price="${car.pricePerKm}">
        <div class="card-image">
          <img src="${car.image}" alt="${car.name}" loading="lazy">
          <span class="card-badge">${typeName}</span>
        </div>
        <div class="card-body">
          <h3>${car.name}</h3>
          <div class="card-meta">
            <span><i class="fas fa-users"></i> ${car.seats} Seats</span>
            <span><i class="fas fa-gas-pump"></i> ${car.fuel}</span>
            <span><i class="fas fa-tag"></i> ${typeName}</span>
          </div>
          <div class="card-price">${RideNow.formatCurrency(car.pricePerKm)} <small>/ KM</small></div>
          <a href="index.html#booking" class="btn btn-primary btn-block">
            <i class="fas fa-calendar-check"></i> Book Now
          </a>
        </div>
      </div>`;
  }).join('');
}

function initFilters() {
  const typeFilter = document.getElementById('typeFilter');
  const priceRange = document.getElementById('priceRange');
  const minPriceLabel = document.getElementById('minPrice');
  const maxPriceLabel = document.getElementById('maxPrice');
  const resetBtn = document.getElementById('resetFilters');

  function applyFilters() {
    const type = typeFilter?.value || 'all';
    const maxPrice = parseFloat(priceRange?.value || 5);

    if (minPriceLabel) minPriceLabel.textContent = '$1.00';
    if (maxPriceLabel) maxPriceLabel.textContent = RideNow.formatCurrency(maxPrice);

    const filtered = RideNow.cars.filter(car => {
      const typeMatch = type === 'all' || car.type === type;
      const priceMatch = car.pricePerKm <= maxPrice;
      return typeMatch && priceMatch;
    });

    renderCars(filtered);
  }

  typeFilter?.addEventListener('change', applyFilters);
  priceRange?.addEventListener('input', applyFilters);
  resetBtn?.addEventListener('click', () => {
    if (typeFilter) typeFilter.value = 'all';
    if (priceRange) priceRange.value = 5;
    applyFilters();
  });

  applyFilters();
}
