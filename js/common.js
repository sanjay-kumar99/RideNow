/* RideNow — Shared utilities */

const RideNow = {
  carTypes: {
    suv: { name: 'SUV', pricePerKm: 2.5 },
    sedan: { name: 'Sedan', pricePerKm: 1.8 },
    luxury: { name: 'Luxury', pricePerKm: 4.0 },
    hatchback: { name: 'Hatchback', pricePerKm: 1.5 }
  },

  cars: [
    {
      id: 1,
      name: 'Toyota Fortuner',
      type: 'suv',
      pricePerKm: 2.5,
      seats: 7,
      fuel: 'Diesel',
      image: 'images/fortuner.jpg'
    },
    {
      id: 2,
      name: 'Honda CR-V',
      type: 'suv',
      pricePerKm: 2.5,
      seats: 5,
      fuel: 'Petrol',
      image: 'images/honda.jpg'
    },
    {
      id: 3,
      name: 'Honda City',
      type: 'sedan',
      pricePerKm: 1.8,
      seats: 5,
      fuel: 'Petrol',
      image: 'images/hondacity.jpg'
    },
    {
      id: 4,
      name: 'Hyundai Verna',
      type: 'sedan',
      pricePerKm: 1.8,
      seats: 5,
      fuel: 'Petrol',
      image: 'images/verna.jpg'
    },
    {
      id: 5,
      name: 'Mercedes-Benz S-Class',
      type: 'luxury',
      pricePerKm: 4.0,
      seats: 4,
      fuel: 'Petrol',
      image: 'images/mercedes.jpg'
    },
    {
      id: 6,
      name: 'BMW 7 Series',
      type: 'luxury',
      pricePerKm: 4.0,
      seats: 4,
      fuel: 'Petrol',
      image: 'images/bmw.jpg'
    },
    {
      id: 7,
      name: 'Maruti Swift',
      type: 'hatchback',
      pricePerKm: 1.5,
      seats: 5,
      fuel: 'Petrol',
      image: 'images/swift.jpg'
    },
    {
      id: 8,
      name: 'Hyundai i20',
      type: 'hatchback',
      pricePerKm: 1.5,
      seats: 5,
      fuel: 'Petrol',
      image: 'images/i20.jpg'
    }
  ],

  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  toRad(deg) {
    return (deg * Math.PI) / 180;
  },

  formatCurrency(amount) {
    return '$' + amount.toFixed(2);
  },

  showSpinner(show) {
    const overlay = document.getElementById('spinnerOverlay');
    if (overlay) overlay.classList.toggle('show', show);
  },

  saveBooking(booking) {
    const bookings = JSON.parse(localStorage.getItem('ridenow_bookings') || '[]');
    booking.id = Date.now();
    booking.createdAt = new Date().toISOString();
    bookings.push(booking);
    localStorage.setItem('ridenow_bookings', JSON.stringify(bookings));
    return booking;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTheme();
  setActiveNavLink();
});

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

function initTheme() {
  const toggle = document.querySelector('.theme-toggle');
  const saved = localStorage.getItem('ridenow_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);

  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('ridenow_theme', next);
      updateThemeIcon(next);
    });
  }
}

function updateThemeIcon(theme) {
  const toggle = document.querySelector('.theme-toggle');
  if (!toggle) return;
  const icon = toggle.querySelector('i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}

function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}
