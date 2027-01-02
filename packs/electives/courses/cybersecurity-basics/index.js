// Course: Cybersecurity Basics (packs/electives/courses/cybersecurity-basics).
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or any required assessment.
//
// Flashcard/quiz style, like every other course in this repo except typing-
// basics (see that course's header for why typing is built differently).
//
// Warren County Public Schools' own published 2026-27 High School Program of
// Studies (wcpsva.org/programofstudies, fetched live, not assumed from
// memory) lists "Fundamentals of Cybersecurity" (course code 6302C, 1
// credit, grades 9-12) under Business and Information Technology, the same
// department as this pack's Typing / Keyboarding Basics. That course's own
// description ("securing personal, organizational, and national
// information... principles of cybersecurity... threats and protective
// measures") grounds this course's `cyber-wcps-source` item; every other
// item is a general, uncontroversial cybersecurity fundamental (strong
// passwords, multi-factor authentication, phishing, malware types,
// software updates, public Wi-Fi risk, social engineering, backups,
// privacy settings) that any introductory cybersecurity class covers,
// cross-checked against CISA's published consumer guidance. See
// docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'cyber-strong-password', label: 'Strong, unique passwords',
    text: 'A strong password is long, uses a mix of characters, and is not reused across accounts -- reusing one password means a single leaked site can open every other account that shares it.',
    question: 'Why is reusing the same password across many accounts risky?',
    options: ['One leaked site can open every other account sharing it', 'It makes the password easier to remember', 'Websites forbid reused passwords', 'It slows down login on purpose'], correct: 0,
    detail: 'If one site\u2019s password database leaks, attackers try that same password on other sites -- a practice called credential stuffing -- so reuse turns one breach into many.' },

  { id: 'cyber-mfa', label: 'Multi-factor authentication (MFA)',
    text: 'Multi-factor authentication requires a second proof beyond your password -- a code texted or generated on your phone, a fingerprint, a hardware key -- so a stolen password alone is not enough to log in.',
    question: 'What is the main benefit of turning on multi-factor authentication?',
    options: ['A stolen password alone is not enough to log in', 'It makes your password shorter', 'It removes the need for a password entirely', 'It only matters for banking websites'], correct: 0,
    detail: 'MFA adds a second proof of identity (a code, a fingerprint, a hardware key) so that knowing the password alone does not let an attacker in.' },

  { id: 'cyber-phishing', label: 'Phishing',
    text: 'Phishing is a fake message -- an email, text or call -- that pretends to be from someone trustworthy (a bank, a boss, a delivery company) to trick you into clicking a link, giving up a password, or sending money.',
    question: 'An urgent email claiming to be from your bank, asking you to click a link and "verify" your password immediately, is an example of what?',
    options: ['Phishing', 'A firewall alert', 'Two-factor authentication', 'A software update'], correct: 0,
    detail: 'Phishing messages impersonate a trusted sender and create urgency to get you to click a link or hand over credentials before you think it through.' },

  { id: 'cyber-malware-types', label: 'Malware: viruses, ransomware, spyware',
    text: 'Malware is malicious software; common types include viruses (spread by attaching to files), ransomware (locks your files and demands payment), and spyware (secretly monitors what you do).',
    question: 'Malicious software that locks up your files and demands payment to unlock them is called what?',
    options: ['Ransomware', 'A firewall', 'A VPN', 'A cookie'], correct: 0,
    detail: 'Ransomware encrypts or locks a victim\u2019s files and demands payment for the key to unlock them -- a virus spreads by attaching to files, and spyware secretly monitors activity.' },

  { id: 'cyber-updates', label: 'Software updates patch security holes',
    text: 'Software updates often fix security vulnerabilities that attackers already know how to exploit -- putting off an update leaves those known holes open on your device.',
    question: 'Why do security experts recommend installing software updates promptly?',
    options: ['Updates often fix known security vulnerabilities', 'Updates always add new features you asked for', 'Updates are required by law within 24 hours', 'Updates only matter on work computers, not personal ones'], correct: 0,
    detail: 'Many updates exist specifically to patch security holes that attackers already know about -- delaying them leaves a device exposed to a known, fixable weakness.' },

  { id: 'cyber-public-wifi', label: 'Public Wi-Fi risk',
    text: 'Open public Wi-Fi (a coffee shop, an airport) is often unencrypted, so traffic on it can potentially be intercepted by someone else on the same network -- sensitive logins are safer over a trusted connection or a VPN.',
    question: 'What is the main security concern with using an open public Wi-Fi network for something sensitive, like online banking?',
    options: ['Traffic can potentially be intercepted by others on the same network', 'It is always slower than home internet', 'It costs money to use, unlike home internet', 'It only works with certain phone brands'], correct: 0,
    detail: 'Open public Wi-Fi is often unencrypted, so other users on the same network can potentially intercept unprotected traffic -- a VPN or a trusted, secured connection is safer for sensitive logins.' },

  { id: 'cyber-social-engineering', label: 'Social engineering',
    text: 'Social engineering manipulates people -- not computers -- into breaking normal security procedures: pretending to be IT support on the phone, tailgating through a locked door, or pressuring someone to bypass a rule "just this once."',
    question: 'A caller pretending to be "IT support," asking an employee to read their password over the phone, is an example of what kind of attack?',
    options: ['Social engineering', 'A firewall breach', 'A brute-force attack', 'A denial-of-service attack'], correct: 0,
    detail: 'Social engineering targets people, not machines -- impersonating a trusted role (like IT support) to talk someone into handing over access or information.' },

  { id: 'cyber-backups', label: 'Backups protect against ransomware and loss',
    text: 'A backup is a separate saved copy of your files, ideally kept offline or in a different account, so that ransomware, theft, or hardware failure on the original device does not mean the files are gone for good.',
    question: 'Why do security experts recommend keeping a separate backup of important files?',
    options: ['So ransomware, theft or hardware failure does not mean the files are gone for good', 'So files load faster on your main device', 'Because backups remove the need for passwords', 'Because backups are required before any software update'], correct: 0,
    detail: 'A separate backup means that even if the original device is locked by ransomware, stolen, or fails, the files still exist somewhere else.' },

  { id: 'cyber-privacy-settings', label: 'Reviewing app and account privacy settings',
    text: 'Apps and online accounts often default to sharing more information or access than necessary; reviewing privacy and permission settings (location, contacts, camera) limits what an app can see or do.',
    question: 'What is a good security habit when installing a new app?',
    options: ['Review what permissions (location, contacts, camera) it actually needs', 'Grant every permission it asks for immediately', 'Never update the app after installing it', 'Assume the app store already checked its privacy settings for you'], correct: 0,
    detail: 'Reviewing and limiting an app\u2019s permissions to what it genuinely needs reduces what it can access or share, even if the app itself turns out to be untrustworthy.' },

  { id: 'cyber-wcps-source', label: 'Where WCPS itself teaches this',
    text: 'Warren County Public Schools\u2019 own published Program of Studies lists "Fundamentals of Cybersecurity" (course 6302C) as a grades 9-12 Business and Information Technology course whose own description says it covers "the principles of cybersecurity," "emerging technologies," and "threats and protective measures."',
    question: 'In Warren County Public Schools\u2019 own published Program of Studies, which department offers "Fundamentals of Cybersecurity" as a named course?',
    options: ['Business and Information Technology', 'Health and Medical Science', 'World Languages', 'Theatre'], correct: 0,
    detail: 'WCPS\u2019s own course catalog places Fundamentals of Cybersecurity (6302C) under Business and Information Technology, the same department as Computer Information Systems.' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function factPrompt(item, rng) {
  const order = shuffle(item.options.map((_, i) => i), rng);
  const options = order.map((i) => ({ label: item.options[i] }));
  const right = order.indexOf(item.correct);
  return {
    items: [item.id], label: item.label, topic: 'Cybersecurity',
    question: item.question, hint: 'Press 1-4.',
    scene: { kind: item.id }, answer: { type: 'choose', options },
    text: item.options[item.correct], solution: right,
    check: (i) => ({ correct: i === right, expected: right, detail: item.detail })
  };
}
function makePrompt(item, rng) { return factPrompt(item, rng); }

const SVG = 'http://www.w3.org/2000/svg';
function el(name, attrs = {}) {
  const n = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}
// A plain shield badge: decorative only, no text on it (so it never leaks the answer).
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A shield badge' });
  svg.append(el('path', { d: 'M60 14 L96 28 V58 C96 84 80 98 60 106 C40 98 24 84 24 58 V28 Z', fill: '#2fae6a', stroke: '#114a2a', 'stroke-width': 4 }));
  svg.append(el('path', { d: 'M44 60 l12 12 l20 -26', stroke: '#eafff2', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  container.append(svg);
}

export default {
  id: 'cybersecurity-basics',
  kind: 'visual',
  title: 'Cybersecurity Basics',
  summary: 'Strong passwords, multi-factor authentication, phishing, malware types, software updates, public Wi-Fi risk, social engineering, backups and privacy settings -- the fundamentals behind Warren County Public Schools\u2019 own Fundamentals of Cybersecurity course.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Cybersecurity', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.id.replace('cyber-', '').slice(0, 2).toUpperCase(), small: item.label }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { kind: item.id }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Warren County Public Schools, 2026-27 Program of Studies (High School): Fundamentals of Cybersecurity course description (6302C)', url: 'https://www.wcpsva.org/programofstudies' },
    { title: 'CISA (Cybersecurity and Infrastructure Security Agency), published consumer cybersecurity guidance (passwords, MFA, phishing, updates)', url: 'https://www.cisa.gov/secure-our-world' }
  ]
};
