(() => {
  const AUDIT_CFG = {
    action: ['#1b3254', '#e8edf4'], validation: ['#2a6640', '#e6f2eb'], contest: ['#8b2020', '#faeaea'], decay: ['#a05c14', '#fdf0e0'], flag: ['#b07c28', '#fdf3e3']
  };

  const state = {
    user: null,
    showAddSkillInput: false,
    people: [],
    selectedSkillId: 's1',
    mainTab: 'works',
    rightTab: 'credits',
    section: 'overview',
    toast: '',
    reviewableWorks: [],
    selectedReviewItem: null,
    creditsBoard: [],
    profileMenuOpen: false
  };

  const app = document.getElementById('app');

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  function selectedSkill() {
    return state.user.skills.find(s => s.id === state.selectedSkillId) || state.user.skills[0];
  }

  function currentPersonMeta() {
    return state.people.find(p => p.name === state.user?.username) || {};
  }

  function userInitials() {
    return (state.user?.displayName || state.user?.username || 'U')
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  function scoreState(score) {
    if (score < 15) return ['Dormant', '#6b6860', '#f4f3f1'];
    if (score < 35) return ['Emerging', '#3a7030', '#eef5eb'];
    if (score < 60) return ['Developing', '#8c6220', '#faf4e8'];
    if (score < 80) return ['Proficient', '#1b4e8a', '#e8eef8'];
    return ['Expert', '#5a2a8c', '#f2ecfc'];
  }

  function formatDemoDateFromWeek(week) {
    const base = new Date('2026-02-10T12:00:00Z');
    const shifted = new Date(base.getTime() + ((Number(week) || 0) - 1) * 7 * 24 * 60 * 60 * 1000);
    return shifted.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  function shortReviewDescription(detail) {
    if (!detail) return '';
    return detail.length > 120 ? `${detail.slice(0, 117).trimEnd()}...` : detail;
  }

  function detectClusters() {
    const pairCounts = {}, validatorCounts = {};
    state.user.skills.forEach(skill => skill.works.forEach(work => work.validations.forEach(v => {
      const k = skill.name + '__' + v.by;
      pairCounts[k] = (pairCounts[k] || 0) + 1;
      validatorCounts[v.by] = (validatorCounts[v.by] || 0) + 1;
    })));
    const repeated = Object.entries(pairCounts).filter(([, c]) => c >= 2);
    const dominant = Object.entries(validatorCounts).filter(([, c]) => c >= 3);
    return { repeated, dominant, flagged: repeated.length || dominant.length };
  }

  function skillGraph(history, color) {
    if (!history || history.length < 2) return '<div class="small">Not enough history yet.</div>';
    const W = 520, H = 110;
    const minW = history[0].w, maxW = history[history.length - 1].w;
    const range = Math.max(1, maxW - minW);
    const pts = history.map(p => ({ x: ((p.w - minW) / range) * W, y: H - (p.s / 100) * H, w: p.w }));
    const line = pts.map((p, i) => (i ? 'L' : 'M') + ' ' + p.x + ' ' + p.y).join(' ');
    const area = line + ' L ' + pts[pts.length - 1].x + ' ' + H + ' L ' + pts[0].x + ' ' + H + ' Z';
    return `<svg width="100%" viewBox="0 0 ${W} ${H + 26}"><defs><linearGradient id="fadeGraph" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.18"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${[0, 25, 50, 75, 100].map(v => `<g><line x1="0" y1="${H - (v / 100) * H}" x2="${W}" y2="${H - (v / 100) * H}" stroke="#ece8e0" stroke-width="1"/><text x="-4" y="${H - (v / 100) * H + 4}" font-size="9" fill="#b0aba3" text-anchor="end" font-family="IBM Plex Mono, monospace">${v}</text></g>`).join('')}<path d="${area}" fill="url(#fadeGraph)"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${pts.map(p => `<g><circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#fff" stroke="${color}" stroke-width="2"/><text x="${p.x}" y="${H + 15}" font-size="9" fill="#9a9690" text-anchor="middle" font-family="IBM Plex Mono, monospace">W${p.w}</text></g>`).join('')}</svg>`;
  }

  function notify(msg) {
    state.toast = msg;
    render();
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      state.toast = '';
      render();
    }, 2400);
  }

  function renderLogin() {
    app.innerHTML = `
      <div class="login-wrap login-wrap-editorial">
        <section class="login-panel-left login-panel-left-editorial">
          <div class="login-scroll-story">
            <section class="login-story-block login-story-hero">
              <h1 class="login-hero">Skills are <em>alive.</em><br>Credentials are not.</h1><br>
              <p class="login-lead">A decentralised skill validation portal that represents capability as an evolving, time-based trajectory, not a static certificate issued once and assumed forever.</p>
            <div class="scroll-hint">↓ scroll down</div>
              </section>

            <section class="login-story-block login-story-problem">
              <div class="login-story-label">The Problem</div>
              <p class="login-story-copy">Existing systems certify capability once and assume it holds forever. Skills are practiced, strengthened, weakened and reworked — yet our proof of capability still behaves like a frozen snapshot.</p>
              <div class="login-compare-grid">
                <div class="login-compare-card login-compare-old">
                  <div class="login-compare-heading">The old way</div>
                  <div class="login-compare-row">Certified once, assumed valid forever</div>
                  <div class="login-compare-row">No record of how or when skill was practiced</div>
                  <div class="login-compare-row">Decay is invisible, stale skills look current</div>
                </div>
                <div class="login-compare-card login-compare-new">
                  <div class="login-compare-heading">This system</div>
                  <div class="login-compare-row">Continuously shaped through action and validation</div>
                  <div class="login-compare-row">Validations can be disputed and skills reworked</div>
                  <div class="login-compare-row">Scores decay with inactivity, so honesty is built in</div>
                </div>
              </div>
            </section>

            <section class="login-story-block login-story-rules">
              <div class="login-story-label">System Logic</div>
              <p class="login-story-copy">Trust is distributed across peers and immediate seniors. Capability grows through action, strengthens through review and weakens through inactivity.</p>
              <div class="login-rules-list">
                <div class="login-rule-row"></span><div><strong>Every action creates a trace.</strong><br>Projects, collaborations and reviews become visible evidence.</div></div>
                <div class="login-rule-row"></span><div><strong>Trust is collective.</strong><br>No single reviewer defines legitimacy on their own.</div></div>
                <div class="login-rule-row"></span><div><strong>Inactivity has a cost.</strong><br>Skills decay when they are not practiced.</div></div>
                <div class="login-rule-row"></span><div><strong>Validation can be contested.</strong><br>The system surfaces disagreement rather than hiding it.</div></div>
              </div>
            </section>

            <section class="login-story-block login-story-problem">
              <div class="login-story-label">How It Works</div>
                <div class="how-grid">
      <div class="how-card reveal d1">
        <div class="how-icon" style="background:var(--gold-lt);">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="var(--gold)" stroke-width="1.5"/>
            <path d="M10 6v4l2.5 2.5" stroke="var(--gold)" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <h3 class="how-title">Action</h3>
        <p class="how-body">Every practise session, project, collaboration or competition is logged with a timestamp. Actions are the raw material of the skill trace.</p>
      </div>
      <div class="how-card reveal d2">
        <div class="how-icon" style="background:var(--green-lt);">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M4 10l4.5 4.5 8-8" stroke="var(--green)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h3 class="how-title">Validation</h3>
        <p class="how-body">Peers and immediate seniors can validate your work. No single validator decides legitimacy; trust is collective and cumulative.</p>
      </div>
      <div class="how-card reveal d3">
        <div class="how-icon" style="background:var(--red-lt);">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="var(--red)" stroke-width="1.5"/>
            <path d="M10 6v4M10 14v.5" stroke="var(--red)" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <h3 class="how-title">Decay</h3>
        <p class="how-body">Skills that aren't practiced weaken every inactive week. A score is a live reflection of present capability, not a record of past achievement.</p>
      </div>
      </div>
      </section>
            
          <footer class="login-footer-bar">Diya Mantri · 225304024 · Creative and Applied Computation</footer>


          </div>
        </section>

        <aside class="login-panel-right login-panel-right-sticky">
          <div class="login-card-wrap login-card-wrap-sticky">
            <form class="login-card" id="loginForm">
              <div class="login-story-label">Credentials to Traces</div>
              <div class="login-sub">Log in and explore how skill traces evolve through work, review and live momentum.</div>
              <div class="field">
                <label class="label">Username</label>
                <input id="username" value="" />
              </div>
              <div class="field">
                <label class="label">Password</label>
                <input id="password" type="password" value="demo123" />
              </div>
              <button class="primary-btn" style="width:100%">Launch Portal</button>
              <div class="helper small">Demo logins:<br> <span class="mono">Diya Mantri</span> / <span class="mono">demo123</span><br><span class="mono">Akshay Singh</span> / <span class="mono">demo123</span></div>

            </form>
          </div>
        </aside>
      </div>`;

    document.getElementById('loginForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const data = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
        refreshFromData(data);
        state.selectedSkillId = data.user.skills[0]?.id || null;
        state.section = 'overview';
        state.profileMenuOpen = false;
        state.showAddSkillInput = false;
        render();
      } catch (err) {
        notify(err.message);
      }
    };
  }

  function navHtml() {
    const items = [
      ['overview', 'Overview'],
      ['skills', 'Skills'],
      ['reviews', 'Reviews'],
      ['governance', 'Governance']
    ];
    return `<div class="nav-shell"><div class="nav-tabs">${items.map(([key, label]) => `
      <button class="nav-tab ${state.section === key ? 'active' : ''}" data-section="${key}">${label}</button>`).join('')}
    </div></div>`;
  }

  function metricCard(label, value, sub) {
    return `<div class="card metric-card"><div class="metric"><div class="metric-label">${label}</div><div class="metric-value">${value}</div><div class="metric-sub">${sub}</div></div></div>`;
  }

  function reviewerRosterHtml(limit = null) {
    if (!state.creditsBoard.length) return '<div class="small">No reviewer roster available.</div>';
    const rows = (limit ? state.creditsBoard.slice(0, limit) : state.creditsBoard);
    return rows.map(item => `
      <div class="reviewer-row">
        <div>
          <div class="reviewer-name">${item.name}</div>
          <div class="reviewer-meta-line">${item.designation}</div>
          <div class="reviewer-meta-line">${item.company}</div>
        </div>
        <div style="text-align:right">
          <div class="tag" style="background:${item.relation === 'Immediate senior' ? 'var(--gold-lt)' : 'var(--navy-lt)'};color:${item.relation === 'Immediate senior' ? 'var(--amber)' : 'var(--navy)'}">${item.relation}</div>
          <div class="mono" style="margin-top:8px">${item.credits}</div>
          <div class="small">credits</div>
        </div>
      </div>`).join('');
  }

  function worksHtmlForSkill(skill) {
    return skill.works.map(work => `
      <div class="action-row">
        <div class="inline-row" style="justify-content:space-between">
          <div>
            <div style="font-size:18px;color:var(--navy);font-weight:600">${work.title}</div>
            <div class="small">${work.type} · ${formatDemoDateFromWeek(work.week)}</div>
          </div>
          <span class="tag" style="background:${scoreState(skill.score)[2]};color:${scoreState(skill.score)[1]}">${skill.name}</span>
        </div>
        <div style="margin-top:8px;color:var(--txt2)">${work.detail}</div>
        <div style="margin-top:10px">${work.validations.length ? work.validations.map(v => `
          <div class="val-row" style="background:${v.stance > 0 ? 'var(--green-lt)' : 'var(--red-lt)'}">
            <div>
              <div>${v.by}</div>
              <div class="small">${v.levelGap === 0 ? 'Peer reviewer' : 'Immediate senior'} · ${v.stance > 0 ? 'Validated' : 'Contested'}</div>
            </div>
            <div class="mono">${v.stance > 0 ? '+' : '-'}${Math.round(3 * (v.levelGap <= 0 ? 1 : 1.35))}</div>
          </div>`).join('') : '<div class="small">No review signal yet.</div>'}
        </div>
      </div>`).join('');
  }

  function skillPanelHtml() {
    const skill = selectedSkill();
    const st = scoreState(skill.score);
    return `
      <div class="card">
        <div class="section-head">
          <div class="inline-row" style="justify-content:space-between;align-items:flex-start">
            <div>
              <div class="section-title">${skill.name}</div>
              <div class="section-sub">Capability changes over time based on posted work and review signals.</div>
            </div>
            <div style="text-align:right">
              <div class="mono" style="font-size:34px;color:${st[1]}">${skill.score}</div>
              <div class="small">${st[0]}</div>
            </div>
          </div>
        </div>
        <div class="tabs">
          <button class="tab-btn ${state.mainTab === 'works' ? 'active' : ''}" data-tab="works">Works</button>
          <button class="tab-btn ${state.mainTab === 'graph' ? 'active' : ''}" data-tab="graph">Skill Graph</button>
          <button class="tab-btn ${state.mainTab === 'post' ? 'active' : ''}" data-tab="post">Post Work</button>
        </div>
        <div class="content">${state.mainTab === 'works' ? worksHtmlForSkill(skill) : state.mainTab === 'graph' ? skillGraph(skill.history, st[1]) : `
          <div class="field"><label class="label">Work Type</label><select id="workType"><option value="project session">Project</option><option value="practise">Practise Session</option><option value="collaboration">Collaboration</option><option value="competition">Competition</option></select></div>
          <div class="field"><label class="label">Work Title</label><input id="workTitle" /></div>
          <div class="field"><label class="label">Description</label><textarea id="workDetail"></textarea></div>
          <div class="field"><label class="label">Project Link</label><input id="workLink" type="url" placeholder="Paste project / repo / document link" /></div>
          <button class="primary-btn" id="postWorkBtn">Post to Skill Trace</button>`}
        </div>
      </div>`;
  }

  function reviewProjectsHtml() {
    if (!state.reviewableWorks.length) {
      return `<div class="ok">No open projects from other profiles need your review right now.</div>`;
    }
    if (state.selectedReviewItem) {
      const item = state.selectedReviewItem;
      return `
        <div class="note" style="margin-bottom:14px">You are reviewing another profile's submitted work.</div>
        <div class="review-focus">
          <div class="inline-row" style="justify-content:space-between;align-items:flex-start;margin-bottom:12px">
            <span class="tag" style="background:var(--navy-lt);color:var(--navy)">${item.skillName}</span>
            <div class="small">${formatDemoDateFromWeek(item.week)}</div>
          </div>
          <div class="review-person">${item.targetDisplayName}</div>
          <div class="reviewer-meta-line">${item.targetDesignation || item.targetLevel} · ${item.targetCompany || 'Demo Company'}</div>
          <div class="review-title" style="margin-top:10px">${item.workTitle}</div>
          <div class="review-detail review-detail-strong" style="margin-top:10px">${item.workDetail}</div>
          <div style="margin-top:12px"><a class="review-link review-link-muted" href="${item.projectLink}" target="_blank" rel="noopener noreferrer">Open project artifact</a></div>
          <div class="review-meta-grid" style="margin-top:14px">
            <div class="review-meta-card"><div class="small">Signals so far</div><div class="mono">${item.validationCount}</div></div>
            <div class="review-meta-card"><div class="small">Relevant evidence</div><div>${item.relevantEvidence}</div></div>
            <div class="review-meta-card review-meta-card-wide"><div class="small">Review Scope</div><div>Assess clarity, execution quality, and whether the artifact meaningfully demonstrates ${item.skillName.toLowerCase()}.</div></div>
          </div>
        </div>
        <div class="field" style="margin-top:14px"><label class="label">Response</label><select id="stance"><option value="1">Validate</option><option value="-1">Contest</option></select></div>
        <div class="inline-row review-action-row" style="margin-top:6px"><button class="ghost-btn" id="backToQueueBtn" type="button">Back to Project List</button><button class="primary-btn" id="signalBtn">Submit Review Signal</button></div>`;
    }

    return `<div class="small" style="margin-bottom:12px">Browse projects from other people, then open one to review it.</div>` +
      state.reviewableWorks.map(item => `
        <button class="review-card" data-review-open="${item.targetUsername}__${item.skillId}__${item.workId}">
          <div class="inline-row" style="justify-content:space-between;align-items:flex-start">
            <span class="tag" style="background:var(--navy-lt);color:var(--navy)">${item.skillName}</span>
            <div class="small">${formatDemoDateFromWeek(item.week)}</div>
          </div>
          <div style="margin-top:10px">
            <div class="review-person">${item.targetDisplayName}</div>
            <div class="reviewer-meta-line">${item.targetDesignation || item.targetLevel} · ${item.targetCompany || 'Demo Company'}</div>
            <div class="review-title review-title-tight">${item.workTitle}</div>
          </div>
          <div class="review-detail">${shortReviewDescription(item.workDetail)}</div>
          <div class="review-link-row"><a class="review-link" href="${item.projectLink}" target="_blank" rel="noopener noreferrer">Open project artifact</a><span class="small">${item.validationCount} signals so far</span></div>
        </button>`).join('');
  }

  function auditHtml() {
    return state.user.audit.slice().reverse().map(a => {
      const cfg = AUDIT_CFG[a.type] || AUDIT_CFG.action;
      return `<div class="audit-entry"><div class="audit-dot" style="background:${cfg[0]}"></div><div><div>${a.detail}</div><div class="small">Week ${a.week} · ${a.skill} · ${a.pts > 0 ? '+' : ''}${a.pts || 0} pts</div></div></div>`;
    }).join('');
  }

  function skillsRailHtml() {
    return `<div class="card"><div class="section-head"><div class="inline-row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><div class="section-title">Skills</div><div class="section-sub">Choose one skill area to inspect detailed work, trend and new submissions.</div></div><button class="ghost-btn" id="addSkillBtn" type="button">Add Skill</button></div>${state.showAddSkillInput ? `<div style="margin-top:12px" class="inline-row"><input id="newSkillName" placeholder="Enter skill name" style="flex:1" /><button class="primary-btn" id="saveSkillBtn" type="button">Save</button><button class="ghost-btn" id="cancelSkillBtn" type="button">Cancel</button></div>` : ''}</div><div class="content">${state.user.skills.map(s => {
      const ss = scoreState(s.score);
      return `<div class="sk-card ${s.id === state.selectedSkillId ? 'active' : ''}" data-skill="${s.id}"><div class="inline-row" style="justify-content:space-between"><div><div style="font-size:17px;color:var(--navy);font-weight:600">${s.name}</div><div class="small">${ss[0]} · last active W${s.lastActive}</div></div><div class="mono" style="font-size:18px;color:${ss[1]}">${s.score}</div></div><div class="score-line" style="margin-top:10px"><div class="score-fill" style="width:${s.score}%"></div></div></div>`;
    }).join('')}</div></div>`;
  }

  function overviewSection() {
    const totalWorks = state.user.skills.reduce((a, s) => a + s.works.length, 0);
    const strongestSkill = state.user.skills.slice().sort((a, b) => b.score - a.score)[0];
    const greetingName = (state.user.displayName || state.user.username || 'there').split(' ')[0];
    const personMeta = currentPersonMeta();
    const openReviews = state.reviewableWorks.length;
    const avgSignals = totalWorks
      ? Math.round((state.user.skills.reduce((sum, skill) => sum + skill.works.reduce((inner, work) => inner + (work.validations?.length || 0), 0), 0) / totalWorks) * 10) / 10
      : 0;
    const recentSkill = state.user.skills.slice().sort((a, b) => (b.lastActive || 0) - (a.lastActive || 0))[0];
    const reviewCircle = state.creditsBoard.length;
    const peerCount = state.creditsBoard.filter(item => item.relation === 'Peer').length;
    const seniorCount = state.creditsBoard.filter(item => item.relation === 'Immediate senior').length;
    return `
      <div class="overview-hero">
        <div class="overview-intro">
          <div class="personal-title">Welcome, ${greetingName}</div>
          <div class="personal-subtitle">${personMeta.designation || 'Specialist'} · ${personMeta.company || 'Demo Company'}</div>
        </div>
        <div class="overview-grid-six">
          <div class="personal-card">
            <div class="personal-card-top"><span class="welcome-icon">◆</span><div class="personal-card-label">Current strongest skill</div></div>
            <div class="personal-card-value">${strongestSkill ? strongestSkill.name : 'No skill yet'}</div>
            <div class="personal-card-copy">Your highest-scoring capability based on posted work and review signals.</div>
          </div>
          <div class="personal-card">
            <div class="personal-card-top"><span class="mini-icon">▣</span><div class="personal-card-label">Your projects logged in</div></div>
            <div class="personal-card-value mono">${totalWorks}</div>
            <div class="personal-card-copy">Work traces currently attached to your profile across all skills.</div>
          </div>
          <div class="personal-card">
            <div class="personal-card-top"><span class="mini-icon">✓</span><div class="personal-card-label">Review credits</div></div>
            <div class="personal-card-value mono">${state.user.reviewCredits || 0}</div>
            <div class="personal-card-copy">Signals you can still submit on other people’s work.</div>
          </div>
          <div class="personal-card">
            <div class="personal-card-top"><span class="mini-icon">◔</span><div class="personal-card-label">Open review queue</div></div>
            <div class="personal-card-value mono">${openReviews}</div>
            <div class="personal-card-copy">Projects from other profiles currently waiting for your review.</div>
          </div>
          <div class="personal-card">
            <div class="personal-card-top"><span class="mini-icon">◎</span><div class="personal-card-label">Reviewer circle</div></div>
            <div class="personal-card-value mono">${reviewCircle}</div>
            <div class="personal-card-copy">${peerCount} peers and ${seniorCount} immediate seniors are mapped around your work.</div>
          </div>
          <div class="personal-card">
            <div class="personal-card-top"><span class="mini-icon">↗</span><div class="personal-card-label">Recent momentum</div></div>
            <div class="personal-card-value">${recentSkill ? recentSkill.name : '—'}</div>
            <div class="personal-card-copy">Most recently active area with an average of ${avgSignals} review signals per logged project.</div>
          </div>
        </div>
      </div>`;
  }

  function skillsSection() {
    return `
      <div class="section-grid section-grid-skills">
        <div class="section-side">${skillsRailHtml()}</div>
        <div class="section-main">${skillPanelHtml()}</div>
      </div>`;
  }

  function reviewsSection() {
    return `
      <div class="section-grid section-grid-reviews">
        <div class="section-main wide-only">
          <div class="card"><div class="section-head"><div class="section-title">Review Projects</div><div class="section-sub">See what others are up to and leave a review.</div></div><div class="content">${reviewProjectsHtml()}</div></div>
        </div>
        <div class="section-side">
          ${metricCard('Open Reviews', state.reviewableWorks.length, 'projects currently awaiting your signal')}
          <div style="height:12px"></div>
          ${metricCard('Review Credits', state.user.reviewCredits || 0, 'remaining signals you can submit')}
        </div>
      </div>`;
  }

  function governanceSection() {
    const cluster = detectClusters();
    return `
      <div class="section-grid section-grid-governance">
        <div class="section-main">
          <div class="card"><div class="section-head"><div class="section-title">Audit Trail</div><div class="section-sub">Ledger for every action, validation, contest and decay event for a cleaner operational view.</div></div><div class="content">${auditHtml()}</div></div>
        </div>
        <div class="section-side">
          <div class="card"><div class="section-head"><div class="section-title">Risk Signals</div><div class="section-sub">Reviewer concentration and repeated-pair checks.</div></div><div class="content">${cluster.flagged ? `<div class="warn">Potential clustering detected.</div><div style="margin-top:12px">${cluster.repeated.map(([k, c]) => `<div class="small">Repeated pair: ${k.replace('__', ' / ')} · ${c} times</div>`).join('')}${cluster.dominant.map(([n, c]) => `<div class="small">Dominant reviewer: ${n} · ${c} signals</div>`).join('')}</div>` : `<div class="ok">No clustering flags right now.</div><div class="legend"><div class="legend-item"><span class="dot" style="background:var(--green)"></span> balanced reviewer spread</div><div class="legend-item"><span class="dot" style="background:var(--gold)"></span> clustering threshold not reached</div></div>`}</div></div>
        </div>
      </div>`;
  }

  function renderApp() {
    const sectionMap = {
      overview: overviewSection(),
      skills: skillsSection(),
      reviews: reviewsSection(),
      governance: governanceSection()
    };

    const personMeta = currentPersonMeta();
    app.innerHTML = `
      <div class="topbar"><div class="topbar-inner"><div class="topbar-left"><div><div class="brand-title">Credentials to Traces</div><div class="brand-sub">Decentralised Skill Validation Portal</div></div></div><div class="topbar-right"><button class="ghost-btn" id="resetBtn">Reset Demo</button><button class="ghost-btn" id="advanceWeek">Advance Week</button><button class="profile-trigger" id="profileMenuBtn" type="button" aria-label="Open profile menu"><span class="profile-trigger-avatar">${userInitials()}</span></button>${state.profileMenuOpen ? `<div class="profile-popover" id="profilePopover"><div class="profile-popover-name">${state.user.displayName}</div><div class="profile-popover-meta">${personMeta.designation || 'Specialist'}</div><div class="profile-popover-meta">${personMeta.company || 'Demo Company'}</div><button class="ghost-btn profile-logout-btn" id="logoutBtn">Log Out</button></div>` : ''}</div></div></div>
      ${navHtml()}
      <div class="shell">${sectionMap[state.section] || sectionMap.overview}</div>
      ${state.toast ? `<div class="toast">${state.toast}</div>` : ''}`;

    bindAppEvents();
  }

  function refreshFromData(data) {
    state.user = data.user;
    state.people = data.people;
    state.reviewableWorks = data.reviewableWorks || [];
    state.creditsBoard = data.creditsBoard || [];
  }

  function bindAppEvents() {
    document.querySelectorAll('[data-section]').forEach(el => el.onclick = () => { state.section = el.getAttribute('data-section'); render(); });
    document.querySelectorAll('[data-skill]').forEach(el => el.onclick = () => { state.selectedSkillId = el.getAttribute('data-skill'); render(); });
    document.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { state.mainTab = el.getAttribute('data-tab'); render(); });
    const addSkillBtn = document.getElementById('addSkillBtn');
    if (addSkillBtn) addSkillBtn.onclick = () => { state.showAddSkillInput = true; render(); };
    const cancelSkillBtn = document.getElementById('cancelSkillBtn');
    if (cancelSkillBtn) cancelSkillBtn.onclick = () => { state.showAddSkillInput = false; render(); };
    const saveSkillBtn = document.getElementById('saveSkillBtn');
    if (saveSkillBtn) {
      saveSkillBtn.onclick = async () => {
        try {
          const name = document.getElementById('newSkillName').value.trim();
          const data = await api(`/api/users/${encodeURIComponent(state.user.username)}/skills`, {
            method: 'POST', body: JSON.stringify({ name })
          });
          refreshFromData(data);
          state.selectedSkillId = data.user.skills[data.user.skills.length - 1]?.id || state.selectedSkillId;
          state.section = 'skills';
          state.mainTab = 'works';
          state.showAddSkillInput = false;
          notify(data.message || 'Skill added.');
        } catch (err) { notify(err.message); }
      };
    }
    document.querySelectorAll('[data-review-open]').forEach(el => el.onclick = () => {
      const key = el.getAttribute('data-review-open');
      state.selectedReviewItem = state.reviewableWorks.find(item => `${item.targetUsername}__${item.skillId}__${item.workId}` === key) || null;
      state.section = 'reviews';
      render();
    });
    const profileMenuBtn = document.getElementById('profileMenuBtn');
    if (profileMenuBtn) {
      profileMenuBtn.onclick = (e) => {
        e.stopPropagation();
        state.profileMenuOpen = !state.profileMenuOpen;
        render();
      };
    }
    const profilePopover = document.getElementById('profilePopover');
    if (profilePopover) {
      profilePopover.onclick = (e) => e.stopPropagation();
    }
    document.addEventListener('click', () => {
      if (state.profileMenuOpen) {
        state.profileMenuOpen = false;
        render();
      }
    }, { once: true });
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.onclick = () => { state.user = null; state.reviewableWorks = []; state.selectedReviewItem = null; state.creditsBoard = []; state.profileMenuOpen = false; state.showAddSkillInput = false; render(); };
    document.getElementById('resetBtn').onclick = async () => {
      await api('/api/reset', { method: 'POST' });
      const data = await api(`/api/users/${encodeURIComponent('Diya Mantri')}`);
      refreshFromData(data);
      state.selectedReviewItem = null;
      state.profileMenuOpen = false;
      state.showAddSkillInput = false;
      state.selectedSkillId = data.user.skills[0]?.id || null;
      state.section = 'overview';
      notify('Demo data reset.');
    };
    document.getElementById('advanceWeek').onclick = async () => {
      try {
        const data = await api(`/api/users/${encodeURIComponent(state.user.username)}/advance-week`, { method: 'POST' });
        refreshFromData(data);
        state.profileMenuOpen = false;
        state.showAddSkillInput = false;
        notify(data.message || 'Week advanced.');
      } catch (err) { notify(err.message); }
    };
    const postBtn = document.getElementById('postWorkBtn');
    if (postBtn) {
      postBtn.onclick = async () => {
        try {
          const type = document.getElementById('workType').value;
          const title = document.getElementById('workTitle').value.trim();
          const detail = document.getElementById('workDetail').value.trim();
          const projectLink = document.getElementById('workLink').value.trim();
          const data = await api(`/api/users/${encodeURIComponent(state.user.username)}/skills/${encodeURIComponent(selectedSkill().id)}/works`, {
            method: 'POST', body: JSON.stringify({ type, title, detail, projectLink })
          });
          refreshFromData(data);
          state.profileMenuOpen = false;
          state.showAddSkillInput = false;
          state.mainTab = 'works';
          notify(data.message || 'Work posted.');
        } catch (err) { notify(err.message); }
      };
    }
    const backBtn = document.getElementById('backToQueueBtn');
    if (backBtn) {
      backBtn.onclick = () => {
        state.selectedReviewItem = null;
        render();
      };
    }
    const signalBtn = document.getElementById('signalBtn');
    if (signalBtn) {
      signalBtn.onclick = async () => {
        try {
          if (!state.selectedReviewItem) throw new Error('Choose a project first.');
          const stance = Number(document.getElementById('stance').value);
          const item = state.selectedReviewItem;
          const data = await api(`/api/users/${encodeURIComponent(state.user.username)}/reviews`, {
            method: 'POST',
            body: JSON.stringify({
              targetUsername: item.targetUsername,
              skillId: item.skillId,
              workId: item.workId,
              stance
            })
          });
          refreshFromData(data);
          state.profileMenuOpen = false;
          state.selectedReviewItem = null;
          state.section = 'governance';
          notify(data.message || 'Review signal added.');
        } catch (err) { notify(err.message); }
      };
    }
  }

  function render() {
    if (!state.user) renderLogin();
    else renderApp();
  }

  render();
})();
