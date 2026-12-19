'use strict';
// Install only our standalone module. LivePilot discovers it on handler reload.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(
  process.argv[2] || path.join(os.homedir(), 'Documents', 'Ableton', 'User Library', 'Remote Scripts', 'LivePilot')
);
const file = 'tripudium_studio.py';
const source = fs.readFileSync(path.join(__dirname, '..', 'src', file));
const dest = path.join(root, file);
if (
  !fs.existsSync(path.join(root, '__init__.py')) ||
  !fs.readFileSync(path.join(root, '__init__.py'), 'utf8').includes('reload_handlers_cmd') ||
  !fs.existsSync(path.join(root, 'router.py'))
) {
  throw Error('Indique en argument le dossier de la surface LivePilot avec reload_handlers (testée en 1.31.1).');
}
if (fs.existsSync(dest)) {
  const old = fs.readFileSync(dest);
  if (old.equals(source)) {
    console.log('Module déjà installé.');
    process.exit(0);
  }
  if (!old.toString('utf8').startsWith('"""Tripudium · atelier Session.'))
    throw Error('Un autre fichier porte déjà ce nom.');
  fs.copyFileSync(dest, dest + '.' + Date.now() + '.bak', fs.constants.COPYFILE_EXCL);
}
const tmp = dest + '.' + process.pid + '.tmp';
fs.writeFileSync(tmp, source, { flag: 'wx' });
fs.renameSync(tmp, dest);
console.log('Module installé. Reconnecte l’atelier dans le studio local.');
