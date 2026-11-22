function setupLineup() {
  const filters = document.querySelector('.filters');
  const search = document.querySelector('#artist-search');
  const statusBox = document.querySelector('#lineup-status');
  if (!filters || !search || !statusBox) return;

  const filterButtons = filters.querySelectorAll('[data-filter]');
  const rows = document.querySelectorAll('.days tbody tr');
  const days = document.querySelectorAll('.days section');
  let stage = 'all';

  function update() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;

    for (const row of rows) {
      const artist = row.cells[1].textContent.toLowerCase();
      const match =
        (stage === 'all' || row.dataset.stage === stage) &&
        artist.includes(query);
      row.hidden = !match;
      if (match) shown++;
    }

    for (const day of days) {
      day.hidden = day.querySelector('tbody tr:not([hidden])') === null;
    }

    statusBox.textContent =
      shown === 0
        ? 'No artists match. Try another stage or a different search.'
        : `Showing ${shown} of ${rows.length} artists.`;
  }

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;

    stage = button.dataset.filter;
    for (const other of filterButtons) {
      other.setAttribute('aria-pressed', String(other === button));
    }
    update();
  });

  search.addEventListener('input', update);

  update();
}


function setupQuestionForm() {
  const form = document.querySelector('#question-form');
  const statusBox = document.querySelector('#form-status');
  if (!form || !statusBox) return;

  const DRAFT_KEY = 'pohjanpiha-question-draft';
  const fields = form.querySelectorAll('input, textarea');

  form.noValidate = true;

  function showError(field, message) {
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.setAttribute('aria-invalid', 'true');
  }

  function clearError(field) {
    document.querySelector(`#${field.id}-error`).textContent = '';
    field.removeAttribute('aria-invalid');
  }

  function messageFor(field) {
    const value = field.value.trim();

    if (field.id === 'name' && value === '') {
      return 'Please enter your name.';
    }

    if (field.id === 'email') {
      if (value === '') return 'Please enter your email address.';
      if (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Please enter a valid email, like name@example.com.';
      }
    }

    if (field.id === 'question') {
      if (value === '') return 'Please write your question.';
      if (value.length < field.minLength) {
        return `Please write at least ${field.minLength} characters.`;
      }
    }

    return '';
  }

  function saveDraft() {
    const data = Object.fromEntries(new FormData(form));
    const empty = Object.values(data).every((value) => value === '');
    try {
      if (empty) {
        localStorage.removeItem(DRAFT_KEY);
      } else {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      }
    } catch {}
  }

  function loadDraft() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
      if (!saved) return;
      for (const field of fields) {
        if (typeof saved[field.name] === 'string') {
          field.value = saved[field.name];
        }
      }
    } catch {}
  }

  function removeDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    statusBox.textContent = '';

    let firstInvalid = null;
    for (const field of fields) {
      const message = messageFor(field);
      if (message === '') {
        clearError(field);
      } else {
        showError(field, message);
        firstInvalid ??= field;
      }
    }

    if (firstInvalid) {
      statusBox.textContent = 'Please fix the errors above.';
      firstInvalid.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    statusBox.textContent = `Thank you, ${data.name.trim()}! Your question is ready.`;
    form.reset();
    removeDraft();
  });

  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field.getAttribute('aria-invalid') === 'true' && messageFor(field) === '') {
      clearError(field);
    }
    saveDraft();
  });

  loadDraft();
}


setupLineup();
setupQuestionForm();