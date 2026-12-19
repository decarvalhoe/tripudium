// node outils/suite.cjs [--rapide | test…] [--lot 2/6] [--delai 600] [--journaux dossier] [--liste]
// Joue les tests un par un, chacun dans son processus et avec un délai maximal.
// Continue après un échec, garde un journal par test, écrit le tableau des
// résultats et sort en erreur si un test a échoué. Sans nom : tous les tests.
'use strict';
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const racine = path.join(__dirname, '..');
// Jouée sur chaque pull request, en moins de cinq minutes sur GitHub. `composition`
// et `generation` y prennent six et trois minutes : ils restent à la suite complète.
const RAPIDE = ['set', 'balance', 'master', 'sub', 'recolte', 'code', 'atelier', 'melodie'];
// Secondes relevées sur GitHub pour les tests de plus d’une minute. Les autres comptent pour 15 s.
const DUREES = {
  flashs: 436, composition: 368, rominimal: 280, previews: 219, nuit: 199, generation: 183, algorave: 105,
  transport: 92, peaktime: 89, publication: 79, extraits: 76, hybride: 76, set: 75, continu: 74
};
// Les seuls tests qui demandent des arguments, voir docs/verification.md.
const ARGUMENTS = {
  direction: () => ['index.html'],
  regie: () => ['index.html'],
  extraits: () => ['index.html', fs.mkdtempSync(path.join(os.tmpdir(), 'tripudium-extraits-')), 'peakTek']
};

function options(argv) {
  const o = { rapide: false, liste: false, lot: '1/1', delai: 600, journaux: path.join(os.tmpdir(), 'tripudium-suite'), noms: [] };
  for (let i = 0; i < argv.length; i++) {
    const cle = /^--(\w+)$/.exec(argv[i])?.[1];
    if (!cle) o.noms.push(path.basename(argv[i], '.cjs'));
    else if (!Object.hasOwn(o, cle) || cle === 'noms') throw Error('Option inconnue : ' + argv[i]);
    else if (typeof o[cle] === 'boolean') o[cle] = true;
    else o[cle] = argv[++i];
  }
  const [rang, lots] = (/^(\d+)\/(\d+)$/.exec(o.lot) ?? []).slice(1).map(Number);
  if (!(rang >= 1 && rang <= lots)) throw Error('--lot attend rang/total, par exemple 2/6');
  o.delai = Number(o.delai);
  if (!(o.delai > 0)) throw Error('--delai attend un nombre de secondes');
  if (o.rapide && o.noms.length) throw Error('--rapide ne se combine pas avec des noms de tests');

  const tous = fs.readdirSync(path.join(racine, 'tests')).filter(f => f.endsWith('.cjs')).map(f => f.slice(0, -4)).sort();
  const choix = o.rapide ? RAPIDE : o.noms.length ? o.noms : tous;
  const absents = choix.filter(n => !tous.includes(n));
  if (absents.length) throw Error('Test introuvable : ' + absents.join(', '));
  // Les plus longs d’abord, chacun dans le lot le moins chargé : les lots finissent à peu près ensemble.
  const poids = n => DUREES[n] ?? 15,
    charges = Array(lots).fill(0),
    parts = charges.map(() => []);
  for (const n of [...choix].sort((a, b) => poids(b) - poids(a))) {
    const k = charges.indexOf(Math.min(...charges));
    charges[k] += poids(n);
    parts[k].push(n);
  }
  o.tests = choix.filter(n => parts[rang - 1].includes(n));
  if (!o.tests.length) throw Error('Aucun test dans ce lot');
  return o;
}

// Playwright lance Chrome dans son propre groupe : il faut suivre la filiation.
function descendants(pid) {
  const enfants = new Map();
  for (const ligne of (spawnSync('ps', ['-e', '-o', 'pid=,ppid='], { encoding: 'utf8' }).stdout ?? '').split('\n')) {
    const [p, parent] = ligne.trim().split(/\s+/).map(Number);
    if (p) enfants.set(parent, [...(enfants.get(parent) ?? []), p]);
  }
  const trouves = [];
  for (const file = [pid]; file.length; ) for (const p of enfants.get(file.pop()) ?? []) trouves.push(p), file.push(p);
  return trouves;
}

function arrete(enfant) {
  if (process.platform === 'win32') return void spawnSync('taskkill', ['/pid', String(enfant.pid), '/T', '/F']);
  const lignee = [enfant.pid, ...descendants(enfant.pid)];
  const acheve = () => {
    for (const p of lignee)
      try {
        process.kill(p, 'SIGKILL');
      } catch {}
  };
  // SIGTERM laisse Playwright fermer Chrome. Ce qui reste cinq secondes plus tard est tué.
  const sursis = setTimeout(acheve, 5000);
  enfant.once('exit', () => (clearTimeout(sursis), acheve()));
  enfant.kill('SIGTERM');
}

const lignes = texte => texte.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/).map(l => l.trimEnd()).filter(l => l.trim());

function joue(nom, o) {
  return new Promise(fini => {
    const journal = path.join(o.journaux, nom + '.log'),
      fd = fs.openSync(journal, 'w'),
      debut = Date.now();
    let depasse = false;
    const enfant = spawn(process.execPath, [path.join('tests', nom + '.cjs'), ...(ARGUMENTS[nom]?.() ?? [])], {
      cwd: racine,
      stdio: ['ignore', fd, fd]
    });
    const garde = setTimeout(() => ((depasse = true), arrete(enfant)), o.delai * 1000);
    enfant.on('error', e => fs.writeSync(fd, String(e) + '\n'));
    enfant.on('close', (code, signal) => {
      clearTimeout(garde);
      fs.closeSync(fd);
      const sortie = lignes(fs.readFileSync(journal, 'utf8'));
      const etat = depasse ? 'délai' : code === 0 ? 'ok' : 'échec';
      // Une assertion de Node annonce l’expression fautive sur la ligne suivante.
      const k = sortie.findIndex(l => /Error\b|Timeout|ÉCHEC/.test(l)),
        erreur = (sortie[k] ?? sortie.at(-1) ?? '').trim() + (sortie[k]?.endsWith(':') ? ' ' + sortie[k + 1]?.trim() : '');
      const message = depasse ? 'Délai de ' + o.delai + ' s dépassé' : etat === 'ok' ? '' : erreur.slice(0, 240);
      fini({ test: nom, etat, code, signal, duree: (Date.now() - debut) / 1000, message, fin: sortie.slice(-25) });
    });
  });
}

const secondes = s => s.toFixed(1).replace('.', ',') + ' s';
const verdict = r => (r.etat === 'ok' ? 'OK' : r.etat === 'délai' ? 'DÉLAI' : 'ÉCHEC ' + (r.code ?? r.signal));

async function main() {
  const o = options(process.argv.slice(2));
  if (o.liste) return console.log(o.tests.join('\n'));
  fs.mkdirSync(o.journaux, { recursive: true });
  const titre = o.rapide ? 'Suite rapide' : o.lot === '1/1' ? 'Tests' : 'Lot ' + o.lot;
  // Tableau et resultats.json sont écrits test après test : un lot interrompu garde ce qu’il a joué.
  const resume = texte => process.env.GITHUB_STEP_SUMMARY && fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, texte + '\n');
  resume('### ' + titre + '\n\n| Test | Résultat | Durée | Premier message |\n| --- | --- | ---: | --- |');
  const resultats = [];
  for (const nom of o.tests) {
    console.log('→ ' + nom);
    const r = await joue(nom, o);
    console.log('  ' + verdict(r) + ' · ' + secondes(r.duree));
    if (r.etat !== 'ok') console.log(r.fin.map(l => '  │ ' + l).join('\n'));
    delete r.fin;
    resultats.push(r);
    resume('| `' + r.test + '` | ' + verdict(r) + ' | ' + secondes(r.duree) + ' | ' + r.message.replace(/[|<>`]/g, c => '\\' + c) + ' |');
    fs.writeFileSync(
      path.join(o.journaux, 'resultats.json'),
      JSON.stringify({ lot: o.lot, delai: o.delai, node: process.version, prevus: o.tests.length, tests: resultats }, null, 2) + '\n'
    );
  }

  const rouges = resultats.filter(r => r.etat !== 'ok'),
    bilan = resultats.length - rouges.length + ' sur ' + resultats.length + ' réussis en ' + secondes(resultats.reduce((s, r) => s + r.duree, 0));
  resume('\n' + bilan + '\n');
  const large = Math.max(...resultats.map(r => r.test.length));
  console.log('\n' + titre + ' · ' + bilan);
  for (const r of resultats)
    console.log([r.test.padEnd(large), verdict(r).padEnd(9), secondes(r.duree).padStart(8), r.message].join('  ').trimEnd());
  console.log('Journaux : ' + o.journaux);
  if (rouges.length) process.exitCode = 1;
}

main().catch(e => {
  console.error(e.message);
  process.exitCode = 2;
});
