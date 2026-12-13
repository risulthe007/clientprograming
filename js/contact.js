(() => {
  const form = document.getElementById('question-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const KEY = 'pohjanpiha-question-draft';

  const fields = [
    {
      input: document.getElementById('name'),
      error: document.getElementById('name-error'),
      check: (v) => (v.trim() ? '' : 'Please write your name.'),
    },
    {
      input: document.getElementById('email'),
      error: document.getElementById('email-error'),
      check: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
          ? ''
          : 'Please write an email like name@example.com.',
    },
    {
      input: document.getElementById('question'),
      error: document.getElementById('question-error'),
      check: (v) =>
        v.trim().length >= 10 ? '' : 'Please write at least 10 characters.',
    },
  ];

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const f of fields) {
      if (saved[f.input.id]) f.input.value = saved[f.input.id];
    }
  } catch (e) {}

  function saveDraft() {
    const draft = {};
    for (const f of fields) draft[f.input.id] = f.input.value;
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
    } catch (e) {}
  }

  form.addEventListener('input', saveDraft);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    let firstBad = null;

    for (const f of fields) {
      const message = f.check(f.input.value);
      f.error.textContent = message;
      if (message) {
        f.input.setAttribute('aria-invalid', 'true');
        if (!firstBad) firstBad = f.input;
      } else {
        f.input.removeAttribute('aria-invalid');
      }
    }

    if (firstBad) {
      firstBad.focus();
      return;
    }

    saveDraft();
    status.textContent =
      'Your question is ready. The form is not connected to our email yet, so it has not been sent.';
  });
})();