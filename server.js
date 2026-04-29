const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const LEVELS = { associate: 1, analyst: 2, specialist: 3, lead: 4, manager: 5 };
const BASE_ACTION_PTS = { 'practise session': 3, project: 6, collaboration: 4, competition: 5, implementation: 5, documentation: 3, review: 3 };

function weight(gap) {
  return gap <= 0 ? 1 : 1.35;
}

function seedDb() {
  return {
    users: [
      {
        username: 'Diya Mantri',
        password: 'demo123',
        displayName: 'Diya Mantri',
        userLevel: 'specialist',
        week: 8,
        reviewCredits: 5,
        skills: [
          {
            id: 's1', name: 'Visual Communication', score: 64, lastActive: 8,
            history: [{ w: 1, s: 18 }, { w: 3, s: 29 }, { w: 5, s: 41 }, { w: 7, s: 55 }, { w: 8, s: 64 }],
            works: [
              {
                id: 'w1', type: 'project', title: 'Quarterly campaign deck redesign',
                detail: 'Reworked visual hierarchy and stakeholder presentation flow for the Q2 campaign review.', week: 5,
                validations: [
                  { id: 'v1', by: 'Akshay Singh', levelGap: 0, stance: 1, credits: 1 },
                  { id: 'v2', by: 'Naina Kapoor', levelGap: 1, stance: 1, credits: 1 }
                ]
              },
              {
                id: 'w2', type: 'review', title: 'Design review memo',
                detail: 'Published structured review notes for the onboarding flow refresh.', week: 8,
                validations: [{ id: 'v3', by: 'Akshay Singh', levelGap: 0, stance: -1, credits: 1 }]
              }
            ]
          },
          {
            id: 's2', name: 'Systems Thinking', score: 48, lastActive: 7,
            history: [{ w: 2, s: 16 }, { w: 4, s: 27 }, { w: 6, s: 38 }, { w: 7, s: 48 }],
            works: [
              {
                id: 'w3', type: 'collaboration', title: 'Process mapping sprint',
                detail: 'Mapped cross-team dependencies across design, content and analytics for release planning.', week: 6,
                validations: [{ id: 'v4', by: 'Ishita Rao', levelGap: 1, stance: 1, credits: 1 }]
              }
            ]
          },
          {
            id: 's3', name: 'Research Methods', score: 31, lastActive: 4,
            history: [{ w: 1, s: 12 }, { w: 2, s: 18 }, { w: 4, s: 31 }],
            works: [
              {
                id: 'w4', type: 'documentation', title: 'User interview synthesis',
                detail: 'Structured findings from 12 interviews into a tagged evidence archive.', week: 4,
                validations: [{ id: 'v5', by: 'Naina Kapoor', levelGap: 1, stance: 1, credits: 1 }]
              }
            ]
          }
        ],
        audit: [
          { week: 5, type: 'action', skill: 'Visual Communication', detail: 'Posted work: Quarterly campaign deck redesign', pts: 6 },
          { week: 5, type: 'validation', skill: 'Visual Communication', detail: 'Akshay Singh validated the work as an equal-level reviewer.', pts: 3 },
          { week: 5, type: 'validation', skill: 'Visual Communication', detail: 'Naina Kapoor validated the work from one level above.', pts: 4 },
          { week: 6, type: 'action', skill: 'Systems Thinking', detail: 'Posted work: Process mapping sprint', pts: 4 },
          { week: 6, type: 'validation', skill: 'Systems Thinking', detail: 'Ishita Rao validated the work from one level above.', pts: 4 },
          { week: 4, type: 'action', skill: 'Research Methods', detail: 'Posted work: User interview synthesis', pts: 3 },
          { week: 4, type: 'validation', skill: 'Research Methods', detail: 'Naina Kapoor validated the work from one level above.', pts: 4 },
          { week: 8, type: 'action', skill: 'Visual Communication', detail: 'Posted work: Design review memo', pts: 3 },
          { week: 8, type: 'contest', skill: 'Visual Communication', detail: 'Akshay Singh contested the work: Design review memo', pts: -3 }
        ]
      },
      {
        username: 'Akshay Singh',
        password: 'demo123',
        displayName: 'Akshay Singh',
        userLevel: 'specialist',
        week: 8,
        reviewCredits: 5,
        skills: [
          {
            id: 's1', name: 'Visual Communication', score: 52, lastActive: 8,
            history: [{ w: 2, s: 16 }, { w: 4, s: 28 }, { w: 6, s: 39 }, { w: 8, s: 52 }],
            works: [
              {
                id: 'aw1', type: 'project', title: 'Sales dashboard storyboarding',
                detail: 'Built the narrative structure and visual hierarchy for the monthly sales insights deck.', week: 8,
                validations: [{ id: 'av1', by: 'Diya Mantri', levelGap: 0, stance: 1, credits: 1 }]
              }
            ]
          },
          {
            id: 's2', name: 'Systems Thinking', score: 44, lastActive: 7,
            history: [{ w: 1, s: 14 }, { w: 3, s: 24 }, { w: 5, s: 33 }, { w: 7, s: 44 }],
            works: [
              {
                id: 'aw2', type: 'implementation', title: 'Ops workflow cleanup',
                detail: 'Reduced handoff friction between reporting and operations by redesigning the weekly workflow.', week: 7,
                validations: []
              }
            ]
          },
          {
            id: 's3', name: 'Research Methods', score: 36, lastActive: 6,
            history: [{ w: 2, s: 12 }, { w: 4, s: 23 }, { w: 6, s: 36 }],
            works: [
              {
                id: 'aw3', type: 'documentation', title: 'Competitor insight brief',
                detail: 'Compiled secondary research and structured competitor signals into a short evidence brief.', week: 6,
                validations: [{ id: 'av2', by: 'Naina Kapoor', levelGap: 1, stance: 1, credits: 1 }]
              }
            ]
          }
        ],
        audit: [
          { week: 7, type: 'action', skill: 'Systems Thinking', detail: 'Posted work: Ops workflow cleanup', pts: 5 },
          { week: 8, type: 'action', skill: 'Visual Communication', detail: 'Posted work: Sales dashboard storyboarding', pts: 6 },
          { week: 8, type: 'validation', skill: 'Visual Communication', detail: 'Diya Mantri validated the work as an equal-level reviewer.', pts: 3 },
          { week: 6, type: 'action', skill: 'Research Methods', detail: 'Posted work: Competitor insight brief', pts: 3 },
          { week: 6, type: 'validation', skill: 'Research Methods', detail: 'Naina Kapoor validated the work from one level above.', pts: 4 }
        ]
      },
      {
        username: 'Naina Kapoor',
        password: 'demo123',
        displayName: 'Naina Kapoor',
        userLevel: 'lead',
        week: 8,
        reviewCredits: 6,
        skills: [
          {
            id: 's1', name: 'Visual Communication', score: 71, lastActive: 8,
            history: [{ w: 2, s: 34 }, { w: 4, s: 46 }, { w: 6, s: 59 }, { w: 8, s: 71 }],
            works: [{ id: 'n1', type: 'project', title: 'Leadership townhall narrative', detail: 'Shaped the story arc and speaking visuals for the quarterly leadership townhall.', week: 8, validations: [] }]
          },
          {
            id: 's2', name: 'Systems Thinking', score: 62, lastActive: 7,
            history: [{ w: 1, s: 28 }, { w: 3, s: 38 }, { w: 5, s: 49 }, { w: 7, s: 62 }],
            works: [{ id: 'n2', type: 'implementation', title: 'Cross-team review loop', detail: 'Set up a lightweight review loop between design, analytics and stakeholder teams.', week: 7, validations: [] }]
          }
        ],
        audit: [{ week: 8, type: 'action', skill: 'Visual Communication', detail: 'Posted work: Leadership townhall narrative', pts: 6 }]
      },
      {
        username: 'Ishita Rao',
        password: 'demo123',
        displayName: 'Ishita Rao',
        userLevel: 'lead',
        week: 8,
        reviewCredits: 4,
        skills: [
          {
            id: 's1', name: 'Research Methods', score: 58, lastActive: 8,
            history: [{ w: 2, s: 24 }, { w: 4, s: 37 }, { w: 6, s: 48 }, { w: 8, s: 58 }],
            works: [{ id: 'i1', type: 'documentation', title: 'Voice-of-user synthesis pack', detail: 'Condensed interviews, support themes and survey responses into a single research pack.', week: 8, validations: [] }]
          },
          {
            id: 's2', name: 'Systems Thinking', score: 54, lastActive: 6,
            history: [{ w: 1, s: 21 }, { w: 3, s: 31 }, { w: 5, s: 43 }, { w: 6, s: 54 }],
            works: [{ id: 'i2', type: 'collaboration', title: 'Dependency escalation map', detail: 'Mapped blockers and escalation paths across release dependencies.', week: 6, validations: [] }]
          }
        ],
        audit: [{ week: 8, type: 'action', skill: 'Research Methods', detail: 'Posted work: Voice-of-user synthesis pack', pts: 3 }]
      },
      {
        username: 'Aarav Shah',
        password: 'demo123',
        displayName: 'Aarav Shah',
        userLevel: 'specialist',
        week: 8,
        reviewCredits: 4,
        skills: [
          {
            id: 's1', name: 'Visual Communication', score: 49, lastActive: 8,
            history: [{ w: 1, s: 17 }, { w: 3, s: 26 }, { w: 5, s: 37 }, { w: 8, s: 49 }],
            works: [{ id: 'a1', type: 'project', title: 'Client recap deck refresh', detail: 'Refined page hierarchy, page balance and takeaway framing in the client recap deck.', week: 8, validations: [] }]
          }
        ],
        audit: [{ week: 8, type: 'action', skill: 'Visual Communication', detail: 'Posted work: Client recap deck refresh', pts: 6 }]
      },
      {
        username: 'Rohan Mehta',
        password: 'demo123',
        displayName: 'Rohan Mehta',
        userLevel: 'associate',
        week: 8,
        reviewCredits: 3,
        skills: [
          {
            id: 's1', name: 'Systems Thinking', score: 38, lastActive: 8,
            history: [{ w: 2, s: 15 }, { w: 4, s: 23 }, { w: 6, s: 31 }, { w: 8, s: 38 }],
            works: [{ id: 'r1', type: 'implementation', title: 'Weekly handoff checklist', detail: 'Created a simple checklist to reduce missed handoff steps across recurring workflows.', week: 8, validations: [] }]
          }
        ],
        audit: [{ week: 8, type: 'action', skill: 'Systems Thinking', detail: 'Posted work: Weekly handoff checklist', pts: 5 }]
      },
      {
        username: 'Kabir Jain',
        password: 'demo123',
        displayName: 'Kabir Jain',
        userLevel: 'manager',
        week: 8,
        reviewCredits: 7,
        skills: [
          {
            id: 's1', name: 'Systems Thinking', score: 77, lastActive: 8,
            history: [{ w: 2, s: 35 }, { w: 4, s: 49 }, { w: 6, s: 63 }, { w: 8, s: 77 }],
            works: [{ id: 'k1', type: 'project', title: 'Operating model redesign note', detail: 'Documented a new operating model and decision flow for a wider reporting structure.', week: 8, validations: [] }]
          }
        ],
        audit: [{ week: 8, type: 'action', skill: 'Systems Thinking', detail: 'Posted work: Operating model redesign note', pts: 6 }]
      }
    ],
    people: [
      { name: 'Aarav Shah', level: 'specialist', designation: 'Product Designer', company: 'Northstar Labs' },
      { name: 'Naina Kapoor', level: 'lead', designation: 'Design Lead', company: 'Northstar Labs' },
      { name: 'Rohan Mehta', level: 'associate', designation: 'Operations Associate', company: 'Cinder Analytics' },
      { name: 'Ishita Rao', level: 'lead', designation: 'Research Lead', company: 'Meridian Research' },
      { name: 'Kabir Jain', level: 'manager', designation: 'Strategy Manager', company: 'Meridian Research' },
      { name: 'Diya Mantri', level: 'specialist', designation: 'Experience Strategist', company: 'Northstar Labs' },
      { name: 'Akshay Singh', level: 'specialist', designation: 'Insights Specialist', company: 'Cinder Analytics' }
    ]
  };
}

function getCreditsBoard(db, currentUsername) {
  const currentUser = currentUsername ? findUser(db, currentUsername) : null;
  return db.people
    .filter(person => {
      if (!currentUser) return true;
      if (person.name === currentUser.username) return false;
      const targetUser = findUser(db, person.name);
      if (!targetUser) return false;
      const gap = LEVELS[targetUser.userLevel] - LEVELS[currentUser.userLevel];
      return gap === 0 || gap === 1;
    })
    .map(person => {
      const linkedUser = db.users.find(u => u.username === person.name);
      const relation = currentUser
        ? (LEVELS[person.level] - LEVELS[currentUser.userLevel] === 0 ? 'Peer' : 'Immediate senior')
        : (person.level || 'reviewer');
      return {
        name: person.name,
        level: person.level,
        designation: person.designation || 'Team Member',
        company: person.company || 'Demo Company',
        relation,
        credits: linkedUser ? (linkedUser.reviewCredits || 0) : 0,
        isCurrentUser: currentUser ? person.name === currentUser.username : false
      };
    })
    .sort((a, b) => {
      const rank = { 'Immediate senior': 0, 'Peer': 1 };
      const ra = rank[a.relation] ?? 2;
      const rb = rank[b.relation] ?? 2;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify(seedDb(), null, 2), 'utf8');
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

function findUser(db, username) {
  return db.users.find(u => u.username.toLowerCase() === String(username || '').toLowerCase());
}

function getReviewableWorks(db, currentUsername) {
  const currentUser = findUser(db, currentUsername);
  if (!currentUser) return [];
  return db.users
    .filter(u => u.username !== currentUser.username)
    .flatMap(user => user.skills.flatMap(skill => {
      const gap = LEVELS[currentUser.userLevel] - LEVELS[user.userLevel];
      if (!(gap === 0 || gap === 1)) return [];
      const personMeta = db.people.find(p => p.name === user.username) || {};
      return skill.works
        .filter(work => !work.validations.some(v => v.by === currentUser.username))
        .map(work => ({
          targetUsername: user.username,
          targetDisplayName: user.displayName,
          targetLevel: user.userLevel,
          targetDesignation: personMeta.designation || 'Team Member',
          targetCompany: personMeta.company || 'Demo Company',
          skillId: skill.id,
          skillName: skill.name,
          workId: work.id,
          workTitle: work.title,
          workDetail: work.detail.length > 140 ? work.detail : `${work.detail} This submission includes documented deliverables, reviewable execution detail, and enough context for a peer or senior to assess the quality of the work in a realistic demo flow.`,
          workType: work.type,
          week: work.week,
          validationCount: Array.isArray(work.validations) ? work.validations.length : 0,
          projectLink: work.projectLink || `https://demo.credentials-to-traces.local/projects/${encodeURIComponent(user.username)}/${encodeURIComponent(work.id)}`,
          contextNote: `Submitted under ${skill.name} by ${user.displayName} for cross-profile verification.`,
          relevantEvidence: work.type === 'project' ? 'Deck, notes and rollout summary attached.' : work.type === 'implementation' ? 'Workflow change, process note and before/after logic included.' : work.type === 'collaboration' ? 'Stakeholder coordination summary and shared outputs included.' : 'Structured write-up and source notes attached.'
        }));
    }));
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const db = readDb();
  const user = findUser(db, username);
  if (!user) return res.status(401).json({ error: 'User not found.' });
  if (user.password !== password) return res.status(401).json({ error: 'Incorrect password.' });
  res.json({ user: sanitizeUser(user), people: db.people, reviewableWorks: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username) });
});

app.get('/api/bootstrap', (_req, res) => {
  const db = readDb();
  res.json({ demoUsers: ['Diya Mantri', 'Akshay Singh'], people: db.people, creditsBoard: getCreditsBoard(db, null) });
});

app.get('/api/users/:username', (req, res) => {
  const db = readDb();
  const user = findUser(db, req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: sanitizeUser(user), people: db.people, reviewableWorks: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username) });
});

app.get('/api/users/:username/reviewable-works', (req, res) => {
  const db = readDb();
  const user = findUser(db, req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ items: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username) });
});

app.post('/api/users/:username/advance-week', (req, res) => {
  const db = readDb();
  const user = findUser(db, req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  user.week += 1;
  user.skills = user.skills.map(skill => {
    const idle = user.week - skill.lastActive;
    if (idle < 2) {
      skill.history.push({ w: user.week, s: skill.score });
      return skill;
    }
    const nextScore = Math.max(0, Math.round(skill.score * 0.97));
    if (nextScore !== skill.score) {
      user.audit.push({
        week: user.week,
        type: 'decay',
        skill: skill.name,
        detail: `Idle ${idle} weeks. Score moved from ${skill.score} to ${nextScore}.`,
        pts: nextScore - skill.score
      });
      skill.score = nextScore;
    }
    skill.history.push({ w: user.week, s: skill.score });
    return skill;
  });

  writeDb(db);
  res.json({ user: sanitizeUser(user), people: db.people, reviewableWorks: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username), message: 'Week advanced.' });
});


app.post('/api/users/:username/skills', (req, res) => {
  const { name } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Skill name is required.' });
  const skillName = String(name).trim();
  const db = readDb();
  const user = findUser(db, req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  if (user.skills.some(s => s.name.toLowerCase() === skillName.toLowerCase())) {
    return res.status(400).json({ error: 'That skill already exists.' });
  }

  const skill = {
    id: `s${Date.now()}`,
    name: skillName,
    score: 0,
    lastActive: user.week,
    history: [{ w: user.week, s: 0 }],
    works: []
  };
  user.skills.push(skill);
  writeDb(db);
  res.json({ user: sanitizeUser(user), people: db.people, reviewableWorks: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username), message: 'Skill added.' });
});

app.post('/api/users/:username/skills/:skillId/works', (req, res) => {
  const { type, title, detail, projectLink } = req.body || {};
  if (!title || !detail) return res.status(400).json({ error: 'Title and detail are required.' });
  const db = readDb();
  const user = findUser(db, req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const skill = user.skills.find(s => s.id === req.params.skillId);
  if (!skill) return res.status(404).json({ error: 'Skill not found.' });

  const pts = BASE_ACTION_PTS[type] || 3;
  const newScore = Math.min(100, skill.score + pts);
  const work = { id: `w${Date.now()}`, type, title, detail, projectLink: projectLink || '', week: user.week, validations: [] };
  skill.works.push(work);
  skill.lastActive = user.week;
  skill.score = newScore;
  skill.history.push({ w: user.week, s: newScore });
  user.audit.push({ week: user.week, type: 'action', skill: skill.name, detail: `Posted work: ${title}`, pts });

  writeDb(db);
  res.json({ user: sanitizeUser(user), people: db.people, reviewableWorks: getReviewableWorks(db, user.username), creditsBoard: getCreditsBoard(db, user.username), message: 'Work posted.' });
});

app.post('/api/users/:username/reviews', (req, res) => {
  const { targetUsername, skillId, workId, stance } = req.body || {};
  const numericStance = Number(stance);
  if (!targetUsername || !skillId || !workId || ![1, -1].includes(numericStance)) {
    return res.status(400).json({ error: 'Valid targetUsername, skillId, workId, and stance are required.' });
  }

  const db = readDb();
  const reviewer = findUser(db, req.params.username);
  if (!reviewer) return res.status(404).json({ error: 'Reviewer not found.' });
  const targetUser = findUser(db, targetUsername);
  if (!targetUser) return res.status(404).json({ error: 'Target user not found.' });
  if (reviewer.username === targetUser.username) return res.status(400).json({ error: 'You cannot review your own work.' });

  const gap = LEVELS[reviewer.userLevel] - LEVELS[targetUser.userLevel];
  if (!(gap === 0 || gap === 1)) return res.status(400).json({ error: 'Only equal-level or immediate-senior reviews are allowed.' });
  if ((reviewer.reviewCredits || 0) < 1) return res.status(400).json({ error: 'No review credits left.' });

  const skill = targetUser.skills.find(s => s.id === skillId);
  if (!skill) return res.status(404).json({ error: 'Skill not found.' });
  const work = skill.works.find(w => w.id === workId);
  if (!work) return res.status(404).json({ error: 'Work not found.' });
  if (work.validations.some(v => v.by === reviewer.username)) return res.status(400).json({ error: 'You already reviewed this work.' });

  const pts = Math.round(3 * weight(gap)) * numericStance;
  work.validations.push({ id: `v${Date.now()}`, by: reviewer.username, levelGap: gap, stance: numericStance, credits: 1 });
  reviewer.reviewCredits -= 1;
  skill.score = Math.max(0, Math.min(100, skill.score + pts));
  skill.history.push({ w: targetUser.week, s: skill.score });
  targetUser.audit.push({
    week: targetUser.week,
    type: numericStance > 0 ? 'validation' : 'contest',
    skill: skill.name,
    detail: `${reviewer.username} ${numericStance > 0 ? 'validated' : 'contested'} the work: ${work.title}`,
    pts
  });

  writeDb(db);
  res.json({
    user: sanitizeUser(reviewer),
    people: db.people,
    reviewableWorks: getReviewableWorks(db, reviewer.username),
    creditsBoard: getCreditsBoard(db, reviewer.username),
    reviewedUser: sanitizeUser(targetUser),
    message: 'Review signal added.'
  });
});

app.post('/api/reset', (_req, res) => {
  const db = seedDb();
  writeDb(db);
  res.json({ ok: true });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

ensureDb();
app.listen(PORT, () => {
  console.log(`Credentials to Traces server running on http://localhost:${PORT}`);
});
