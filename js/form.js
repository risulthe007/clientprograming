(() => {
  const API = 'https://vectorsigma.org/briefer/api/v1';
  const CUSTOMER = 7;
  const PAGE_SIZE = 12;

  function apiUrl(path, params = {}) {
    const url = new URL(`${API}${path}`);
    url.searchParams.set('customer', CUSTOMER);
    for (const [key, value] of Object.entries(params)) {
      if (value != null) url.searchParams.set(key, value);
    }
    return url;
  }

  async function getJSON(url) {
    const res = await fetch(url);
    if (!res.ok) {
      const error = new Error(`HTTP ${res.status}`);
      error.status = res.status;
      error.retryAfter = Number(res.headers.get('Retry-After')) || 3;
      throw error;
    }
    return res.json();
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function getWithRetry(url, onWait, tries = 3) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await getJSON(url);
      } catch (error) {
        if (error.status !== 429 || attempt === tries) throw error;
        onWait(error.retryAfter);
        await wait(error.retryAfter * 1000);
      }
    }
  }

  function showStatus(element, message, { error = false } = {}) {
    element.textContent = message;
    element.classList.toggle('is-error', error);
  }

  function friendlyError(error) {
    if (error.status === 429) return 'The server is very busy right now. Please try again in a minute.';
    if (error.status === 404) return 'We could not find this information.';
    if (error.status >= 500) return 'The server has a problem. Please try again later.';
    return 'It could not be loaded. Check your connection and try again.';
  }

  function readItem(item) {
    const name = item.name ?? item.artist ?? item.title ?? null;
    const time = item.time ?? item.start ?? item.starts_at ?? null;
    const stage = item.stage ?? item.location ?? item.place ?? null;
    const day = item.day ?? item.date ?? null;
    return { name, time, stage, day };
  }

  function formatDay(day) {
    if (day == null) return 'Schedule';
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(day))) {
      return new Date(`${day}T12:00`).toLocaleDateString('fi-FI');
    }
    return String(day);
  }

  function formatTime(time) {
    if (time == null) return 'To be announced';
    if (/^\d{4}-\d{2}-\d{2}T/.test(String(time))) {
      return new Date(time).toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit' });
    }
    return String(time);
  }

  function stageKey(stage) {
    if (stage == null) return 'other';
    return String(stage).trim().split(/\s+/)[0].toLowerCase();
  }

  function initLineup() {
    const container = document.getElementById('lineup');
    const status = document.getElementById('load-status');
    const moreButton = document.getElementById('show-more');
    const searchInput = document.getElementById('artist-search');
    if (!container || !status || !moreButton) return;

    const dayTables = new Map();
    let nextCursor = null;
    let loaded = 0;
    let total = null;

    function getTbody(dayLabel) {
      if (dayTables.has(dayLabel)) return dayTables.get(dayLabel);

      const section = document.createElement('section');
      const heading = document.createElement('h2');
      heading.textContent = dayLabel;

      const table = document.createElement('table');
      const caption = document.createElement('caption');
      caption.textContent = `${dayLabel} schedule`;

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      for (const label of ['Time', 'Artist', 'Stage']) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = label;
        headRow.append(th);
      }
      thead.append(headRow);

      const tbody = document.createElement('tbody');
      table.append(caption, thead, tbody);
      section.append(heading, table);
      container.append(section);

      dayTables.set(dayLabel, tbody);
      return tbody;
    }

    function addItems(items) {
      for (const raw of items) {
        const item = readItem(raw);
        const row = document.createElement('tr');
        row.dataset.stage = stageKey(item.stage);

        const timeCell = document.createElement('td');
        timeCell.textContent = formatTime(item.time);
        const nameCell = document.createElement('td');
        nameCell.textContent = item.name ?? 'To be announced';
        const stageCell = document.createElement('td');
        stageCell.textContent = item.stage ?? 'To be announced';

        row.append(timeCell, nameCell, stageCell);
        getTbody(formatDay(item.day)).append(row);
      }
      applyFilters();
    }

    function applyFilters() {
      const pressed = document.querySelector('.filters [aria-pressed="true"]');
      const stage = pressed ? pressed.dataset.filter : 'all';
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

      for (const row of container.querySelectorAll('tbody tr')) {
        const stageOk = stage === 'all' || row.dataset.stage === stage;
        const nameOk = row.children[1].textContent.toLowerCase().includes(query);
        row.hidden = !(stageOk && nameOk);
      }
    }

    async function loadPage() {
      showStatus(status, 'Loading the lineup…');
      container.setAttribute('aria-busy', 'true');
      moreButton.disabled = true;

      try {
        const url = apiUrl('/items', { limit: PAGE_SIZE, cursor: nextCursor });
        const page = await getWithRetry(url, (seconds) => {
          showStatus(status, `Busy. Trying again in ${seconds} s…`);
        });

        const items = page.items ?? [];
        total = page.total ?? total;
        nextCursor = page.next ?? null;
        loaded += items.length;
        addItems(items);

        if (loaded === 0) {
          showStatus(status, 'The lineup is empty right now. Please check back later.');
        } else if (total != null) {
          showStatus(status, `Showing ${loaded} of ${total}.`);
        } else {
          showStatus(status, `Showing ${loaded}.`);
        }
      } catch (error) {
        showStatus(status, `The lineup could not be loaded. ${friendlyError(error)}`, { error: true });
      } finally {
        container.removeAttribute('aria-busy');
        moreButton.disabled = false;
        moreButton.hidden = nextCursor == null;
      }
    }

    moreButton.addEventListener('click', loadPage);

    for (const button of document.querySelectorAll('.filters button')) {
      button.addEventListener('click', () => setTimeout(applyFilters, 0));
    }
    if (searchInput) searchInput.addEventListener('input', applyFilters);

    loadPage();
  }

  function addDetail(list, label, value) {
    if (value == null || value === '') return;
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    list.append(dt, dd);
  }

  function formatHours(hours) {
    if (!Array.isArray(hours) || hours.length === 0) return null;
    return hours
      .map((h) => {
        const days = h.days ?? '';
        if (h.open == null || h.close == null) return `${days} closed`.trim();
        return `${days} ${h.open}–${h.close}`.trim();
      })
      .join(', ');
  }

  async function initCustomer() {
    const box = document.getElementById('customer-info');
    const status = document.getElementById('customer-status');
    if (!box || !status) return;

    showStatus(status, 'Loading festival details…');
    box.setAttribute('aria-busy', 'true');

    try {
      const customer = await getWithRetry(apiUrl('/customer'), (seconds) => {
        showStatus(status, `Busy. Trying again in ${seconds} s…`);
      });

      const list = document.createElement('dl');
      addDetail(list, 'Name', customer.company ?? customer.name);
      addDetail(list, 'Town', customer.town);
      addDetail(list, 'Address', customer.address);
      addDetail(list, 'Opening hours', formatHours(customer.hours));
      addDetail(list, 'Special', customer.special);
      addDetail(list, 'Email', customer.email);
      addDetail(list, 'Phone', customer.phone);

      box.replaceChildren(list);
      if (list.children.length === 0) {
        showStatus(status, 'No details are available right now.');
      } else {
        showStatus(status, '');
      }
    } catch (error) {
      showStatus(status, `The details could not be loaded. ${friendlyError(error)}`, { error: true });
    } finally {
      box.removeAttribute('aria-busy');
    }
  }

  initLineup();
  initCustomer();
})();