// Fabrique un fichier autonome. Seul un export privé explicite ajoute les légendes.
const fs = require('node:fs'), path = require('node:path');
const data = require('../docs/ressources-musicales.json');
const [dest, option, file] = process.argv.slice(2);
if (!dest || !/\.html$/i.test(dest) || (option && !(option === '--prive' && file))) {
  throw Error('node outils/ressources.cjs sortie.html [--prive legendes.json]');
}
const caption = {};
if (file) {
  const root = fs.realpathSync(path.resolve(__dirname, '..'));
  const dir = fs.realpathSync(path.dirname(path.resolve(dest)));
  if (dir === root || dir.startsWith(root+path.sep)) throw Error('Placer les légendes privées hors du dépôt.');
  const notes = JSON.parse(fs.readFileSync(file, 'utf8'));
  for(const row of data.fiches.filter(x=>x.id.startsWith('DL'))) {
    if(notes[row.id]?.url !== row.url || !notes[row.id]?.legende) throw Error('Légende manquante ou décalée '+row.id);
    caption[row.id] = notes[row.id].legende;
  }
}
function reader(db, caption) {
  const $ = id => document.getElementById(id);
  const el = (tag, content, cls) => {
    const node = document.createElement(tag);
    if(content) node.textContent = content;
    if(cls) node.className = cls;
    return node;
  };
  const normal = x => x.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const list = db.fiches;
  const sources = new Set(list.map(r=>r.source));
  const selected = new Set();
  const states = {jouee:'Jouée depuis le 16 décembre',presente:'Déjà dans le moteur',repere:'Repère de lecture',ecartee:'Écartée'};
  for(const [key,label] of Object.entries(states)) $('state').add(new Option(label+' · '+list.filter(r=>r.emploi.etat===key).length,key));
  const texts = new Map(list.map(r=>[r.id, normal([r.id,r.titre,r.type,r.source,r.piste,r.mesure,r.emploi.note,...(r.emploi.par||[]),...r.tags,caption[r.id]].join(' '))]));
  const priv = !!Object.keys(caption).length;
  $('kind').textContent = priv ? 'Édition privée · légendes incluses' : 'Édition de travail · notices seules';
  $('count').textContent = list.length+' fiches';
  $('about').textContent = db.portee+' '+db.visibles+' liens Instagram distincts relevés sur '+db.compteur+' annoncés, dont deux publications avec la même légende. Les cinq mesures renvoient aux publications correspondantes.';
  const sort = s => [...s].sort((a,b)=>a.localeCompare(b,'fr'));
  for(const s of sort(sources)) $('source').add(new Option(s,s));
  for(const tag of sort(new Set(list.flatMap(r=>r.tags)))) {
    const b = el('button',tag);
    b.setAttribute('aria-pressed',false);
    b.onclick = () => {
      if(selected.has(tag)) selected.delete(tag); else selected.add(tag);
      b.setAttribute('aria-pressed',selected.has(tag));
      show();
    };
    $('tags').append(b);
  }
  function category(x) {
    if(x.id.startsWith('DL')) return 'instagram';
    if(x.type==='mesure') return 'pack';
    if(['atelier','extension','documentation'].includes(x.type)) return 'tech';
    if(['entretien','scène'].includes(x.type)) return 'scene';
    return 'others';
  }
  function card(r) {
    const node = el('article');
    node.id = r.id;
    const header = el('div',r.id+' / '+r.type,'meta');
    header.append(el('span',r.source));
    const title = el('h2',r.titre);
    node.append(header,title);
    if(r.mesure) node.append(el('b',r.bpm+' BPM · '+r.mesures+' mesures · '+r.attaques+' attaques MIDI'),el('p',r.mesure,'measure'));
    if(r.type==='programme') node.append(el('b','Programme public du cours'));
    node.append(el('p',r.piste));
    const use = el('p',states[r.emploi.etat],'use '+r.emploi.etat);
    for(const word of r.emploi.par||[]) use.append(' ',el('code',word));
    if(r.emploi.note) use.append(el('span',r.emploi.note));
    node.append(use,el('small',r.tags.join('  ·  ')));
    const link = el('a',r.publication?'Voir la publication liée ↗':'Ouvrir la source ↗');
    link.href = r.url;
    link.target='_blank';
    link.rel='noopener noreferrer';
    if(caption[r.id]) {
      const det = el('details');
      det.append(el('summary','Lire la légende'),el('div',caption[r.id],'raw'));
      node.append(det);
    }
    if(r.lecon || r.publication) {
      const other = r.publication || 'LAB'+r.lecon;
      const b = el('button', r.lecon ? 'Voir la mesure '+r.lecon : 'Voir la fiche '+other);
      b.onclick=()=>{ reset(); $('q').value=other; show(); $('q').focus(); };
      node.append(b);
    }
    node.append(link);
    return node;
  }
  const rank = r=>r.publication?0:r.id.startsWith('WEB')?1:2;
  function show() {
    const words = normal($('q').value.trim()).split(/\s+/);
    const out = list.filter(r=> (!$('source').value||r.source===$('source').value) &&
      (!$('scope').value||category(r)===$('scope').value) &&
      (!$('state').value||r.emploi.etat===$('state').value) &&
      [...selected].every(k=>r.tags.includes(k)) && words.every(w=>texts.get(r.id).includes(w)));
    out.sort((a,b)=>rank(a)-rank(b));
    $('result').textContent=out.length+' / '+list.length;
    $('cards').replaceChildren(...out.map(card));
    if(!out.length) $('cards').append(el('p','Aucune fiche. Retire un thème ou efface les filtres.'));
  }
  function reset() {
    $('source').value=$('q').value=$('scope').value=$('state').value='';
    selected.clear();
    for(const b of $('tags').children) b.setAttribute('aria-pressed',false);
    show();
  }
  $('reset').onclick=reset;
  $('q').oninput=show;
  $('source').onchange=$('scope').onchange=$('state').onchange=show;
  if(location.hash && texts.has(location.hash.slice(1))) $('q').value=location.hash.slice(1);
  show();
}
const safe = value => JSON.stringify(value).replace(/</g,'\\u003c');
const html = `<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Tripudium · Bibliothèque du live</title>
<style>
*{box-sizing:border-box}
body{background:#131616;color:#edf0e9;font:16px/1.5 system-ui;margin:0 auto;padding:32px clamp(15px,4vw,72px);max-width:1550px}
header,.meta,.tools,#tags{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
header,.meta{justify-content:space-between;font:12px/1.55 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.045em;color:#aec3bb}
header{border-bottom:1px solid #444d46;padding-bottom:16px}
header strong,b,small,.meta span{color:#bbe989}
h1{font:500 clamp(35px,5vw,68px)/1 system-ui;letter-spacing:-.047em;margin:30px 0 20px}
#about{max-width:93ch;color:#bdc9c2;margin-bottom:22px}
#cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(344px,100%),1fr));gap:14px;align-items:start}
article{background:#1b2120;border-top:2px solid #566862;padding:21px;min-width:0;overflow-wrap:anywhere}
article[id^=LAB]{border-top-color:#c0f489}
article[id^=DL]{border-top-color:#8acbdd}
article h2{font-size:23px;letter-spacing:-.022em;font-weight:550;line-height:1.2;margin:18px 0 14px}
button,select,input{color:inherit;background:#1a2220;border:1px solid #4e625a;border-radius:6px;font:inherit;max-width:100%;padding:10px 12px}
button,summary,select{cursor:pointer}
#q{flex:1 1 240px;min-width:0}
input::placeholder{color:#afbcb6}
#tags{margin:12px 0 22px;gap:6px}
#tags button,article button{font-size:14px;padding:5px 10px}
button[aria-pressed=true],button:hover{background:#bbe989;color:#13201c}
input:focus-visible,button:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid #a8def0;outline-offset:2px}
#result{font:15px monospace;color:#bbe989;min-width:90px}
small,b{font:14px/1.55 ui-monospace,monospace;display:block}
small{color:#bfc8c4;margin-bottom:14px}
a,summary{color:#a8def0;text-underline-offset:4px}
a{display:block;margin-top:16px;font-size:15px}
.raw{white-space:pre-wrap;font-size:15px;color:#cdd3d0;padding:12px 0}
.measure{color:#bfcdc7}
.use{border-left:3px solid #566862;padding-left:12px;font-size:15px;color:#cdd3d0}
.use.jouee{border-color:#bbe989}
.use.presente{border-color:#8acbdd}
.use.ecartee{border-color:#d99a6c}
.use code{color:#13201c;background:#bbe989;border-radius:4px;padding:1px 6px;font-size:13px}
.use span{display:block}
</style>
<header><strong>Tripudium / Bucarest</strong><span id="kind"></span><span id="count"></span></header>
<h1>Bibliothèque du live</h1>
<p id="about"></p>
<div class="tools"><input type="search" id="q" placeholder="Rechercher un artiste, une technique…" aria-label="Rechercher">
<select id="scope" aria-label="Famille"><option value="">Tout le fonds</option><option value="pack">Leçons mesurées</option><option value="scene">Scène et entretiens</option><option value="tech">Ateliers et documentation</option><option value="instagram">Instagram</option><option value="others">Programmes et autres pistes</option></select>
<select id="state" aria-label="Ce que la fiche est devenue"><option value="">Tous les états</option></select>
<select id="source" aria-label="Source"><option value="">Toutes les sources</option></select>
<button id="reset">Effacer</button><span id="result" role="status"></span></div>
<div id="tags" role="group" aria-label="Thèmes à combiner"></div><main id="cards"></main>
<script>(${reader.toString()})(${safe(data)},${safe(caption)})</script></html>`;
fs.writeFileSync(dest,html,'utf8');
console.log(data.fiches.length,'fiches et', Object.keys(caption).length, 'légendes');
