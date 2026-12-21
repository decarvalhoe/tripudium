'use strict';
// Prepare a clean, redistributable directory. Never copy a user profile,
// an entire working tree or the optional local startup script.
const fs = require('node:fs');
const path = require('node:path');
const files = [
  'index.html', 'src/demarrage.cjs', 'src/atelier.cjs', 'src/ollama.cjs', 'src/abonnements.cjs',
  'src/claude.cjs', 'src/anthropic.cjs', 'outils/Relancer-Tripudium.cmd', 'docs/relais-portable.md'
];
function build(destination) {
  const root = path.resolve(__dirname, '..');
  const target = path.resolve(destination);
  fs.mkdirSync(target);
  fs.mkdirSync(path.join(target, 'src'));
  for (const name of files) {
    const source = path.join(root, name);
    if (!fs.lstatSync(source).isFile()) throw Error('Fichier source attendu · ' + name);
    const output = path.join(target, name === 'docs/relais-portable.md' ? 'LIRE-MOI.md' :
      name.endsWith('.cmd') ? path.basename(name) : name);
    if (name.endsWith('.cmd')) {
      const cmd = fs.readFileSync(source, 'utf8').replace(/\r?\n/g, '\r\n');
      fs.writeFileSync(output, cmd, { flag: 'wx' });
    } else fs.copyFileSync(source, output, fs.constants.COPYFILE_EXCL);
  }
  return target;
}
if (require.main === module) {
  if (process.argv.length !== 3) throw Error('Utilise node outils/paquet-relais.cjs nouveau-dossier');
  console.log(build(process.argv[2]));
}
module.exports = { build };
