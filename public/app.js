// Parse query params
function qs(name){
  return new URLSearchParams(location.search).get(name) || '';
}

async function run(){
  const major = qs('major');
  const area = qs('area');
  if (!major || !area) {
    document.getElementById('summary').textContent = 'Missing query parameters.';
    return;
  }

  document.getElementById('summary').textContent = `Searching for ${major} in ${area}...`;

  const resp = await fetch(`/api/search?major=${encodeURIComponent(major)}&area=${encodeURIComponent(area)}`);
  const data = await resp.json();

  const clubsEl = document.getElementById('clubs');
  const oppsEl = document.getElementById('opps');
  const contactsEl = document.getElementById('contacts');
  const calendarResults = document.getElementById('calendarResults');
  const resultsSchedule = document.getElementById('resultsSchedule');
  const sidebarContacts = document.getElementById('sidebarContacts');
  const fromDate = document.getElementById('fromDate');
  const toDate = document.getElementById('toDate');
  const applyDate = document.getElementById('applyDate');

  function renderList(list, container){
    container.innerHTML = '';
    if (!list.length) { container.innerHTML = '<div>No results</div>'; return }
    for (const it of list){
      // Custom bubbly style for contacts
      const d = document.createElement('div');
      if (container.id === 'contacts') {
        d.className = 'square-card contact-bubble';
        d.innerHTML = `
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="contact-avatar" style="background:${stringToColor(it.name)};">
              <span>${getInitials(it.name)}</span>
            </div>
            <div style="flex:1">
              <h4 style="margin-bottom:2px;">${it.name}</h4>
              <div style="font-size:0.95em;color:#3a4">${it.role||''}</div>
              <div style="font-size:0.9em;color:#334">${it.area||''}</div>
              <div style="margin-top:6px;font-size:0.9em;color:#555">${it.description||''}</div>
              <div style="margin-top:6px;font-size:0.9em;"><a href="mailto:${it.email}">${it.email}</a></div>
            </div>
          </div>
        `;
      } else {
        d.className = 'square-card';
        d.innerHTML = `<div><h4>${it.name}</h4><div style="font-size:0.9em;color:#334">${it.area||''}</div><div style="margin-top:6px;font-size:0.9em">${it.description||''}</div></div>`;
        const bottom = document.createElement('div'); bottom.style.display='flex'; bottom.style.gap='8px'; bottom.style.alignItems='center'; bottom.style.justifyContent='space-between';
        const left = document.createElement('div');
        if (it.link) { const a = document.createElement('a'); a.href = it.link; a.target = '_blank'; a.textContent = 'Open'; left.appendChild(a); }
        if (it.contact) { const c = document.createElement('div'); c.innerHTML = `<div style="font-size:0.85em">Contact: ${it.contact.name}</div>`; left.appendChild(c); }
        bottom.appendChild(left);
        const right = document.createElement('div');
        const btn = document.createElement('button'); btn.textContent = 'Sign up'; btn.addEventListener('click', () => showSignupForm(it, d));
        right.appendChild(btn);
        bottom.appendChild(right);
        d.appendChild(bottom);
      }
      container.appendChild(d);
    }

    // Helper for initials
    function getInitials(name) {
      return name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
    }
    // Helper for color
    function stringToColor(str) {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      let color = '#';
      for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).substr(-2);
      }
      return color + '22'; // pastel
    }
  }

  function showSignupForm(item, container){
    // prevent duplicate forms
    if (container.querySelector('.signup')) return;
    const f = document.createElement('div'); f.className = 'signup';
    f.innerHTML = `<h4>Sign up for ${item.name}</h4>
      <label>Name <input name="name"></label>
      <label>Email <input name="email"></label>
      <label>Message <input name="message"></label>
      <button>Send</button>
      <div class="status"></div>`;
    container.appendChild(f);
    const btn = f.querySelector('button');
    btn.addEventListener('click', async () => {
      const name = f.querySelector('[name=name]').value.trim();
      const email = f.querySelector('[name=email]').value.trim();
      const message = f.querySelector('[name=message]').value.trim();
      const status = f.querySelector('.status');
      if (!name || !email) { status.textContent = 'Name and email required'; return }
      status.textContent = 'Sending...';
      try{
        const res = await fetch('/api/signup', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ name, email, itemId: item.id, message })});
        const j = await res.json();
        if (j.ok) status.textContent = 'Signed up — check your email (demo)'; else status.textContent = 'Error: ' + (j.error || 'unknown');
      }catch(err){ status.textContent = 'Network error'; }
    });
  }

  renderList(data.extracurricular || [], clubsEl);
  renderList(data.opportunities || [], oppsEl);
  renderList(data.contacts || [], contactsEl);

  // render sidebar contacts
  sidebarContacts.innerHTML = '';
  for (const c of (data.contacts || []).slice(0,10)){
    const d = document.createElement('div'); d.style.padding='6px'; d.innerHTML = `<strong>${c.name}</strong><div>${c.role}</div><div><a href="mailto:${c.email}">${c.email}</a></div>`;
    sidebarContacts.appendChild(d);
  }

  function parseDate(s){ if (!s) return null; const d = new Date(s); return isNaN(d) ? null : d; }

  function renderCalendarResults(from, to){
    calendarResults.innerHTML = '';
    const all = (data.extracurricular || []).concat(data.opportunities || []);
    const events = all.filter(it => it.date).filter(it => {
      const d = parseDate(it.date); if (!d) return false;
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
    if (!events.length) { calendarResults.innerHTML = '<div>No events in range</div>'; return }
    for (const ev of events){
      const el = document.createElement('div'); el.style.padding='6px'; el.innerHTML = `<strong>${ev.name}</strong><div>${ev.date} — ${ev.area}</div><div>${ev.description||''}</div>`;
      if (ev.link) { const a = document.createElement('a'); a.href = ev.link; a.target='_blank'; a.textContent='Open'; a.style.marginLeft='8px'; el.appendChild(a); }
      calendarResults.appendChild(el);
    }
  }

  applyDate.addEventListener('click', () => {
    const f = parseDate(fromDate.value);
    const t = parseDate(toDate.value);
    renderCalendarResults(f, t);
  });

  // Weekly schedule rendering for results page
  function startOfWeek(d){ const copy = new Date(d); const day = copy.getDay(); const diff = copy.getDate() - day + (day === 0 ? -6 : 1); copy.setDate(diff); copy.setHours(0,0,0,0); return copy; }
  function formatDateShort(d){ return d.toISOString().slice(0,10); }

  const weekStartInput = document.getElementById('weekStart');
  const prevWeekBtn = document.getElementById('prevWeek');
  const nextWeekBtn = document.getElementById('nextWeek');

  async function renderWeek(startDate){
    const start = new Date(startDate); start.setHours(0,0,0,0);
    const days = []; for (let i=0;i<7;i++){ const dd = new Date(start); dd.setDate(start.getDate()+i); days.push(dd); }
    // query upcoming for the week
    const from = formatDateShort(days[0]);
    const to = formatDateShort(days[6]);
    const r = await fetch(`/api/upcoming?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    const j = await r.json();
    const events = j.upcoming || [];
    // build table
    resultsSchedule.innerHTML = '';
    const table = document.createElement('table'); table.style.width='100%'; table.style.borderCollapse='collapse';
    const thead = document.createElement('thead'); const thr = document.createElement('tr');
    for (const d of days){ const th = document.createElement('th'); th.style.border='1px solid #eee'; th.style.padding='8px'; th.textContent = d.toDateString(); thr.appendChild(th); }
    thead.appendChild(thr); table.appendChild(thead);
    const tbody = document.createElement('tbody'); const tr = document.createElement('tr');
    for (const d of days){ const td = document.createElement('td'); td.style.border='1px solid #eee'; td.style.padding='8px'; const list = events.filter(e => e.date && e.date.startsWith(formatDateShort(d))); if (!list.length) td.innerHTML = '<div style="color:#888">—</div>'; else { for (const ev of list){ const el = document.createElement('div'); el.style.marginBottom='6px'; el.innerHTML = `<strong>${ev.name}</strong><div style="font-size:0.85em">${ev.area} ${ev.link?('<a href="'+ev.link+'" target="_blank">Open</a>') : ''}</div>`; td.appendChild(el); } } tr.appendChild(td); }
    tbody.appendChild(tr); table.appendChild(tbody); resultsSchedule.appendChild(table);
  }

  // wire buttons
  if (weekStartInput){
    const today = startOfWeek(new Date());
    weekStartInput.value = formatDateShort(today);
    renderWeek(weekStartInput.value);
    prevWeekBtn.addEventListener('click', () => { const d = new Date(weekStartInput.value); d.setDate(d.getDate()-7); weekStartInput.value = formatDateShort(d); renderWeek(weekStartInput.value); });
    nextWeekBtn.addEventListener('click', () => { const d = new Date(weekStartInput.value); d.setDate(d.getDate()+7); weekStartInput.value = formatDateShort(d); renderWeek(weekStartInput.value); });
  }
}

run().catch(err => {
  document.getElementById('summary').textContent = 'Error loading results.';
  console.error(err);
});
