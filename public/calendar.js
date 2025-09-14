(function(){
  const e = React.createElement;
  const { useState, useEffect, useMemo } = React;

  function formatDate(d){ return d.toISOString().slice(0,10); }

  function startOfWeek(date){ const d = new Date(date); const day = d.getDay(); const diff = d.getDate() - day + (day === 0 ? -6 : 1); d.setDate(diff); d.setHours(0,0,0,0); return d; }
  function addDays(d, n){ const x = new Date(d); x.setDate(x.getDate()+n); return x; }

  function WeeklyCalendar({ rows = 1 }){
    const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
    const [events, setEvents] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(()=>{
      setLoading(true);
      const from = formatDate(weekStart);
      const to = formatDate(addDays(weekStart, 7*rows - 1));
      fetch(`/api/upcoming?from=${from}&to=${to}`).then(r=>r.json()).then(j=>{ setEvents(j.upcoming || []); setLoading(false); }).catch(()=>setLoading(false));
      fetch('/api/contacts').then(r=>r.json()).then(j=>setContacts(j.contacts||[])).catch(()=>{});
      fetch('/api/colleges').then(r=>r.json()).then(j=>setColleges(j.colleges||[])).catch(()=>{});
    }, [weekStart, rows]);

    // days for a single week starting at weekStart
    const days = useMemo(()=>{
      const arr = [];
      for (let i=0;i<7;i++) arr.push(addDays(weekStart,i));
      return arr;
    }, [weekStart]);

    // compute weekStarts for rows
    const weekStarts = useMemo(()=>{
      const arr = [];
      for (let r = 0; r < rows; r++) arr.push(addDays(weekStart, r*7));
      return arr;
    }, [weekStart, rows]);

    function eventsForDay(d){ const key = formatDate(d); return events.filter(ev => (ev.date||'').slice(0,10) === key); }

    function prevWeek(){ setWeekStart(s => addDays(s, -7)); }
    function nextWeek(){ setWeekStart(s => addDays(s, 7)); }
    function onPick(e){ const v = e.target.value; if (!v) return; setWeekStart(startOfWeek(new Date(v))); }

    return e('div', { className: 'bg-white rounded shadow p-4 space-y-3' },
      // Move the 'Week of' label above the calendar navigation
      e('div', { style: { textAlign: 'center', marginBottom: '0.5em' } },
        e('strong', { style: { fontSize: '1.1em', color: '#003262' } }, `Week of ${formatDate(weekStart)}`)
      ),
      e('div', { className: 'flex items-center justify-between mb-0' },
        e('div', { className: 'flex items-center gap-2' },
          e('button', { className: 'px-3 py-1 bg-gray-200 rounded hover:bg-gray-300', onClick: prevWeek }, 'Prev'),
          e('button', { className: 'px-3 py-1 bg-gray-200 rounded hover:bg-gray-300', onClick: nextWeek }, 'Next'),
          e('input', { type: 'date', value: formatDate(weekStart), onChange: onPick, className: 'ml-2 p-1 border rounded' })
        )
      ),
      // render multiple week rows stacked vertically
      weekStarts.map((ws, wi) => {
        // days for this row
        const rowDays = [];
        for (let i=0;i<7;i++) rowDays.push(addDays(ws,i));
        return e('div', { key: wi, className: 'grid grid-cols-7', style: { gap: '20px' } },
          rowDays.map((d, idx) => {
            const dayEvents = eventsForDay(d);
            // build tooltip text containing event titles
            const tooltip = dayEvents.length ? dayEvents.map(ev => (ev.title||ev.name||ev.link)).join('\n') : (loading ? 'Loading...' : 'No events');
            function findCollegeLink(ev){
              try{
                const area = (ev.area||'').toLowerCase();
                for (const c of colleges){
                  const name = (c.name||'').toLowerCase();
                  const link = c.link;
                  if (!name) continue;
                  if (area && (area.includes(name) || name.includes(area) || area.includes(name.replace(/\s+/g,'')))) return link;
                }
              }catch(e){}
              return null;
            }

            const onClick = () => {
              if (!dayEvents.length) return;
              if (dayEvents.length === 1){ const ev = dayEvents[0]; const href = ev.link || findCollegeLink(ev); if (href) window.open(href, '_blank'); }
              else {
                // open modal with list of events (include fallback hrefs)
                const mapped = dayEvents.map(ev => ({ ...ev, href: ev.link || findCollegeLink(ev) }));
                const evt = new CustomEvent('tb-show-events', { detail: { events: mapped } });
                window.dispatchEvent(evt);
              }
            };
            return e('div', { key: idx, title: tooltip, onClick, style: { width: '30px', height: '30px', padding: '4px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: dayEvents.length ? 'pointer' : 'default' } },
              // indicator dot when events exist
              dayEvents.length ? e('div', { style: { width: '12px', height: '12px', borderRadius: '50%', background: '#6366f1' } }) : e('div', { style: { width: '8px', height: '8px', borderRadius: '50%', background: '#e5e7eb' } })
            );
          })
        );
      })
    );
  }

  // Simple modal for multi-event list
  function EventModal(){
    const [open, setOpen] = React.useState(false);
    const [events, setEvents] = React.useState([]);
    useEffect(() => {
      function handler(e){ setEvents(e.detail.events || []); setOpen(true); }
      window.addEventListener('tb-show-events', handler);
      return () => window.removeEventListener('tb-show-events', handler);
    }, []);
    if (!open) return null;
    return e('div', { style: { position: 'fixed', left:0, top:0, right:0, bottom:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9000 } },
      e('div', { style: { background:'#fff', padding:16, borderRadius:8, width:420, maxHeight:'70vh', overflow:'auto' } },
        e('div', { style: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 } }, e('strong', null, 'Events'), e('button', { onClick: () => setOpen(false) }, 'Close')),
        events.map(ev => e('div', { key: ev.id || ev.link, style: { padding:8, borderBottom:'1px solid #eee' } },
          e('div', { style: { fontWeight:600 } }, ev.title || ev.name || ev.link),
          e('div', { style: { fontSize:'0.9em', color:'#555' } }, ev.date || ''),
          (ev.href || ev.link) ? e('div', null, e('a', { href: ev.href || ev.link, target: '_blank' }, 'Open link')) : null
        ))
      )
    );
  }

  function Avatar({ name }){
    const initials = (name||'').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
    return e('div', { className: 'w-6 h-6 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center mr-1' }, initials);
  }

  function EventCard({ ev, contacts }){
    const time = ev.date ? new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const attendees = (ev.attendees || []).slice(0,5).map(id => contacts.find(c=>c.id===id)).filter(Boolean);
    return e('div', { className: 'bg-white border rounded p-2 mb-2 shadow-sm' },
      e('a', { href: ev.link||'#', target: '_blank', rel: 'noreferrer', className: 'text-sm font-semibold text-indigo-600 hover:underline' }, ev.title || ev.name || ev.name || ev.link),
      e('div', { className: 'text-xs text-gray-600' }, time, ev.area ? ` • ${ev.area}` : ''),
      attendees.length > 0 && e('div', { className: 'flex items-center mt-2' }, attendees.map(a => e(Avatar, { key: a.id, name: a.name })))
    );
  }

  // mount into either full page or sidebar root
  const root = document.getElementById('calendar-root') || document.getElementById('homeCalendarRoot') || document.getElementById('resultsCalendarRoot');
  if (root) {
    const rowsAttr = root.getAttribute('data-rows');
    const rows = rowsAttr ? Math.max(1, Number(rowsAttr)||1) : 1;
    function Wrapper(){ return e(React.Fragment, null, e(WeeklyCalendar, { rows }), e(EventModal)); }
    ReactDOM.createRoot(root).render(e(Wrapper));
  }
})();
