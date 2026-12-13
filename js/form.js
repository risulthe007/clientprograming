(() => {
  const API = 'https://vectorsigma.org/briefer/api/v1';
  const CUSTOMER = 3;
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

  function formatDay(day) {
    if (!day) return '—';
    const date = new Date(`${day}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
  }

  function initLineup() {
    const container = document.getElementById('lineup');
    const loadStatus = document.getElementById('load-status');
    const countStatus = document.getElementById('lineup-status');
    const moreButton = document.getElementById('show-more');
    const searchInput = document.getElementById('artist-search');
    const filters = document.querySelector('.filters');
    if (!container || !loadStatus || !moreButton || !filters) return;

    const allItems = [];
    let nextCursor = null;
    let total = null;
    let activeStage = 'all';

    function renderFilters() {
      const stages = [...new Set(allItems.map((item) => item.stage).filter((s) => s != null))]
        .sort((a, b) => String(a).localeCompare(String(b), 'fi'));

      filters.replaceChildren();
      for (const stage of ['all', ...stages]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.filter = stage;
        button.textContent = stage === 'all' ? 'All stages' : stage;
        button.setAttribute('aria-pressed', String(stage === activeStage));
        filters.append(button);
      }
    }

    function renderTable() {
      const sorted = [...allItems].sort((a, b) =>
        String(a.day ?? '').localeCompare(String(b.day ?? '')) ||
        String(a.start ?? '').localeCompare(String(b.start ?? '')) ||
        String(a.artist ?? '').localeCompare(String(b.artist ?? ''), 'fi'));

      const table = document.createElement('table');
      const caption = document.createElement('caption');
      caption.textContent = 'Lineup';

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      for (const label of ['Day', 'Time', 'Artist', 'Stage']) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = label;
        headRow.append(th);
      }
      thead.append(headRow);

      const tbody = document.createElement('tbody');
      for (const item of sorted) {
        const row = document.createElement('tr');
        row.dataset.stage = item.stage ?? 'other';

        const cells = [
          formatDay(item.day),
          item.start ?? '—',
          item.artist ?? 'Unnamed artist',
          item.stage ?? '—',
        ];
        for (const text of cells) {
          const td = document.createElement('td');
          td.textContent = text;
          row.append(td);
        }
        tbody.append(row);
      }

      table.append(caption, thead, tbody);
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      wrap.append(table);
      container.replaceChildren(wrap);
      applyFilters();
    }

    function applyFilters() {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visible = 0;
      for (const row of container.querySelectorAll('tbody tr')) {
        const stageOk = activeStage === 'all' || row.dataset.stage === activeStage;
        const nameOk = row.children[2].textContent.toLowerCase().includes(query);
        row.hidden = !(stageOk && nameOk);
        if (!row.hidden) visible++;
      }
      if (allItems.length > 0 && countStatus) {
        showStatus(
          countStatus,
          visible === 0
            ? 'No artist matches your search.'
            : total != null
              ? `Showing ${visible} of ${total}.`
              : `Showing ${visible}.`,
        );
      }
    }

    async function loadPage() {
      showStatus(loadStatus, 'Loading the lineup…');
      container.setAttribute('aria-busy', 'true');
      moreButton.disabled = true;

      try {
        const url = apiUrl('/items', { limit: PAGE_SIZE, cursor: nextCursor });
        const page = await getWithRetry(url, (seconds) => {
          showStatus(loadStatus, `Busy. Trying again in ${seconds} s…`);
        });

        const items = page.items ?? [];
        total = page.total ?? total;
        nextCursor = page.next ?? null;
        allItems.push(...items);

        if (allItems.length === 0) {
          container.replaceChildren();
          showStatus(loadStatus, 'There are no artists to show right now. Please check back later.');
        } else {
          showStatus(loadStatus, '');
          renderFilters();
          renderTable();
        }
      } catch (error) {
        showStatus(loadStatus, `The lineup could not be loaded. ${friendlyError(error)}`, { error: true });
      } finally {
        container.removeAttribute('aria-busy');
        moreButton.disabled = false;
        moreButton.hidden = nextCursor == null;
      }
    }

    moreButton.addEventListener('click', loadPage);

    filters.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      activeStage = button.dataset.filter;
      for (const other of filters.querySelectorAll('button')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      applyFilters();
    });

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

    showStatus(status, 'Loading details…');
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
      showStatus(status, list.children.length === 0 ? 'No details are available right now.' : '');
    } catch (error) {
      showStatus(status, `The details could not be loaded. ${friendlyError(error)}`, { error: true });
    } finally {
      box.removeAttribute('aria-busy');
    }
  }

  initLineup();
  initCustomer();
})();
