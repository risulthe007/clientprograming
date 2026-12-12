(() => {
  const API = 'https://vectorsigma.org/briefer/api/v1/promo?customer=3';
  const promo = document.getElementById('promo');
  if (!promo) return;

  async function init() {
    try {
      const extra = window.location.search.replace('?', '&');
      const res = await fetch(API + extra);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      render(data);
    } catch (error) {
      promo.hidden = true;
    }
  }

  function render(data) {
    const key = 'promo-seen-' + data.id;
    let seen = false;
    try {
      seen = localStorage.getItem(key) === 'true';
    } catch (e) {}

    promo.replaceChildren();
    promo.dataset.id = data.id;

    if (data.title) {
      const heading = document.createElement('h2');
      heading.textContent = data.title;
      promo.append(heading);
    }

    const text = document.createElement('p');
    text.textContent = data.text;
    promo.append(text);

    const code = document.createElement('p');
    code.textContent = 'Code: ' + data.code;

    if (seen) {
      promo.dataset.revealed = 'true';
      promo.append(code);
    } else {
      delete promo.dataset.revealed;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Show the code';
      button.addEventListener('click', () => {
        try {
          localStorage.setItem(key, 'true');
        } catch (e) {}
        promo.dataset.revealed = 'true';
        button.remove();
        promo.append(code);
      });
      promo.append(button);
    }

    promo.hidden = false;
  }

  init();
})();