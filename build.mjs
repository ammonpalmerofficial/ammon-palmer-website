// Builds the website: fills src/template.html with the content folder and writes the result to dist/.
// No packages to install or update. Run with: node build.mjs
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync } from 'node:fs';

const load = name => { try { return JSON.parse(readFileSync(`content/${name}.json`, 'utf8')) ?? {}; } catch (e) { if (e.code === 'ENOENT') return {}; throw new Error(`content/${name}.json: ${e.message}`); } };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const list = v => (Array.isArray(v) ? v.filter(Boolean) : []);
const web = u => (/^https?:\/\//i.test(String(u ?? '').trim()) ? String(u).trim() : '');
const pct = v => { const n = Number(v); return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0; };
const crop = v => (pct(v) ? ` style="object-position:50% ${pct(v)}%"` : '');
const join = (...parts) => parts.map(p => String(p ?? '').trim()).filter(Boolean);

const profile = load('profile'), contact = load('contact'), heads = load('headshots'), pages = load('pages'), training = load('training'), resume = load('resume');
const name = profile.name || 'Ammon Palmer', firstName = name.split(' ')[0];
const schools = list(training.education).map(e => join(e.program, e.school)).filter(e => e.length);

// Text between *asterisks* becomes italic; a blank line starts a new paragraph
const prose = t => String(t ?? '').trim().split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\*([^*\n]+)\*/g, '<cite>$1</cite>').replace(/\n/g, '<br>')}</p>`).join('');

const icons = JSON.parse(readFileSync('src/icons.json', 'utf8'));
const socials = list(contact.socials).filter(s => web(s.url)).map(s => {
  const icon = icons[s.site];
  return `<a class="btn ${icon ? 'insta' : ''}" href="${esc(web(s.url))}" target="_blank" rel="noopener"${icon ? ` aria-label="${esc(name)} on ${esc(s.site)}"` : ''}>${icon || esc(s.label || s.site || 'Website')}</a>`;
}).join('');

const page = key => {
  const p = pages[key] ?? {};
  return {
    img: p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt || name)}"${crop(p.crop)}>` : '',
    details: [...list(p.details), ...schools.map(e => ({ label: 'Training', text: e.join(', ') }))].map(d => `<dt>${esc(d.label)}</dt><dd>${esc(d.text)}</dd>`).join(''),
  };
};

// Dates are plain YYYY-MM-DD text, so time zones can't shift them
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s ?? '')); return m && months[m[2] - 1] ? { y: +m[1], m: months[m[2] - 1], d: +m[3], iso: m[0] } : null; };
const span = (a, b) => (!b || a.iso === b.iso ? `${a.m} ${a.d}, ${a.y}` : a.y !== b.y ? `${a.m} ${a.d}, ${a.y} – ${b.m} ${b.d}, ${b.y}` : a.m !== b.m ? `${a.m} ${a.d} – ${b.m} ${b.d}, ${b.y}` : `${a.m} ${a.d}–${b.d}, ${b.y}`);
const gigs = list(load('performances').performances).map(g => ({ ...g, a: day(g.start), b: day(g.end) })).filter(g => g.show && g.a).sort((x, y) => x.a.iso.localeCompare(y.a.iso));
const upcoming = gigs.length ? `  <section class="band dark soonest"><div class="in"><h2>Upcoming</h2>${gigs.map(g => `<div class="gig" data-end="${(g.b ?? g.a).iso}"><time datetime="${g.a.iso}">${span(g.a, g.b)}</time><div><h3>${esc(g.show)}</h3><p>${esc(join(g.role && 'as ' + g.role, g.venue).join(', '))}</p></div>${web(g.tickets) ? `<a class="btn" href="${esc(web(g.tickets))}" target="_blank" rel="noopener">Tickets</a>` : ''}</div>`).join('')}</div></section>\n` : '';

const cover = heads.cover ?? {}, [vocal, dance, acting] = ['vocal', 'dance', 'acting'].map(page);
const titles = list(profile.titles), site = process.env.URL || '';
const siteData = {
  name, firstName,
  reel: list(load('videos').videos).filter(v => web(v.link)).map(v => ({ group: v.page, title: v.title || 'Video', src: web(v.link), poster: v.thumbnail || '' })),
  headshots: list(heads.photos).filter(p => p.image).map(p => ({ src: p.image, alt: p.alt || name, home: !!p.home, ...(pct(p.crop) ? { pos: pct(p.crop) + '%' } : {}) })),
  production: list(load('production').photos).filter(p => p.image).map(p => ({ src: p.image, show: p.show || '', role: p.role || '' })),
};

const fill = {
  pageTitle: esc(join(name, titles.join(', ')).join(' | ')),
  pageDescription: esc(`${name}: ${titles.join(', ')}. Resume, headshots, videos and contact details.`),
  ogImage: site && cover.image ? `<meta property="og:image" content="${esc(site + cover.image)}">` : '',
  name: esc(name), firstName: esc(firstName),
  coverSrc: esc(cover.image), coverAlt: esc(cover.alt || `Portrait of ${name}`), coverPos: crop(cover.crop),
  titles: titles.map(esc).join(' <span>•</span> '), bio: prose(profile.bio), status: esc(profile.status),
  vocalImg: vocal.img, vocalDetails: vocal.details, danceImg: dance.img, danceDetails: dance.details, actingImg: acting.img, actingDetails: acting.details,
  degrees: list(training.education).map(e => `<div class="degree"><h3>${esc(e.program)}</h3><p>${esc(e.school)}</p></div>`).join(''),
  skills: list(training.skills).map(s => `<div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join(''),
  email: esc(contact.email), socials, socialBlock: socials ? `<h3>Social Media</h3><div class="reach">${socials}</div>` : '',
  resumeDownload: resume.pdf ? `<a class="btn main" href="${esc(resume.pdf)}" target="_blank" rel="noopener">Download PDF</a>` : '',
  resumeLine: esc(join(profile.resume_title, profile.status).map(s => s.replace(/\.$/, '') + '.').join(' ')),
  credits: list(load('credits').credits).map(c => `<tr><td>${esc(c.production)}</td><td>${esc(c.role)}</td><td>${esc(c.company)}</td></tr>`).join(''),
  resumeTraining: schools.map(e => `<p>${esc(e.join(', '))}</p>`).join(''),
  upcoming, siteData: JSON.stringify(siteData, null, 2).replace(/</g, '\\u003c'),
};

const html = readFileSync('src/template.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in fill)) throw new Error(`Template asks for unknown value: ${k}`); return fill[k]; });
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('static', 'dist', { recursive: true });
writeFileSync('dist/index.html', html);
console.log(`Built dist/index.html: ${siteData.headshots.length} headshots, ${siteData.reel.length} videos, ${gigs.length} performances`);
