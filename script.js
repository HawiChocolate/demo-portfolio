  // Fade + rise each block into place as it enters the viewport
  document.querySelectorAll('.section-head, .about-grid, .timeline, .skills-grid, .projects-grid')
    .forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ============================================================ */

  /* ============================================================
     ADMIN + PROJECTS CRUD
     ------------------------------------------------------------
     Important, honest limitation: this is a static HTML file with
     no server or database. "Signing in" only unlocks editing
     controls in THIS browser, and saved edits are stored in this
     browser's localStorage — they do not appear for other visitors.
     Use "Export Data" after editing, and paste the result into the
     DEFAULT_PROJECTS array below (or send it back to Claude) so the
     change becomes permanent for everyone. The password below is
     hashed rather than stored as plain text, but since all the code
     runs in the visitor's browser, this is a convenience lock for a
     personal portfolio — not real security for sensitive data.
     ============================================================ */

  const ADMIN_USERNAME = "Hjarso";
  const ADMIN_PASSWORD_HASH = "dc5b66115b60705889d6be004c65ff0577036e94206b2c8a79d98105cf419f01";

  async function sha256Hex(text){
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const DEFAULT_PROJECTS = [
    {
      id: "mealink",
      category: "HACKATHON · MOBILE",
      title: "Mealink",
      description: "Built at a hackathon, Mealink connects restaurants and hotels with food banks and people in need, so edible surplus food gets redistributed instead of thrown away. Users can list food to donate or arrange a pickup — a small app aimed at a UN Zero Hunger goal.",
      tags: ["Flutter", "Dart", "SDG 2 · Zero Hunger"],
      link: ""
    },
    {
      id: "trialcliniq",
      category: "WEB · TEAM",
      title: "TrialCliniq",
      description: "A website I helped build as part of a team, designed and developed collaboratively from the ground up — my first real experience dividing a large frontend into pieces other people were also touching.",
      tags: ["HTML/CSS", "JavaScript"],
      link: ""
    },
    {
      id: "elderly-care",
      category: "WEB",
      title: "Elderly Care Services",
      description: "A website presenting elderly care services, built with a simple, calm layout so it's easy to navigate for a less tech-comfortable audience — a reminder that good design is as much about who's excluded as who's included.",
      tags: ["HTML/CSS", "JavaScript"],
      link: ""
    },
    {
      id: "dorm-maintenance",
      category: "APP",
      title: "Dorm Maintenance — Request & Tracking System",
      description: "An app for university dorm residents to report maintenance issues and follow their status through to resolution, built to replace paper forms and word-of-mouth requests with something that's actually trackable.",
      tags: ["Flutter", "Dart"],
      link: ""
    },
    {
      id: "heritage-archive",
      category: "WEB · ARCHIVE",
      title: "Cultural Heritage Preservation Archive",
      description: "A digital archive built to collect and preserve cultural heritage — artifacts, stories, and history gathered into one searchable place instead of scattered across memory and paper.",
      tags: ["HTML/CSS", "JavaScript"],
      link: ""
    },
    {
      id: "guessing-game",
      category: "PYTHON",
      title: "Guessing Game (Demo)",
      description: "A small number-guessing game built in Python — nothing flashy, but the project where loops, conditionals, and input validation finally clicked into place rather than just being definitions in a textbook.",
      tags: ["Python", "CLI"],
      link: ""
    }
  ];

  const STORAGE_KEY = "hawi_portfolio_projects";
  const SESSION_KEY = "hawi_portfolio_admin_session";

  function loadProjects(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch(e){ /* fall through to defaults */ }
    return DEFAULT_PROJECTS.slice();
  }

  function saveProjects(list){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  let projects = loadProjects();
  let isAdmin = sessionStorage.getItem(SESSION_KEY) === "true";

  const grid = document.getElementById('projectsGrid');
  const adminBar = document.getElementById('adminBar');
  const adminBarUser = document.getElementById('adminBarUser');

  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, m => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[m]));
  }

  function renderProjects(){
    grid.innerHTML = '';
    projects.forEach(p => {
      const card = document.createElement('article');
      card.className = 'project-card';

      const tagsHtml = (p.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('');
      const linkHtml = p.link
        ? `<a class="view" href="${escapeHtml(p.link)}" target="_blank" rel="noopener">View project →</a>`
        : `<span class="view view-empty mono">Link coming soon</span>`;

      card.innerHTML = `
        <div class="project-thumb"><span class="mono">${escapeHtml(p.category || '')}</span></div>
        <div class="project-body">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="project-tags">${tagsHtml}</div>
          ${linkHtml}
          ${isAdmin ? `
            <div class="admin-card-actions">
              <button type="button" class="btn-mini" data-edit="${p.id}">Edit</button>
              <button type="button" class="btn-mini btn-mini-danger" data-delete="${p.id}">Delete</button>
            </div>` : ''}
        </div>
      `;
      grid.appendChild(card);
    });

    const countEl = document.getElementById('projectsCount');
    if (countEl) countEl.textContent = `${projects.length} featured`;

    if (isAdmin){
      grid.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => openProjectForm(btn.dataset.edit));
      });
      grid.querySelectorAll('[data-delete]').forEach(btn => {
        btn.addEventListener('click', () => deleteProject(btn.dataset.delete));
      });
    }
  }

  function refreshAdminUI(){
    adminBar.hidden = !isAdmin;
    adminBarUser.textContent = ADMIN_USERNAME;
    renderProjects();
  }

  /* ---------- modal helpers ---------- */
  function openModal(id){ document.getElementById(id).hidden = false; document.body.style.overflow = 'hidden'; }
  function closeModal(id){ document.getElementById(id).hidden = true; document.body.style.overflow = ''; }

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(overlay.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape'){
      document.querySelectorAll('.modal-overlay').forEach(o => { if (!o.hidden) closeModal(o.id); });
    }
  });

  /* ---------- login ---------- */
  document.getElementById('adminOpenLink').addEventListener('click', (e) => {
    e.preventDefault();
    if (isAdmin){
      document.getElementById('projects').scrollIntoView({ behavior:'smooth' });
    } else {
      openModal('loginOverlay');
    }
  });

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUsername').value.trim();
    const pass = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    const passHash = await sha256Hex(pass);

    if (user === ADMIN_USERNAME && passHash === ADMIN_PASSWORD_HASH){
      isAdmin = true;
      sessionStorage.setItem(SESSION_KEY, "true");
      errEl.hidden = true;
      e.target.reset();
      closeModal('loginOverlay');
      refreshAdminUI();
    } else {
      errEl.hidden = false;
    }
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    isAdmin = false;
    sessionStorage.removeItem(SESSION_KEY);
    refreshAdminUI();
  });

  /* ---------- add / edit ---------- */
  function openProjectForm(id){
    const form = document.getElementById('projectForm');
    form.reset();
    const existing = id ? projects.find(p => p.id === id) : null;

    document.getElementById('projectFormTitle').textContent = existing ? 'Edit Project' : 'Add Project';
    document.getElementById('pf-id').value = existing ? existing.id : '';
    document.getElementById('pf-category').value = existing ? existing.category : '';
    document.getElementById('pf-title').value = existing ? existing.title : '';
    document.getElementById('pf-description').value = existing ? existing.description : '';
    document.getElementById('pf-tags').value = existing ? (existing.tags || []).join(', ') : '';
    document.getElementById('pf-link').value = existing ? existing.link : '';

    openModal('projectOverlay');
  }

  document.getElementById('adminAddBtn').addEventListener('click', () => openProjectForm(null));

  document.getElementById('projectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('pf-id').value || 'p-' + Date.now();
    const data = {
      id,
      category: document.getElementById('pf-category').value.trim(),
      title: document.getElementById('pf-title').value.trim(),
      description: document.getElementById('pf-description').value.trim(),
      tags: document.getElementById('pf-tags').value.split(',').map(t => t.trim()).filter(Boolean),
      link: document.getElementById('pf-link').value.trim()
    };

    const idx = projects.findIndex(p => p.id === id);
    if (idx >= 0){ projects[idx] = data; } else { projects.push(data); }

    saveProjects(projects);
    closeModal('projectOverlay');
    renderProjects();
  });

  /* ---------- delete ---------- */
  function deleteProject(id){
    const p = projects.find(p => p.id === id);
    if (!p) return;
    if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    projects = projects.filter(p => p.id !== id);
    saveProjects(projects);
    renderProjects();
  }

  /* ---------- reset ---------- */
  document.getElementById('adminResetBtn').addEventListener('click', () => {
    if (!confirm('Reset all projects back to the default six? This overwrites your local edits.')) return;
    projects = DEFAULT_PROJECTS.slice();
    saveProjects(projects);
    renderProjects();
  });

  /* ---------- export ---------- */
  document.getElementById('adminExportBtn').addEventListener('click', () => {
    document.getElementById('exportText').value = JSON.stringify(projects, null, 2);
    openModal('exportOverlay');
  });
  document.getElementById('copyExportBtn').addEventListener('click', () => {
    const ta = document.getElementById('exportText');
    ta.select();
    navigator.clipboard.writeText(ta.value).then(() => {
      const btn = document.getElementById('copyExportBtn');
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 1500);
    });
  });

  /* ---------- init ---------- */
  refreshAdminUI();
