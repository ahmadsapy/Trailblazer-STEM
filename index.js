// index.js
const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const fs = require('fs');

// Request logger (temporary)
app.use((req, res, next) => {
  try{ console.log('[REQ]', req.method, req.path); }catch(e){}
  next();
});

// --- Mock data we can search (bulk Bay Area sample) ---
const items = [
  { id: 106, type: 'opportunity', name: 'MESA Hacks 3.0', area: 'Chabot College', tags: ['computer science','hackathon','mesa','competition'], description: 'Join MESA Hacks 3.0, the latest hackathon for Chabot College Computer Science students. Collaborate, innovate, and compete for prizes!', link: 'https://chabot.edu/mesa-hacks-3', date: '2025-11-15' },
  { id: 105, type: 'opportunity', name: 'MESA U Hacks', area: 'CSU East Bay', tags: ['computer science','hackathon','mesa','competition'], description: 'Participate in MESA U Hacks, a hackathon for students interested in computer science and engineering. Collaborate, innovate, and compete for prizes! Location: CSU East Bay.', link: 'https://csueb-mesau-hacks.github.io/mesaHacksFall25/', date: '2025-09-13', displayDate: '2025-09-13 to 2025-09-14' },
  // Chabot College Computer Science Opportunities
  { id: 101, type: 'opportunity', name: 'Chabot College Coding Bootcamp', area: 'Chabot College', tags: ['computer science','coding','bootcamp','javascript'], description: '8-week intensive coding bootcamp for beginners and intermediate students. Learn JavaScript, web development, and teamwork.', link: 'https://chabot.edu/cs/bootcamp', date: '2025-10-10' },
  { id: 102, type: 'opportunity', name: 'Chabot College Software Internship', area: 'Chabot College', tags: ['computer science','internship','software','development'], description: 'Paid part-time software development internship for Chabot College CS students.', link: 'https://chabot.edu/cs/internship', date: '2025-11-01' },
  { id: 103, type: 'opportunity', name: 'Chabot College Hackathon', area: 'Chabot College', tags: ['computer science','hackathon','competition'], description: 'Annual hackathon for Chabot College students. Form teams, build projects, and win prizes!', link: 'https://chabot.edu/cs/hackathon', date: '2025-12-05' },
  { id: 104, type: 'opportunity', name: 'Peer Tutoring for CS', area: 'Chabot College', tags: ['computer science','tutoring','peer support'], description: 'Become a peer tutor or get help in computer science courses. Open to all CS majors.', link: 'https://chabot.edu/cs/tutoring', date: '2025-09-25' },
  { id: 1, type: 'club', name: 'Robotics Club', area: 'Chabot College', tags: ['engineering','robotics','hardware','coding'], description: 'Build robots and compete in regional contests.', link: 'https://chabot.edu/robotics', contactId: 1 },
  { id: 2, type: 'club', name: 'ACM Computer Science', area: 'CSU East Bay', tags: ['programming','algorithms','hackathons'], description: 'Student chapter for CS students.', contactId: 2, link: 'https://www.csueastbay.edu/club/acm' },
  { id: 3, type: 'event', name: 'STEM Career Fair', area: 'Hayward', tags: ['internships','networking'], description: 'Meet local employers and internship programs.', date: '2025-10-15', link: 'https://haywardchamber.org/stem-career-fair-2025' },
  { id: 4, type: 'opportunity', name: 'IT Help Desk Internship', area: 'Oakland', tags: ['it','support','compTIA'], description: 'Part-time help desk position at local nonprofit.', link: 'https://oaklandtech.org/jobs/it-help-desk-intern', date: '2025-06-01' },
  { id: 5, type: 'event', name: 'Math & Engineering Study Jam', area: 'Chabot College', tags: ['study','tutoring','math','engineering'], description: 'Weekly guided study sessions with tutors.', date: '2025-09-20', link: 'https://chabot.edu/events/study-jam' },
  { id: 6, type: 'opportunity', name: 'Undergraduate Research in AI', area: 'CSU East Bay', tags: ['ai','ml','research'], description: 'Research placements for undergraduates in AI labs.', link: 'https://www.csueastbay.edu/research/undergrad-ai' },
  { id: 7, type: 'club', name: 'Biology Student Association', area: 'Chabot College', tags: ['biology','pre-med','research'], description: 'Student group for biology majors.', link: 'https://chabot.edu/biology/student-association', contactId: 4 },
  { id: 8, type: 'event', name: 'Bay Area Hackathon', area: 'San Francisco', tags: ['coding','hackathon','software'], description: '24-hour hackathon with prizes.', date: '2025-11-05', link: 'https://bayareahackathon.org' },
  { id: 9, type: 'opportunity', name: 'Summer Research Fellowship', area: 'Berkeley', tags: ['research','fellowship','biology','chemistry'], description: '8-week paid summer research projects.', link: 'https://berkeley.edu/summer-research', date: '2025-06-15' },
  { id: 10, type: 'club', name: 'Society of Women Engineers (SWE)', area: 'San Jose State University', tags: ['engineering','women-in-tech','community'], description: 'SWE chapter for engineering students.', link: 'https://swe.sjsu.edu', contactId: 5 },
  { id: 11, type: 'event', name: 'CSU East Bay Research Symposium', area: 'CSU East Bay', tags: ['research','symposium','poster'], description: 'Undergraduate poster presentations in CS and Engineering.', date: '2025-05-10', link: 'https://www.csueastbay.edu/research/symposium' },
  { id: 12, type: 'opportunity', name: 'Volunteer at Local Museum Science Nights', area: 'Fremont', tags: ['volunteer','outreach','science'], description: 'Volunteer to run demos for K-12 students.', link: 'https://fremontmuseum.org/volunteer', date: '2025-07-10' },
  { id: 13, type: 'club', name: 'Environmental Club', area: 'UC Berkeley', tags: ['environment','sustainability','policy'], description: 'Student-led sustainability initiatives.', link: 'https://environment.berkeley.edu/club', contactId: 6 },
  { id: 14, type: 'event', name: 'Biotech Industry Mixer', area: 'Palo Alto', tags: ['biotech','networking','industry'], description: 'Meet biotech startups and recruiters.', date: '2025-10-01', link: 'https://palomeetups.org/biotech-mixer' },
  { id: 15, type: 'opportunity', name: 'Clinical Shadowing Program', area: 'Hayward', tags: ['clinical','shadowing','pre-med'], description: 'Shadow healthcare professionals at community clinics.', link: 'https://haywardhealth.org/shadowing', date: '2025-04-01' },
  { id: 16, type: 'club', name: 'Data Science Club', area: 'San Francisco State University', tags: ['data','ml','python'], description: 'Hands-on data projects and workshops.', link: 'https://sfsu.edu/datascience/club', contactId: 7 },
  { id: 17, type: 'event', name: 'AI Research Talk', area: 'Berkeley', tags: ['ai','research','talk'], description: 'Guest lecture on recent AI work.', date: '2025-09-30', link: 'https://berkeley.ai/events/ai-talk' },
  { id: 18, type: 'club', name: 'Chemistry Club', area: 'Chabot College', tags: ['chemistry','lab','research'], description: 'Lab practice and tutoring.', link: 'https://chabot.edu/chemistry/club', contactId: 8 },
  { id: 19, type: 'event', name: 'Undergrad Research Expo', area: 'San Jose', tags: ['research','expo','poster'], description: 'Showcase undergraduate research across universities.', date: '2025-12-01', link: 'https://sanjoseresearchexpo.org' },
  { id: 20, type: 'opportunity', name: 'Tech Internship Pipeline', area: 'San Francisco', tags: ['internship','tech','software'], description: 'Paid internship placements with local companies.', link: 'https://techpipeline.org/internships', date: '2025-08-01' }
];

// Try to load persisted items from data/items.json (merge into in-memory items)
try{
  const itemsFile = require('path').resolve(__dirname, 'data', 'items.json');
  if (fs.existsSync(itemsFile)){
    const persistedItems = JSON.parse(fs.readFileSync(itemsFile, 'utf8') || '[]');
    if (Array.isArray(persistedItems) && persistedItems.length){
      for (const it of persistedItems){ items.push(it); }
    }
  }
}catch(e){ console.error('failed loading persisted items', e); }

// cutoff for opportunities
const OPPORTUNITY_CUTOFF = new Date('2025-03-01');

function isRecent(item){
  if (!item || !item.date) return false;
  const d = new Date(item.date);
  return d >= OPPORTUNITY_CUTOFF;
}

// Contacts data (faculty/staff)
const contacts = [
  { id: 1, name: 'Dr. Alice Nguyen', role: 'Robotics Club Advisor / Biology Chair', area: 'Chabot College', email: 'alice.nguyen@chabot.edu', description: 'Oversees biology programs and advises Robotics Club.' },
  { id: 2, name: 'Prof. Mark Chen', role: 'ACM Faculty Advisor', area: 'CSU East Bay', email: 'mchen@csueastbay.edu', description: 'Advises ACM student chapter.' },
  { id: 3, name: 'Dr. Sara Patel', role: 'Undergraduate Research Coordinator', area: 'CSU East Bay', email: 'spatel@csueastbay.edu', description: 'Connects students to research opportunities.' },
  { id: 4, name: 'Dr. Maria Lopez', role: 'Biology Instructor', area: 'Chabot College', email: 'maria.lopez@chabot.edu', description: 'Coordinates student research and internships.' },
  { id: 5, name: 'Sarah Kim', role: 'SWE Chapter President', area: 'San Jose State University', email: 'sarah.kim@sjsu.edu', description: 'Student leader for SWE events and mentorship.' },
  { id: 6, name: 'Dr. Kevin Zhang', role: 'Environmental Club Faculty Advisor', area: 'UC Berkeley', email: 'kzhang@berkeley.edu', description: 'Advises sustainability projects.' },
  { id: 7, name: 'Prof. Elena Garcia', role: 'Data Science Lecturer', area: 'San Francisco State University', email: 'egarcia@sfsu.edu', description: 'Leads the Data Science Club.' },
  { id: 8, name: 'Dr. Tim Ochoa', role: 'Chemistry Lab Coordinator', area: 'Chabot College', email: 'tim.ochoa@chabot.edu', description: 'Oversees chemistry lab sessions and club activities.' },
  { id: 201, name: 'James McNeely', role: 'Adjunct Faculty', area: 'Chabot College', email: 'Jmcneely@chabotcollege.edu', description: 'Adjunct faculty member in Computer Science.' },
  { id: 202, name: 'Jonathan Traugott', role: 'Computer Science Instructor', area: 'Chabot College', email: 'Jtraugott@chabotcollege.edu', description: 'Instructor in Computer Science at Chabot College.' },
    { id: 301, name: 'Jadon Rivera', role: 'Pre-Med Club President', area: 'Chabot College', email: 'jadon.rivera@chabot.edu', description: 'Leader of the Pre-Med Club and peer mentor for pre-med students.' },
    { id: 302, name: 'Maya Patel', role: 'Volunteer Coordinator', area: 'Fremont', email: 'maya.patel@example.org', description: 'Coordinates volunteer outreach and community events.' }
];

// Add a few demo contacts for calendar attendees (friends, professor, counselor)
contacts.push(
  { id: 101, name: 'Ava Martinez', role: 'Friend / Study Buddy', area: 'Hayward', email: 'ava.martinez@example.com', description: 'Study partner for biology.' },
  { id: 102, name: 'Prof. Daniel Kim', role: 'Assistant Professor', area: 'CSU East Bay', email: 'dan.kim@csueastbay.edu', description: 'Teaches Data Structures and mentors undergrad research.' },
  { id: 103, name: 'Jordan Lee', role: 'Academic Counselor', area: 'Chabot College', email: 'jordan.lee@chabot.edu', description: 'Helps students plan coursework and transfers.' }
);

// Two example demo contacts added per user request
contacts.push(
  { id: 401, name: 'Jordan Park', role: 'Undergraduate Student (Biology)', area: 'Chabot College', email: 'jordan.park@student.chabot.edu', description: 'Undergraduate student interested in research and pre-med advising.' },
  { id: 402, name: 'Prof. Elena Torres', role: 'Associate Professor of Computer Science', area: 'CSU East Bay', email: 'elena.torres@csueastbay.edu', description: 'Research mentor and department faculty, open to student collaboration.' }
);

// Add prioritized pre-med club president and another contact
// (301 and 302 already included above in the main contacts list)

// Home page
// Serve static frontend from /public
app.use(express.static('public'));

// Debug route: list registered routes (temporary)
app.get('/debug/routes', (_req, res) => {
  try{
    const routes = [];
    app._router.stack.forEach(mw => {
      if (mw.route && mw.route.path){
        routes.push({ path: mw.route.path, methods: mw.route.methods });
      }
    });
    res.json({ routes });
  }catch(e){ res.status(500).json({ error: 'failed listing routes' }); }
});

// Colleges list (Bay Area common colleges with canonical links)
const colleges = [
  { name: 'Chabot College', area: 'Hayward', link: 'https://www.chabotcollege.edu' },
  { name: 'CSU East Bay', area: 'Hayward', link: 'https://www.csueastbay.edu' },
  { name: 'UC Berkeley', area: 'Berkeley', link: 'https://www.berkeley.edu' },
  { name: 'San Jose State University', area: 'San Jose', link: 'https://www.sjsu.edu' },
  { name: 'San Francisco State University', area: 'San Francisco', link: 'https://www.sfsu.edu' },
  { name: 'Stanford University', area: 'Palo Alto', link: 'https://www.stanford.edu' },
  { name: 'University of San Francisco', area: 'San Francisco', link: 'https://www.usfca.edu' },
  { name: 'Santa Clara University', area: 'Santa Clara', link: 'https://www.scu.edu' },
  { name: 'City College of San Francisco', area: 'San Francisco', link: 'https://www.ccsf.edu' },
  { name: 'De Anza College', area: 'Cupertino', link: 'https://www.deanza.edu' },
  { name: 'Foothill College', area: 'Los Altos Hills', link: 'https://www.foothill.edu' },
  { name: 'Laney College', area: 'Oakland', link: 'https://laney.edu' },
  { name: 'Peralta Community College District', area: 'Oakland', link: 'https://peralta.edu' },
  { name: 'Cañada College', area: 'Redwood City', link: 'https://www.canadacollege.edu' },
  { name: 'Ohlone College', area: 'Fremont', link: 'https://www.ohlone.edu' }
];

// Try to load persisted colleges from data/colleges.json
const collegesFile = require('path').resolve(__dirname, 'data', 'colleges.json');
try{
  if (fs.existsSync(collegesFile)){
    const persisted = JSON.parse(fs.readFileSync(collegesFile, 'utf8') || '[]');
    if (Array.isArray(persisted) && persisted.length) {
      // replace default list with persisted list
      colleges.length = 0; persisted.forEach(c => colleges.push(c));
    }
  }
}catch(e){ console.error('failed loading persisted colleges', e); }

app.get('/api/colleges', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json({ colleges });
  const out = colleges.filter(c => (c.name + ' ' + c.area).toLowerCase().includes(q));
  res.json({ colleges: out });
});


// Allow adding/updating a college (persisted to data/colleges.json)
app.post('/api/colleges', (req, res) => {
  const { name, area, link } = req.body || {};
  if (!name || !link) return res.status(400).json({ error: 'name and link required' });
  const existing = colleges.find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing){ existing.area = area || existing.area; existing.link = link; }
  else { colleges.push({ name, area: area||'', link }); }
  try{
    fs.writeFileSync(collegesFile, JSON.stringify(colleges, null, 2));
    res.json({ ok: true, colleges });
  }catch(err){ console.error('save colleges failed', err); res.status(500).json({ error: 'failed to save' }); }
});

// Verify external links for items (HEAD request) and return statuses.
const http = require('http');
const https = require('https');
function checkUrl(url, timeout = 5000){
  return new Promise(resolve => {
    try{
      const lib = url.startsWith('https') ? https : http;
      const req = lib.request(url, { method: 'HEAD', timeout }, (res) => {
        resolve({ url, statusCode: res.statusCode, location: res.headers.location || null });
      });
      req.on('error', (e) => resolve({ url, error: e.message }));
      req.on('timeout', () => { req.destroy(); resolve({ url, error: 'timeout' }); });
      req.end();
    }catch(err){ resolve({ url, error: err.message }); }
  });
}

app.get('/api/verify-links', async (req, res) => {
  const checks = await Promise.all(items.filter(it => it.link).map(it => checkUrl(it.link)));
  // Map url -> status
  const result = checks.map(c => c);
  res.json({ checks: result });
});

// Simple scraper: try a few common paths on a college domain and extract <a href> links
function fetchHtml(url){
  return new Promise((resolve, reject) => {
    try{
      const lib = url.startsWith('https') ? https : http;
      lib.get(url, { timeout: 7000 }, (res) => {
        let body = '';
        res.on('data', d => body += d.toString());
        res.on('end', () => resolve({ url, statusCode: res.statusCode, body }));
      }).on('error', e => reject(e));
    }catch(err){ reject(err); }
  });
}

function extractLinks(html, base){
  const rx = /href=(?:"|')([^"']+)(?:"|')/gi;
  const links = [];
  let m;
  while((m = rx.exec(html))){
    let u = m[1];
    if (u.startsWith('/')) u = base + u;
    if (u.startsWith('http')) links.push(u);
  }
  return Array.from(new Set(links));
}

app.get('/api/scrape-college', async (req, res) => {
  const domain = req.query.domain;
  if (!domain) return res.status(400).json({ error: 'domain required' });
  const attempts = [ '/', '/events', '/news', '/jobs', '/careers', '/research', '/student-life', '/departments' ];
  const base = domain.endsWith('/') ? domain.slice(0,-1) : domain;
  const found = [];
  for (const p of attempts){
    try{
      const url = base + p;
      const h = await fetchHtml(url);
      if (h && h.body){
        const links = extractLinks(h.body, base);
        // heuristics: include links that look like events/opportunities
        for (const l of links){
          const lcase = l.toLowerCase();
          if (lcase.includes('event') || lcase.includes('opportunity') || lcase.includes('job') || lcase.includes('intern') || lcase.includes('research') || lcase.includes('apply')){
            found.push({ source: url, link: l });
          }
        }
      }
    }catch(err){ /* ignore errors */ }
  }
  // persist a few found
  const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  try{
    const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    const toAdd = found.slice(0, 50).map((f, i) => ({ id: Date.now() + i, domain: domain, source: f.source, link: f.link, discovered: new Date().toISOString() }));
    const merged = cur.concat(toAdd);
    fs.writeFileSync(file, JSON.stringify(merged, null, 2));
  }catch(err){ console.error('import write error', err); }

  res.json({ domain, found: found.slice(0,100) });
});

app.get('/api/imported-opps', (req, res) => {
  const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  try{ const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]'); res.json({ imported: cur }); }catch(err){ res.status(500).json({ error: 'failed' }); }
});

// Admin endpoints for imported opportunities
app.get('/api/admin/imports', (req, res) => {
  const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  try{ const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]'); res.json({ imported: cur }); }catch(err){ res.status(500).json({ error: 'failed' }); }
});

app.post('/api/admin/imports/update', (req, res) => {
  const body = req.body || {};
  const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  try{
    const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    const idx = cur.findIndex(x => x.id == body.id);
    if (idx === -1) return res.status(404).json({ error: 'not found' });
    cur[idx] = { ...cur[idx], ...body };
    fs.writeFileSync(file, JSON.stringify(cur, null, 2));
    res.json({ ok: true, item: cur[idx] });
  }catch(err){ console.error('admin update failed', err); res.status(500).json({ error: 'failed' }); }
});

app.post('/api/admin/imports/delete', (req, res) => {
  const { id } = req.body || {};
  const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  try{
    const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    const filtered = cur.filter(x => x.id != id);
    fs.writeFileSync(file, JSON.stringify(filtered, null, 2));
    res.json({ ok: true });
  }catch(err){ console.error('admin delete failed', err); res.status(500).json({ error: 'failed' }); }
});

// Import an imported opportunity into persistent items list (data/items.json)
app.post('/api/admin/imports/import', (req, res) => {
  const { id, type } = req.body || {};
  const impFile = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  const itemsFile = require('path').resolve(__dirname, 'data', 'items.json');
  try{
    const cur = JSON.parse(fs.readFileSync(impFile, 'utf8') || '[]');
    const toImport = cur.find(x => x.id == id);
    if (!toImport) return res.status(404).json({ error: 'not found' });
    // build item
    const newItem = {
      id: Date.now(),
      type: type || 'opportunity',
      name: toImport.title || toImport.link || 'Imported Opportunity',
      area: toImport.source || '',
      description: toImport.description || '',
      link: toImport.link || '',
      date: toImport.date || null
    };
    // read existing items file or create
    let itemsCur = [];
    try{ itemsCur = JSON.parse(fs.readFileSync(itemsFile, 'utf8') || '[]'); }catch(e){ itemsCur = []; }
    itemsCur.push(newItem);
    fs.writeFileSync(itemsFile, JSON.stringify(itemsCur, null, 2));
    res.json({ ok: true, item: newItem });
  }catch(err){ console.error('admin import failed', err); res.status(500).json({ error: 'failed' }); }
});

// Bulk import by domain(s): POST { domains: [ 'https://...' ] }
app.post('/api/admin/imports/bulk-import', (req, res) => {
  const { domains } = req.body || {};
  if (!domains || !Array.isArray(domains) || !domains.length) return res.status(400).json({ error: 'domains required' });
  const impFile = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
  const itemsFile = require('path').resolve(__dirname, 'data', 'items.json');
  try{
    const imported = JSON.parse(fs.readFileSync(impFile, 'utf8') || '[]');
    const toImport = imported.filter(i => domains.includes(i.domain));
    const newItems = toImport.map(o => ({ id: Date.now() + Math.floor(Math.random()*1000), type: 'opportunity', name: o.title || o.link, area: o.source || o.domain, description: '', link: o.link, date: null }));
    // read existing items
    let itemsCur = [];
    try{ itemsCur = JSON.parse(fs.readFileSync(itemsFile, 'utf8') || '[]'); }catch(e){ itemsCur = []; }
    const merged = itemsCur.concat(newItems);
    fs.writeFileSync(itemsFile, JSON.stringify(merged, null, 2));
    // also merge into in-memory items array for current server run
    for (const ni of newItems){ items.push(ni); }
    res.json({ ok: true, imported: newItems.length });
  }catch(err){ console.error('bulk import failed', err); res.status(500).json({ error: 'failed' }); }
});

// Serve admin page
app.get('/admin/imports', (_req, res) => {
  res.sendFile(require('path').resolve(__dirname, 'public', 'admin_imports.html'));
});

// (legacy combined posts API removed in favor of /api/posts backed by data/posts.json)

app.get('/', (_req, res) => {
  res.sendFile(require('path').resolve(__dirname, 'public', 'index.html'));
});

// Simple search: /search?q=keyword
// Legacy simple search (kept for compatibility)
app.get('/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json({ query: q, count: 0, results: [] });

  const results = items.filter(item => {
    const haystack = `${item.name} ${item.area} ${item.tags.join(' ')}`.toLowerCase();
    return haystack.includes(q);
  });

  res.json({ query: q, count: results.length, results });
});

// Utilities for scoring-based matching
function scoreTextMatch(text, tokens){
  if (!text) return 0;
  const t = text.toLowerCase();
  let score = 0;
  for (const tok of tokens){
    if (!tok) continue;
    if (t.includes(tok)) score += 3; // exact substring match
    else if (tok.length > 3 && fuzzyContains(t, tok)) score += 1; // loose match
  }
  return score;
}

function fuzzyContains(hay, needle){
  // very small fuzzy: check characters in order
  let i = 0; for (const ch of needle){ i = hay.indexOf(ch, i); if (i === -1) return false; i++; } return true;
}

// Grouped API: /api/search?major=Biology&area=Chabot
app.get('/api/search', (req, res) => {
  const majorRaw = (req.query.major || '').trim();
  const areaRaw = (req.query.area || '').trim();
  const major = majorRaw.toLowerCase();
  const area = areaRaw.toLowerCase();

  if (!major || !area) return res.status(400).json({ error: 'major and area are required' });

  const tokens = major.split(/\s+/).map(s => s.toLowerCase());

  // Score items
  function areaMatch(itemArea, searchArea) {
    if (!itemArea || !searchArea) return false;
    const ia = itemArea.toLowerCase();
    const sa = searchArea.toLowerCase();
    return ia.includes(sa) || sa.includes(ia) || ia.replace(/college|university|state|city|\s+/g,'').includes(sa.replace(/college|university|state|city|\s+/g,''));
  }
  function scoreItem(it){
    // area match required (loose, flexible)
    if (!areaMatch(it.area, area)) return 0;
    let s = 0;
    s += scoreTextMatch(it.name, tokens) * 5; // name more important
    s += scoreTextMatch((it.tags||[]).join(' '), tokens) * 4; // tags
    s += scoreTextMatch(it.description, tokens) * 2;
    return s;
  }

  const scored = items.map(it => ({ item: it, score: scoreItem(it) })).filter(x => x.score > 0).sort((a,b) => b.score - a.score);
  const extracurricular = scored.filter(x => x.item.type === 'club' || x.item.type === 'event').map(x => ({ ...x.item, score: x.score }));
  const opportunities = scored.filter(x => x.item.type === 'opportunity' && isRecent(x.item)).map(x => ({ ...x.item, score: x.score }));

  // Score contacts
  function scoreContact(c){
    if (!areaMatch(c.area, area)) return 0;
    let s = 0;
    s += scoreTextMatch(c.name, tokens) * 6; // boost name match
    s += scoreTextMatch(c.role, tokens) * 6; // boost role match
    s += scoreTextMatch(c.description, tokens) * 2;
    // Extra boost for known CS contacts
    if ((c.name && c.name.toLowerCase().includes('mcneely')) || (c.name && c.name.toLowerCase().includes('traugott'))) {
      if (tokens.includes('computer') || tokens.includes('science')) s += 10;
    }
    return s;
  }

  const scoredC = contacts.map(c => ({ contact: c, score: scoreContact(c) })).filter(x => x.score > 0).sort((a,b)=>b.score - a.score);
  const matchedContacts = scoredC.map(x => ({ ...x.contact, score: x.score }));

  res.json({ query: { major: majorRaw, area: areaRaw }, extracurricular, opportunities, contacts: matchedContacts });
});

// POST /api/signup to save a signup to data/signups.json
app.use(express.json());
app.post('/api/signup', (req, res) => {
  const { name, email, itemId, message } = req.body || {};
  if (!name || !email || !itemId) return res.status(400).json({ error: 'name, email, and itemId are required' });
  const item = items.find(it => it.id === Number(itemId));
  if (!item) return res.status(404).json({ error: 'item not found' });

  const signup = { id: Date.now(), name, email, itemId: item.id, itemName: item.name, message: message || '', date: new Date().toISOString() };
  const file = require('path').resolve(__dirname, 'data', 'signups.json');
  try{
    const cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    cur.push(signup);
    fs.writeFileSync(file, JSON.stringify(cur, null, 2));
    res.json({ ok: true, signup });
  }catch(err){
    console.error('signup write error', err);
    res.status(500).json({ error: 'failed to save' });
  }
});

// Posts feed (read-only list)
app.get('/api/posts', (req, res) => {
  try{
    const file = require('path').resolve(__dirname, 'data', 'posts.json');
    const posts = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    // attach basic meta (likes count)
    const metaFile = require('path').resolve(__dirname, 'data', 'posts_meta.json');
    let meta = { comments: {}, likes: {} };
    try{ meta = JSON.parse(fs.readFileSync(metaFile, 'utf8') || '{}'); }catch(e){ /* ignore */ }
    const enriched = posts.map(p => ({ ...p, likes: (meta.likes && meta.likes[p.id]) || 0 }));
    // newest first (by numeric id if present)
    enriched.sort((a,b) => (b.id || 0) - (a.id || 0));
    res.json({ posts: enriched });
  }catch(err){ console.error('posts read failed', err); res.status(500).json({ error: 'failed to read posts' }); }
});

// Create a new post (persist to data/posts.json)
app.post('/api/posts', (req, res) => {
  const { title, content, source, link } = req.body || {};
  if (!content || !title) return res.status(400).json({ error: 'title and content required' });
  const file = require('path').resolve(__dirname, 'data', 'posts.json');
  try{
    let posts = [];
    try{ posts = JSON.parse(fs.readFileSync(file, 'utf8') || '[]'); }catch(e){ posts = []; }
    const newPost = { id: Date.now(), title, content, source: source || 'User', link: link || '', date: new Date().toISOString() };
    posts.push(newPost);
    fs.writeFileSync(file, JSON.stringify(posts, null, 2));
    res.json({ ok: true, post: newPost });
  }catch(err){ console.error('post write failed', err); res.status(500).json({ error: 'failed to save post' }); }
});

// Get comments for a post
app.get('/api/posts/:id/comments', (req, res) => {
  const id = req.params.id;
  const file = require('path').resolve(__dirname, 'data', 'posts_meta.json');
  try{
    const meta = JSON.parse(fs.readFileSync(file, 'utf8') || '{}');
    const comments = (meta.comments && meta.comments[id]) || [];
    res.json({ comments });
  }catch(err){ console.error('comments read failed', err); res.status(500).json({ error: 'failed' }); }
});

// Add a comment to a post
app.post('/api/posts/:id/comments', (req, res) => {
  const id = req.params.id;
  const { name, text } = req.body || {};
  if (!name || !text) return res.status(400).json({ error: 'name and text required' });
  const file = require('path').resolve(__dirname, 'data', 'posts_meta.json');
  try{
    const meta = JSON.parse(fs.readFileSync(file, 'utf8') || '{}');
    meta.comments = meta.comments || {};
    meta.likes = meta.likes || {};
    meta.comments[id] = meta.comments[id] || [];
    const comment = { id: Date.now(), name, text, date: new Date().toISOString() };
    meta.comments[id].push(comment);
    fs.writeFileSync(file, JSON.stringify(meta, null, 2));
    res.json({ ok: true, comment });
  }catch(err){ console.error('comment write failed', err); res.status(500).json({ error: 'failed' }); }
});

// Like a post (increment)
app.post('/api/posts/:id/like', (req, res) => {
  const id = req.params.id;
  const file = require('path').resolve(__dirname, 'data', 'posts_meta.json');
  try{
    const meta = JSON.parse(fs.readFileSync(file, 'utf8') || '{}');
    meta.comments = meta.comments || {};
    meta.likes = meta.likes || {};
    meta.likes[id] = (meta.likes[id] || 0) + 1;
    fs.writeFileSync(file, JSON.stringify(meta, null, 2));
    res.json({ ok: true, likes: meta.likes[id] });
  }catch(err){ console.error('like write failed', err); res.status(500).json({ error: 'failed' }); }
});

// Auto-search for live updates (query param q) restricted to Bay Area
// Bay Area place whitelist (shared)
const bayAreaPlaces = ['chabot', 'hayward', 'oakland', 'san francisco', 'berkeley', 'san jose', 'palo alto', 'fremont'];

app.get('/api/autosearch', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json({ q, results: [] });

  // restrict to Bay Area: simple whitelist of place substrings
  const bayAreaPlaces = ['chabot', 'hayward', 'oakland', 'san francisco', 'berkeley', 'san jose', 'palo alto', 'fremont'];

  function inBayArea(area){
    const a = (area || '').toLowerCase();
    return bayAreaPlaces.some(p => a.includes(p));
  }

  const matches = items.filter(it => {
    if (!inBayArea(it.area)) return false;
    // enforce date cutoff for opportunities
    if (it.type === 'opportunity' && !isRecent(it)) return false;
    const hay = `${it.name} ${it.area} ${it.tags?it.tags.join(' '):''} ${it.description||''}`.toLowerCase();
    return hay.includes(q);
  }).map(it => ({ ...it, contact: it.contactId ? contacts.find(c => c.id === it.contactId) : undefined }));

  const contactMatches = contacts.filter(c => (c.name + ' ' + c.role + ' ' + c.description + ' ' + c.area).toLowerCase().includes(q) && inBayArea(c.area));

  res.json({ q, items: matches, contacts: contactMatches });
});

// Return contacts list (simple API for UI)
app.get('/api/contacts', (req, res) => {
  res.json({ contacts });
});

// Upcoming items API: returns items with dates in an optional range and restricted to Bay Area
app.get('/api/upcoming', (req, res) => {
  const from = req.query.from ? new Date(req.query.from) : new Date();
  const to = req.query.to ? new Date(req.query.to) : null;
  function inBayArea(area){ const a = (area||'').toLowerCase(); return bayAreaPlaces.some(p => a.includes(p)); }
  const list = items
    .filter(it => it.date)
    .map(it => ({ ...it, __date: new Date(it.date) }))
    .filter(it => !isNaN(it.__date) && it.__date >= from && (to ? it.__date <= to : true) && inBayArea(it.area))
    .map(({ __date, ...rest }) => rest);
  res.json({ upcoming: list });
});

// Normalize college domains in item links and imported opportunities
app.get('/api/normalize-domains', (req, res) => {
  try{
    function normalizeLink(urlStr){
      try{
        const u = new URL(urlStr);
        const hostname = u.hostname.toLowerCase();
        for (const c of colleges){
          try{
            const canon = new URL(c.link).hostname.toLowerCase();
            if (hostname.includes(canon) || urlStr.toLowerCase().includes(c.name.toLowerCase().replace(/\s+/g,'')) || urlStr.toLowerCase().includes(c.name.toLowerCase())){
              const base = c.link.endsWith('/') ? c.link.slice(0,-1) : c.link;
              return base + u.pathname + u.search + u.hash;
            }
          }catch(e){ /* ignore */ }
        }
      }catch(e){ /* ignore */ }
      return urlStr;
    }

    // normalize in-memory items
    for (const it of items){ if (it.link) it.link = normalizeLink(it.link); }

    // normalize persisted imported opportunities
    const file = require('path').resolve(__dirname, 'data', 'imported_opportunities.json');
    let cur = [];
    try{ cur = JSON.parse(fs.readFileSync(file, 'utf8') || '[]'); }catch(e){ cur = []; }
    const updated = cur.map(o => ({ ...o, link: o.link ? normalizeLink(o.link) : o.link }));
    try{ fs.writeFileSync(file, JSON.stringify(updated, null, 2)); }catch(e){ console.error('normalize write error', e); }

    res.json({ ok: true, itemsUpdated: items.length, importedUpdated: updated.length });
  }catch(err){ res.status(500).json({ error: 'normalize failed' }); }
});

// Start server
app.listen(port, () => {
  console.log('🚀 BUILD fresh start loaded');
  console.log(`Server started at http://localhost:${port}`);
  try{
    console.log('Router stack length:', app._router && app._router.stack ? app._router.stack.length : 0);
    if (app._router && app._router.stack) app._router.stack.forEach((mw, i) => console.log(i, mw.name || '<anon>', mw.route ? mw.route.path : mw.regexp && mw.regexp.source ? mw.regexp.source : 'middleware'));
  }catch(e){}
});

// API debug: list routes (registered)
app.get('/api/debug/routes', (_req, res) => {
  try{
    const routes = [];
    app._router.stack.forEach(mw => { if (mw.route && mw.route.path) routes.push({ path: mw.route.path, methods: mw.route.methods }); });
    res.json({ routes });
  }catch(e){ res.status(500).json({ error: 'failed' }); }
});

