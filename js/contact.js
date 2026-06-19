/* RideNow — Contact form validation */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', handleContactSubmit);
});

function validateContactForm() {
  let valid = true;
  const fields = [
    { id: 'contactName', message: 'Please enter your name', minLength: 2 },
    { id: 'contactEmail', message: 'Please enter a valid email', type: 'email' },
    { id: 'contactSubject', message: 'Please enter a subject', minLength: 3 },
    { id: 'contactMessage', message: 'Please enter your message', minLength: 10 }
  ];

  fields.forEach(({ id, message, minLength, type }) => {
    const field = document.getElementById(id);
    const errorEl = document.getElementById(id + 'Error');
    let fieldValid = true;

    if (!field.value.trim()) {
      fieldValid = false;
    } else if (minLength && field.value.trim().length < minLength) {
      fieldValid = false;
    } else if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      fieldValid = false;
    }

    if (!fieldValid) {
      field.classList.add('error');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
      }
      valid = false;
    } else {
      field.classList.remove('error');
      if (errorEl) errorEl.classList.remove('show');
    }
  });

  return valid;
}

async function handleContactSubmit(e) {
  e.preventDefault();

  if (!validateContactForm()) return;

  RideNow.showSpinner(true);
  await new Promise(resolve => setTimeout(resolve, 1200));
  RideNow.showSpinner(false);

  const formData = {
    name: document.getElementById('contactName').value,
    email: document.getElementById('contactEmail').value,
    subject: document.getElementById('contactSubject').value,
    message: document.getElementById('contactMessage').value,
    sentAt: new Date().toISOString()
  };

  const messages = JSON.parse(localStorage.getItem('ridenow_messages') || '[]');
  messages.push(formData);
  localStorage.setItem('ridenow_messages', JSON.stringify(messages));

  Swal.fire({
    icon: 'success',
    title: 'Message Sent!',
    text: 'Thank you for contacting RideNow. We will get back to you soon.',
    confirmButtonColor: '#2563eb'
  });

  e.target.reset();
}
