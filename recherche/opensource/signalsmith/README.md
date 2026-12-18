# Signalsmith Stretch : récolte et laboratoire pour Tripudium

État de l'étude : 18 décembre 2026. Ce dossier est un laboratoire indépendant. Le studio `index.html` ne charge aucun de ces fichiers.

## Ce qui est repris

La release Web Audio officielle de [Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch), version 1.3.2, est conservée sans modification dans `SignalsmithStretch.mjs`. Son WebAssembly est inclus dans ce fichier de 113 867 octets ; aucun `.wasm` externe ni CDN n'est nécessaire. Le code du moteur et celui de sa dépendance Signalsmith Linear sont sous MIT. Les deux notices sont conservées.

- Révision amont : `88061fd4eda56a2353c5d65c74aa3f4ccf76f9da`.
- [Release examinée](https://github.com/Signalsmith-Audio/signalsmith-stretch/tree/88061fd4eda56a2353c5d65c74aa3f4ccf76f9da/web/release).
- [API officielle](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/88061fd4eda56a2353c5d65c74aa3f4ccf76f9da/web/release/README.md).
- [Compilation en fichier unique](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/88061fd4eda56a2353c5d65c74aa3f4ccf76f9da/web/emscripten/compile.sh).
- [Version Linear demandée par CMake](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/88061fd4eda56a2353c5d65c74aa3f4ccf76f9da/CMakeLists.txt) : `0.6.6`. Ce lien indique la dépendance source de cette révision, sans prétendre reproduire toute la chaîne de compilation du binaire publié.
- [Licence Linear 0.6.6](https://github.com/Signalsmith-Audio/linear/blob/0.6.6/LICENSE.txt).

`provenance.json` conserve les URLs, les identifiants des blobs Git et les sommes SHA-256. Les blobs du module et de la licence principale ont été comparés aux valeurs retournées par GitHub : les octets sont identiques.

## Lancer le laboratoire

Depuis la racine du dépôt :

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [le laboratoire local](http://127.0.0.1:8000/recherche/opensource/signalsmith/labo.html).

Le laboratoire permet de charger un fichier local ou une sinusoïde de 440 Hz, de changer la vitesse entre 0,5× et 2×, de transposer de −12 à +12 demi-tons et d'arrêter/reprendre depuis le début. La latence déclarée par le moteur est affichée. Chaque démarrage et changement de vitesse/hauteur est prévu à l'avance dans le temps de l'AudioContext. Rien n'est envoyé sur le réseau, hormis le chargement initial des fichiers de ce dossier depuis le serveur local.

Le premier clic autorise le son. Le fichier est décodé à la fréquence du contexte. Le laboratoire sort deux canaux : une source mono est dupliquée ; pour plus de deux canaux, seuls les deux premiers sont utilisés.

## Le manque précis dans Tripudium

Tripudium sait déjà étirer un **sample** en conservant sa hauteur : `samples.stretched(...)`, commande `stretch 1` et option des boucles. L'implémentation actuelle recolle des grains avec une recherche de corrélation. Il ne faut donc pas présenter tout time stretching comme une nouveauté.

Le manque documenté concerne les **disques et les transitions hybrides** : `crates.cueBuffer` utilise un `AudioBufferSourceNode.playbackRate`, et la vitesse des disques modifie leur hauteur. Le [guide du mix automatique](../../../docs/mix-automatique.md) le dit explicitement. Signalsmith est une option concrète pour obtenir un maintien indépendant de la hauteur sur ces sources, puis comparer son résultat à l'étirement existant des samples.

## Branchement envisagé

Préparer le moteur **avant** la frontière musicale. Le chargement du module, l'instanciation WASM et le transfert de buffers sont asynchrones ; ils ne doivent pas se produire au premier temps de la transition.

```js
import SignalsmithStretch from './SignalsmithStretch.mjs';

// À préparer avant le changement de phrase ; partager l'AudioContext du studio.
const stretch = await SignalsmithStretch(audioContext, {
  numberOfInputs: 1,
  numberOfOutputs: 1,
  outputChannelCount: [2]
});
await stretch.addBuffers([
  new Float32Array(buffer.getChannelData(0)),
  new Float32Array(buffer.getChannelData(Math.min(1, buffer.numberOfChannels - 1)))
]);
stretch.connect(deckInput); // entrée du deck, avant son EQ et son gain

const lead = await stretch.latency();
const due = Math.max(phraseTime, audioContext.currentTime + lead + 0.05);
await stretch.schedule({
  output: due,        // secondes dans l'AudioContext
  input: cueSeconds, // secondes dans le fichier d'origine
  active: true,
  rate: targetBpm / sourceBpm,
  semitones: 0       // hauteur conservée malgré le changement de tempo
});

// Changement ultérieur, prévu suffisamment à l'avance.
await stretch.schedule({
  output: audioContext.currentTime + lead + 0.05,
  rate: nextRate,
  semitones: nextTranspose
});
```

Le nœud garde une entrée déclarée (`numberOfInputs: 1`) sans source connectée. Le mode buffers est sélectionné tant que cette entrée ne fournit aucun canal. Cette configuration évite un accès à une entrée inexistante dans la branche inactive du worklet amont, avant lecture ou après arrêt.

Le moteur accepte aussi une entrée audio live, mais dans ce mode les champs `rate`, `input`, `loopStart` et `loopEnd` sont ignorés selon son API. Pour modifier la vitesse d'un disque, il faut donc lui fournir ses buffers. Le placer après le master ne remplace pas le lecteur.

Travaux d'adaptation restants :

1. Conserver l'interface de lecteur utilisée par `crates.cueBuffer` : position, seek, pause, reprise, fin de fichier et vitesse. `inputTime` est pratique pour l'affichage ; l'horloge audio doit rester l'autorité des changements de phrase.
2. Étendre la même source à la préécoute, aux boucles de relais et aux exports. Éviter que le master et le casque utilisent deux lecteurs dont les positions divergent.
3. Programmer la latence au chargement du prochain disque. Valider le premier temps, le changement de tempo et la reprise manuelle.
4. Réutiliser le nœud et libérer les buffers. L'API `dropBuffers(toSeconds)` permet à terme un traitement de fichiers longs sans conserver toute l'histoire.
5. Comparer percussion, voix, violon, basse et mix polyphonique à vitesse normale et aux écarts réellement utiles. Une sinusoïde vérifie la séparation tempo/hauteur, pas la qualité musicale.
6. Garder le choix du moteur isolé. Le laboratoire ne remplace pas le synthétiseur de Tripudium et n'impose pas un second transport.

## Vérifications

**Exécutées :** syntaxe du module et du JavaScript du laboratoire ; identité exacte des blobs upstream du module et de la licence ; SHA-256 ; vérification des liens et méthodes de l'API utilisée.

**Non exécutées :** lecture dans un vrai navigateur, rendu OfflineAudioContext et mesures audio. L'environnement de cet audit possédait le paquet Playwright mais aucun binaire de navigateur utilisable ; le téléchargement a été bloqué par le réseau. Aucune qualité sonore, cadence ou valeur de fréquence mesurée n'est revendiquée.

Le test reproductible `verifier.cjs` démarre un serveur local, ouvre le laboratoire et prépare trois rendus d'une sinusoïde de deux secondes :

| Vitesse | Demi-tons | Durée visée | Fréquence visée |
| --- | ---: | ---: | ---: |
| 2× | 0 | 1 s | 440 Hz |
| 0,5× | 0 | 4 s | 440 Hz |
| 1× | +12 | 2 s | 880 Hz |

Le test mesure une durée active avec seuil RMS et la fréquence par passages à zéro, avec tolérances de 250 ms et 5 Hz. Ces tolérances sont des critères proposés, **pas des résultats obtenus**. Il vérifie aussi l'absence d'erreurs de page et de requêtes externes.

```sh
npm install --no-save playwright-core
CHROME_PATH=/chemin/vers/chrome node recherche/opensource/signalsmith/verifier.cjs
```

Si un navigateur Playwright est déjà installé et détectable, `CHROME_PATH` peut être omis. Le dossier ne contient aucun fichier audio emprunté ; la sinusoïde est générée sur place.
