// Lucky Landscaping interactive features for Milestone 6.
document.addEventListener('DOMContentLoaded', () => {
  setupEstimateTool();
  setupProjectFilters();
  setupQuoteForm();
});

function setupEstimateTool() {
  const form = document.querySelector('#estimate-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const servicePrice = Number(document.querySelector('#estimate-service').value);
    const sizeMultiplier = Number(document.querySelector('#estimate-size').value);
    const addOns = [...document.querySelectorAll('input[name="add-on"]:checked')];
    const result = document.querySelector('#estimate-result');

    if (servicePrice === 0) {
      showMessage(result, 'Please choose a service before calculating your estimate.', true);
      return;
    }

    const addOnTotal = addOns.reduce((total, addOn) => total + Number(addOn.value), 0);
    const estimate = Math.round((servicePrice * sizeMultiplier) + addOnTotal);
    const serviceType = document.querySelector('#estimate-service').selectedOptions[0].textContent;
    const pricingPeriod = serviceType === 'Lawn maintenance' ? 'per visit (weekly or biweekly scheduling)' : serviceType === 'Seasonal cleanup' ? 'per cleanup visit' : 'for a one-time project';
    showMessage(result, `Your rough estimate starts around $${estimate.toLocaleString()} ${pricingPeriod}, including selected add-ons. This is not a final quote.`, false);
  });
}

function setupProjectFilters() {
  const buttons = document.querySelectorAll('.filter-button');
  const projects = document.querySelectorAll('.project');
  const message = document.querySelector('#project-count');
  if (!buttons.length || !projects.length || !message) return;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let visibleProjects = 0;

      buttons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      projects.forEach((project) => {
        const matches = filter === 'all' || project.dataset.category === filter;
        project.hidden = !matches;
        if (matches) visibleProjects += 1;
      });

      const label = filter === 'all' ? 'all' : filter.replace('-', ' ');
      message.textContent = `Showing ${visibleProjects} ${label} project${visibleProjects === 1 ? '' : 's'}.`;
    });
  });
}

function setupQuoteForm() {
  const form = document.querySelector('#quote-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const name = document.querySelector('#name');
    const email = document.querySelector('#email');
    const phone = document.querySelector('#phone');
    const service = document.querySelector('#service');
    const details = document.querySelector('#details');
    const message = document.querySelector('#form-message');
    let isValid = true;

    if (name.value.trim().length < 2) { setFieldError(name, 'Please enter your name.'); isValid = false; }
    if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) { setFieldError(email, 'Please enter a valid email address.'); isValid = false; }
    if (phone.value.replace(/\D/g, '').length < 10) { setFieldError(phone, 'Please enter a 10-digit phone number.'); isValid = false; }
    if (!service.value) { setFieldError(service, 'Please choose a service.'); isValid = false; }
    if (details.value.trim().length < 10) { setFieldError(details, 'Please add at least a few details about your project.'); isValid = false; }

    if (!isValid) {
      showMessage(message, 'Please fix the fields marked above before sending your request.', true);
      return;
    }

    const request = { name: name.value.trim(), service: service.value, submitted: new Date().toLocaleDateString() };
    const savedRequests = JSON.parse(localStorage.getItem('luckyLandscapingRequests') || '[]');
    savedRequests.push(request);
    localStorage.setItem('luckyLandscapingRequests', JSON.stringify(savedRequests));
    showMessage(message, `Thanks, ${request.name}! Your ${request.service.toLowerCase()} request was saved in this browser. Lucky Landscaping will be in touch soon.`, false);
    form.reset();
  });
}

function setFieldError(field, text) {
  field.classList.add('input-error');
  const error = document.querySelector(`#${field.id}-error`);
  if (error) error.textContent = text;
}

function clearErrors() {
  document.querySelectorAll('.input-error').forEach((field) => field.classList.remove('input-error'));
  document.querySelectorAll('.field-error').forEach((error) => error.textContent = '');
}

function showMessage(element, text, isError) {
  element.textContent = text;
  element.classList.add('show');
  element.classList.toggle('notice-error', isError);
}
