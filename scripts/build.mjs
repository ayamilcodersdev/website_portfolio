import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const file = path => new URL('../' + path, import.meta.url);
const { categories, planned } = JSON.parse(readFileSync(file('configuration/repositories.json')));
const html = file('index.html');
let page = readFileSync(html, 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const themes = {
  sports_websites: ['fitness', 'power'],
  real_estate_websites: ['estate', 'city'],
  pharmacy_websites: ['health', 'cross'],
  school_websites: ['school', 'book']
};
const cards = [];
const ids = new Set();
const ordered = Object.keys(themes).map(key => categories.find(c => c.repository === key));
if (ordered.length !== categories.length || ordered.some(c => !c)) throw Error('Check the category artwork themes.');
for (let i = 0; i < Math.max(...ordered.map(c => c.projects.length)); i++) {
  for (const {category, repository, projects, gallery} of ordered) {
    if (!projects[i]) continue;
    const {name, folder, preview, description} = projects[i];
    if (!/^[a-z0-9_-]+$/.test(folder) || ids.has(folder) || !existsSync(file('assets/covers/' + folder + '.webp'))) {
      throw Error('Missing artwork or invalid ID for ' + folder);
    }
    ids.add(folder);
    if (gallery !== 'https://ayamilcodersdev.github.io/' + repository + '/' || preview !== gallery + folder + '/') throw Error('Check ' + preview);
    const [theme, mark] = themes[repository];
    const label = escape(name);
    let type = escape(name.replace(/^M\/S /, ''));
    if (folder === 'rehmani_power_gym') type = 'Rehmani<br><em>Power Gym</em>';
    if (folder === 'zargham_real_estate') type = 'Zargham<small>Real Estate</small>';
    if (folder === 'al_sharif_pharmacy') type = 'Al-Sharif<br>Pharmacy';
    const style = i === 0 ? 'signature' : ['center', 'left', 'compact'][i % 3];
    cards.push(`<article class="project" data-id="${folder}" data-gallery="${gallery}" data-description="${escape(description)}">
          <div class="cover ${theme} ${style}" aria-hidden="true">
            <img loading="${cards.length < 3 ? 'eager' : 'lazy'}" src="assets/covers/${folder}.webp" alt="">
            <div class="identity">${icon(mark)}<span>${type}</span></div>
          </div>
          <div class="caption">
            <h3><a class="title" href="${preview}" target="_blank" rel="noopener">${label}</a></h3>
            <span class="category">${escape(category)}</span>
          </div>
          <button class="bookmark round" hidden aria-pressed="false" title="Save project" aria-label="Save ${label}">${icon('save')}</button>
          <a class="live" href="${preview}" target="_blank" rel="noopener" aria-label="Open ${label} live website" title="Open live website">Live ${icon('arrow')}</a>
        </article>`);
  }
}
function fill(name, content) {
  const start = '<!-- ' + name + ':start -->';
  const end = '<!-- ' + name + ':end -->';
  const left = page.indexOf(start), right = page.indexOf(end);
  if (left < 0 || right < left) throw Error('Missing ' + name + ' markers');
  page = page.slice(0, left + start.length) + '\n        ' + content.join('\n        ') + '\n        ' + page.slice(right);
}
fill('projects', cards);
fill('planned', planned.map(item => '<li>' + escape(item) + '</li>'));
if (process.argv.includes('--check')) {
  if (readFileSync(html,'utf8') !== page) throw Error('Run node scripts/build.mjs to update index.html');
} else writeFileSync(html, page);
