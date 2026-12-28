/**
 * Small progressive enhancements. The page works without this file:
 * the menu stays visible and the form uses browser validation.
 * 1. Mobile menu toggle  2. Footer year  3. Accessible form validation
 */
(() => {
  'use strict';

  // 1. Mobile menu -----------------------------------------------------------
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('nav-menu');

  if (toggle && menu) {
    toggle.hidden = false;

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close after choosing a link, or with Escape.
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // 2. Footer year -----------------------------------------------------------
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // 3. Form validation ---------------------------------------------------------
  const form = document.querySelector('.form');
  if (!form) return;

  const status = form.querySelector('.form__status');
  const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));

  const check = (field) => {
    const error = document.getElementById(`${field.id}-error`);
    const valid = field.checkValidity() && field.value.trim() !== '';
    field.setAttribute('aria-invalid', String(!valid));
    if (error) error.hidden = valid;
    return valid;
  };

  // Errors are shown on submit and cleared while typing. Validating on blur
  // would move the layout under the pointer and swallow the submit click.
  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    });
  });

  form.addEventListener('submit', (event) => {
    const invalid = fields.filter((field) => !check(field));

    if (invalid.length > 0) {
      event.preventDefault();
      status.textContent = `Please fix ${invalid.length} field${invalid.length > 1 ? 's' : ''}.`;
      invalid[0].focus();
      return;
    }

    // Placeholder until the form is connected to a handler (see README).
    if (form.getAttribute('action') === '#') {
      event.preventDefault();
      status.textContent = 'Thanks! This demo form is not connected yet.';
      form.reset();
      fields.forEach((field) => field.removeAttribute('aria-invalid'));
    }
  });
})();
