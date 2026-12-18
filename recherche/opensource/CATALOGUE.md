# Catalogue open source pour Tripudium

Relevé du **18 décembre 2026**. **57 dépôts uniques** : 25 environnements/langages, 23 composants audio/visuels et 9 compléments. Cette liste est large, pas exhaustive. Elle réunit des logiciels proches du produit et des bibliothèques utiles à une fonction précise.

Les détails des audits sont conservés dans [projets.json](projets.json). [projets.csv](projets.csv) permet de trier les fiches ; le [plan](PLAN.md) ordonne les travaux. Il ne s'agit pas d'une liste de dépendances à installer.

## Lire les priorités

- **P0** : sources récupérées ou laboratoire préparé — Walzer et Signalsmith. Pas encore une intégration au moteur principal.
- **P1** : projet transportable avec ses sons, MIDI, Tonal et phase initiale des disques.
- **P2** : amélioration ciblée à comparer ensuite.
- **P3** : référence secondaire, historique ou trop éloignée pour servir de socle.

**Une priorité élevée ne donne pas une permission de copier.** Code, dépendances, samples et presets peuvent relever de licences différentes. Le mode de réemploi distingue idée à réécrire, outil externe, module adaptable et source déjà récupérée.

## État de Tripudium pris en compte

Baseline initiale : `73fd532acf953a8bc6b195208675b003f0c765b4`. Actualisation de main : `e3d6a8d635d0573e97da32fc251e1ea5627b710d` (plan-live et pupitre MIDI fixe/suivi/relais).

Tripudium possède déjà AudioWorklet, hasard reproductible, modulations continues, accords et voicings, patterns, deux platines, autopilote et régie. Les contrôles MIDI existent. Le stretch des samples existe également : la priorité porte sur le maintien de hauteur des **disques** du mix hybride. Les fonctions visées restent l'horloge MIDI, les notes live en sortie et le projet portable avec ses sons.

Le repérage antérieur est consigné pour chaque fiche ; une URL non retrouvée ne permet pas de dire que le projet n'a jamais été discuté. Les dates de push ne suffisent pas à juger sa maintenance.

## Repérage rapide

| Priorité | Projet | Famille | Licence / périmètre essentiel |
| --- | --- | --- | --- |
| P0 | [Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch) | Sources récupérées et laboratoires | MIT |
| P0 | [Walzer](https://github.com/DominikScholz/walzer) | Sources récupérées et laboratoires | MIT |
| P1 | [Tonal](https://github.com/tonaljs/tonal) | Composition, harmonie et temps musical | MIT pour packages et documentation ; AGPL-3.0 pour site/apps ; données walking-bass-figures non commerciales de recherche |
| P1 | [Topos](https://github.com/Bubobubobubobubo/topos) | Environnements de live coding proches | GPL-3.0 |
| P1 | [web-audio-beat-detector](https://github.com/chrisguttandin/web-audio-beat-detector) | Samples, analyse et montage audio | MIT |
| P1 | [WebMidi.js](https://github.com/djipco/webmidi) | MIDI, synchronisation et régie | Apache-2.0 |
| P1 | [Weft Loom](https://github.com/alaca/weft-loom) | Collaboration et modèles de projet | AGPL-3.0-or-later |
| P2 | [Ableton Link](https://github.com/Ableton/link) | MIDI, synchronisation et régie | GPL-2.0-or-later ou licence propriétaire |
| P2 | [aubio](https://github.com/aubio/aubio) | Samples, analyse et montage audio | GPL-3.0-or-later |
| P2 | [Butterchurn](https://github.com/jberg/butterchurn) | Visuels et projection | MIT pour moteur |
| P2 | [cables.gl](https://github.com/cables-gl/cables) | Visuels et projection | MIT déclaré package.json; documentation officielle confirme runtime des patches MIT |
| P2 | [ChucK](https://github.com/ccrma/chuck) | DSP, synthèse et plugins | MIT OU GPL-2.0-or-later |
| P2 | [Csound](https://github.com/csound/csound) | DSP, synthèse et plugins | LGPL-2.1-or-later |
| P2 | [Dilber](https://github.com/Omodaka9375/dilber) | Environnements de live coding proches | MIT racine ; dépendances sous licences distinctes |
| P2 | [Elementary Audio](https://github.com/elemaudio/elementary) | DSP, synthèse et plugins | MIT |
| P2 | [Essentia.js](https://github.com/MTG/essentia.js) | Samples, analyse et montage audio | AGPL-3.0 (licences commerciales via Essentia) |
| P2 | [Estuary](https://github.com/dktr0/estuary) | Collaboration et modèles de projet | GPL-3.0 |
| P2 | [FaustWasm](https://github.com/grame-cncm/faustwasm) | DSP, synthèse et plugins | LGPL-2.1-or-later pour wrapper; compilateur/librairies DSP à vérifier séparément |
| P2 | [Flok](https://codeberg.org/munshkr/flok) | Collaboration et modèles de projet | GPL-3.0-or-later |
| P2 | [Gibber](https://github.com/gibber-cc/gibber) | Environnements de live coding proches | MIT |
| P2 | [Gibberish DSP](https://github.com/gibber-cc/gibberish) | DSP, synthèse et plugins | MIT déclaré dans README et package.json ; dépendances à vérifier |
| P2 | [Glicol](https://github.com/chaosprint/glicol) | Environnements de live coding proches | MIT |
| P2 | [GridSound](https://github.com/gridsound/daw) | Collaboration et modèles de projet | AGPL-3.0 pour dépôt daw |
| P2 | [Hydra synth](https://github.com/hydra-synth/hydra-synth) | Visuels et projection | AGPL-3.0 |
| P2 | [Limut](https://github.com/sdclibbery/limut) | Environnements de live coding proches | CC BY-SA 4.0 ; sons/shaders tiers sous licences distinctes |
| P2 | [Mercury Playground](https://github.com/tmhglnd/mercury-playground) | Environnements de live coding proches | GPL-3.0 code ; CC BY-SA 4.0 docs/exemples ; sons individuels |
| P2 | [Meyda](https://github.com/meyda/meyda) | Samples, analyse et montage audio | MIT |
| P2 | [Mixxx](https://github.com/mixxxdj/mixxx) | MIDI, synchronisation et régie | GPL-2.0 selon COPYING |
| P2 | [norns](https://github.com/monome/norns) | MIDI, synchronisation et régie | GPL-3.0 |
| P2 | [openDAW](https://github.com/andremichelle/openDAW) | Collaboration et modèles de projet | AGPL-3.0-or-later ou licence commerciale |
| P2 | [Orca](https://github.com/hundredrabbits/Orca) | MIDI, synchronisation et régie | MIT |
| P2 | [ossia score](https://github.com/ossia/score) | MIDI, synchronisation et régie | GPL-3.0-or-later et licences tierces |
| P2 | [projectM](https://github.com/projectM-visualizer/projectm) | Visuels et projection | LGPL-2.1-or-later |
| P2 | [Rubber Band](https://github.com/breakfastquay/rubberband) | Samples, analyse et montage audio | GPL-2.0-or-later ou licence commerciale |
| P2 | [Sardine](https://github.com/Bubobubobubobubo/sardine) | Environnements de live coding proches | GPL-3.0 |
| P2 | [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi) | Environnements de live coding proches | AGPL-3.0-or-later ensemble actuel ; nombreux composants MIT ; assets licences distinctes |
| P2 | [SoundTouchJS](https://github.com/cutterbl/SoundTouchJS) | Samples, analyse et montage audio | MPL-2.0 |
| P2 | [Strudel](https://codeberg.org/uzu/strudel) | Environnements de live coding proches | AGPL-3.0-or-later |
| P2 | [Strudel VibeLive](https://github.com/VrchStudio/strudel-vibelive) | Environnements de live coding proches | AGPL-3.0 |
| P2 | [SuperCollider](https://github.com/supercollider/supercollider) | DSP, synthèse et plugins | GPL-3.0 |
| P2 | [TidalCycles](https://codeberg.org/uzu/tidal) | Environnements de live coding proches | GPL-3.0 |
| P2 | [Tone.js](https://github.com/Tonejs/Tone.js) | DSP, synthèse et plugins | MIT |
| P2 | [TS-Tonnetz](https://github.com/edelveart/TypeScriptTonnetz) | Composition, harmonie et temps musical | MIT |
| P2 | [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | Samples, analyse et montage audio | CC0-1.0 |
| P2 | [WAM examples](https://github.com/webaudiomodules/wam-examples) | DSP, synthèse et plugins | MIT à la racine; plugins/dépendances/assets à auditer individuellement |
| P2 | [WAM SDK](https://github.com/webaudiomodules/sdk) | DSP, synthèse et plugins | MIT déclaré package.json; pas de fichier LICENSE à la racine lors de l'audit |
| P2 | [wavesurfer.js](https://github.com/katspaugh/wavesurfer.js) | Samples, analyse et montage audio | BSD-3-Clause |
| P2 | [WebChucK](https://github.com/ccrma/webchuck) | DSP, synthèse et plugins | MIT |
| P2 | [Yjs](https://github.com/yjs/yjs) | Collaboration et modèles de projet | MIT |
| P2 | [Zifferjs](https://github.com/amiika/zifferjs) | Composition, harmonie et temps musical | MIT |
| P2 | [ZzFX](https://github.com/KilledByAPixel/ZzFX) | DSP, synthèse et plugins | MIT |
| P3 | [audioMotion-analyzer](https://github.com/hvianna/audioMotion-analyzer) | Visuels et projection | AGPL-3.0-or-later selon README |
| P3 | [Flocking](https://github.com/lichen-community-systems/Flocking) | DSP, synthèse et plugins | MIT OU GPL-2.0 |
| P3 | [FoxDot](https://github.com/Qirky/FoxDot) | Environnements de live coding proches | CC BY-SA 4.0 fichier LICENSE ; sons individuels |
| P3 | [genish.js](https://github.com/gibber-cc/genish.js) | DSP, synthèse et plugins | MIT |
| P3 | [Overtone](https://github.com/overtone/overtone) | DSP, synthèse et plugins | MIT actuel ; vérifier ressources historiques individuellement |
| P3 | [VEDA](https://github.com/fand/veda) | Visuels et projection | MIT |

## Fiches par besoin

### Sources récupérées et laboratoires — 2 projets

#### OSS-01 · Signalsmith Stretch · P0

**Dépôt :** [Signalsmith-Audio/signalsmith-stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch)
**Licence :** MIT. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Maintien de la hauteur pendant le changement de tempo des disques; transposition indépendante; formants; lecture en flux et boucles.

**Chez Tripudium :** stretch 1 existe pour les samples ; manque ciblé : maintien de hauteur des disques et transitions hybrides.

**Réemploi proposé :** Vendor officiel dans laboratoire, puis adaptateur de sources décodées **Effort estimé :** Moyen.

**Cibles de code :** `web/release/SignalsmithStretch.mjs`, `web/release/README.md`, `web/web-wrapper.js`.

**Limites :** Étalonnage et anticipation de latence nécessaires. En entrée audio live, rate/input/loopStart/loopEnd sont ignorés : fournir des buffers. stretch 1 existe déjà pour les samples de Tripudium; le manque concerne les disques et transitions hybrides.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-10-22T13:45:24Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/Signalsmith-Audio/signalsmith-stretch) · [source 2](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/main/README.md) · [source 3](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/main/LICENSE.txt) · [source 4](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/main/CMakeLists.txt) · [source 5](https://github.com/Signalsmith-Audio/signalsmith-stretch/blob/main/web/release/package.json).

#### OSS-02 · Walzer · P0

**Dépôt :** [DominikScholz/walzer](https://github.com/DominikScholz/walzer)
**Licence :** MIT. 15 fichiers de code propre MIT, docs et notices dans le pack local. Aucun sample, binaire, package tiers ou code de dépendance copyleft ; produit complet sous périmètres distincts.

**Apport :** Projet du reel : contrat Score v2, validation, durée d'extinction des sons, compilation isolée, édition statique et banc audio.

**Chez Tripudium :** Hasard déterministe, DSL, validation, mute/solo, changements quantifiés et tests audio existent déjà ; comparer les garanties.

**Réemploi proposé :** Sources ciblées récupérées à révision fixée ; adaptation progressive et comparaison de modules autonomes. **Effort estimé :** Petit pour comparaison ; moyen à grand pour intégration.

**Cibles de code :** `src/core/seeded.ts`, `src/ui/mixer.ts`, `src/backends/timing.ts`, `src/score/types.ts`, `src/score/controls.ts`, `src/score/validate.ts`, `src/score/check.ts`, `src/backends/wasm.ts`, `public/engine/worklet.js`, `web/sandbox.ts`, `web/compiler.worker.ts`, `src/ui/source-edit.ts`, `src/ui/chain.ts`, `src/core/theory.ts`, `scripts/verify-audio.ts`.

**Limites :** Pack de référence, pas installation complète ni intégration au moteur. Certains imports restent à adapter ; tests de modules ne valident pas le son rendu par Walzer.

**Vérification :** Reel identifié et sources ciblées copiées avec SHA-256. Tests et limites détaillés dans walzer/README.md.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/LICENSE) · [source 2](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/ARCHITECTURE.md) · [source 3](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/LICENSING.md) · [source 4](https://www.instagram.com/reel/DhCuT_jNdpm/).

### Environnements de live coding proches — 12 projets

#### OSS-03 · Topos · P1

**Dépôt :** [Bubobubobubobubo/topos](https://github.com/Bubobubobubobubo/topos)
**Licence :** GPL-3.0. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Réception MIDI Clock, Start/Stop/Continue, estimation tempo et nudge : correspond à un manque explicite Tripudium. Univers de code et pilotage d'événements utiles.

**Chez Tripudium :** Contrôleurs MIDI et pupitre fixe/suivi/relais déjà présents ; la réception Clock/Start/Stop/Continue est le manque ciblé.

**Réemploi proposé :** Réimplémentation des idées/protocole ; pas copie sous statut Tripudium actuel. **Effort estimé :** Moyen.

**Cibles de code :** `src/IO/MidiConnection.ts`, `src/Clock.ts`, `src/TransportProcessor.js`.

**Limites :** README expérimental ; documentation Synchronisation indique WIP ; dernière poussée 2024-06.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2024-06-21T15:57:41Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/Bubobubobubobubo/topos/blob/main/README.md) · [source 2](https://github.com/Bubobubobubobubo/topos/blob/main/LICENSE) · [source 3](https://github.com/Bubobubobubobubo/topos/blob/main/src/documentation/more/synchronisation.ts).

#### OSS-04 · Dilber · P2

**Dépôt :** [Omodaka9375/dilber](https://github.com/Omodaka9375/dilber)
**Licence :** MIT racine ; dépendances sous licences distinctes. Hydra, Strudel, bibliothèques graphiques, modèles et soundfonts ne sont pas automatiquement MIT.

**Apport :** Voisin JavaScript audiovisuel : plusieurs moteurs, samples manipulables, accordages, MIDI et sessions hors ligne.

**Chez Tripudium :** Catégories largement déjà présentes ; comparer surtout accordages et manipulation des samples.

**Réemploi proposé :** Comparaison produit, puis audit ciblé avant reprise de code. **Effort estimé :** Moyen à grand.

**Cibles de code :** `README.md`, `moteurs/sampler/accordages à isoler lors de l'audit de code`.

**Limites :** README et licence lus ; modules précis non isolés. Ne pas présenter la pile Hydra/Strudel comme uniformément MIT.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2025-07-27T22:45:03Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/Omodaka9375/dilber/blob/main/README.md) · [source 2](https://github.com/Omodaka9375/dilber/blob/main/LICENSE).

#### OSS-05 · Gibber · P2

**Dépôt :** [gibber-cc/gibber](https://github.com/gibber-cc/gibber)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Étudier relations musicales-visuelles, annotations du code et modules audio/graphics/core séparés ; ne pas remplacer le double deck, autopilote et régie Tripudium.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Idées UX ou modules isolés après audit dépendances. **Effort estimé :** Moyen.

**Cibles de code :** `playground/`.

**Limites :** Dépôt non archivé mais poussée GitHub 2024-09 ; pas de test runtime réalisé.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2024-09-17T13:44:17Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/gibber-cc/gibber/blob/main/README.markdown) · [source 2](https://github.com/gibber-cc/gibber/blob/main/LICENSE).

#### OSS-06 · Glicol · P2

**Dépôt :** [chaosprint/glicol](https://github.com/chaosprint/glicol)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Différentiel du graphe pour live updates ; DSP modulaire ; chemin navigateur déjà réalisé. Proche de l'intérêt de Walzer mais pas limité à l'app native.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Comparer ou porter algorithmes précis ; ne pas remplacer DSL et moteur sans bénéfice mesuré. **Effort estimé :** Grand pour moteur, moyen pour algorithmes.

**Cibles de code :** `rs/main/src/lib.rs`, `rs/synth/src/graph.rs`, `js/npm/glicol-engine.js`, `js/npm/nosab.js`, `napi/src/wav.rs`.

**Limites :** Actif décembre 2026. GraphDiff lu ; TODO du moteur signale encore des mises à jour partielles en erreur : rollback parfait non démontré.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-12-08T20:19:57Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/chaosprint/glicol/blob/main/README.md) · [source 2](https://github.com/chaosprint/glicol/blob/main/LICENSE) · [source 3](https://github.com/chaosprint/glicol/blob/main/rs/main/src/lib.rs).

#### OSS-07 · Limut · P2

**Dépôt :** [sdclibbery/limut](https://github.com/sdclibbery/limut)
**Licence :** CC BY-SA 4.0 ; sons/shaders tiers sous licences distinctes. Code racine CC BY-SA; shaders et sons tiers distincts.

**Apport :** Cycle de vie des worklets, pools de nœuds, automation segmentée, feedback vidéo et sortie DMX ; pistes proches du code maison Tripudium.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Idées et portage autorisé seulement après choix licence ; ne pas aspirer les samples/shaders. **Effort estimé :** Moyen.

**Cibles de code :** `play/node-pool.js`, `play/segmented-audioparam.js`, `play/worklet-lifecycle.js`, `draw/visualsynth/feedback.js`, `draw/dmx.js`.

**Limites :** Actif décembre 2026. README reconnaît sources variées de samples et shaders Shadertoy.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-12-10T22:50:23Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/sdclibbery/limut/blob/master/README.md) · [source 2](https://github.com/sdclibbery/limut/blob/master/LICENSE).

#### OSS-08 · Mercury Playground · P2

**Dépôt :** [tmhglnd/mercury-playground](https://github.com/tmhglnd/mercury-playground)
**Licence :** GPL-3.0 code ; CC BY-SA 4.0 docs/exemples ; sons individuels. Code GPL; docs/exemples CC BY-SA; samples individuels.

**Apport :** Limite volontaire de code visible, transformation de listes, actions regroupées et collaboration : idées UX ; pas réimplémenter algos déjà disponibles.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Référence de produit et pédagogie. **Effort estimé :** Petit à moyen.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** Non archivé ; distinction version web et Max/MSP importante.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-10-07T15:22:21Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/tmhglnd/mercury-playground/blob/main/README.md) · [source 2](https://github.com/tmhglnd/mercury-playground/blob/main/LICENSE).

#### OSS-09 · Sardine · P2

**Dépôt :** [Bubobubobubobubo/sardine](https://github.com/Bubobubobubobubo/sardine)
**Licence :** GPL-3.0. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Planification et comportement de routines musicales ; interopérabilité externe à comparer.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Outil externe, pas dépendance navigateur. **Effort estimé :** Grand.

**Cibles de code :** `sardine_core/`.

**Limites :** Non archivé, poussée API 2025-05 ; runtime Python requis.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-05-19T20:45:01Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/Bubobubobubobubo/sardine/blob/main/README.md) · [source 2](https://github.com/Bubobubobubobubo/sardine/blob/main/LICENSE.txt).

#### OSS-10 · Sonic Pi · P2

**Dépôt :** [sonic-pi-net/sonic-pi](https://github.com/sonic-pi-net/sonic-pi)
**Licence :** AGPL-3.0-or-later ensemble actuel ; nombreux composants MIT ; assets licences distinctes. Ensemble AGPL; code app hors web/plugin MIT; samples/wavetables CC0; docs/exemples CC BY-SA; exceptions synthdefs GPL/EPL.

**Apport :** Sources pédagogiques et designs de synthé, banques CC0 et tables d'ondes CC0 avec provenance ; attention aux exceptions de synthdefs.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Sélection d'assets/licences explicites, référence d'ergonomie et moteurs séparés. **Effort estimé :** Petit pour sons validés, grand pour moteur.

**Cibles de code :** `etc/samples/README.md`, `etc/synthdefs/`, `etc/wavetables/`.

**Limites :** LICENSE.md live différent des caches : trois formes sous AGPL, app/ hors web/plugin MIT ; docs/exemples CC BY-SA, exceptions synthdefs GPL/EPL.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-12-17T21:53:13Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/sonic-pi-net/sonic-pi/blob/dev/LICENSE.md) · [source 2](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) · [source 3](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/wavetables).

#### OSS-11 · Strudel · P2

**Dépôt :** [tidalcycles/strudel](https://codeberg.org/uzu/strudel)
**Licence :** AGPL-3.0-or-later. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Documentation à exploiter : isolation des motifs fautifs, invariants temporels, microtonalité et architecture par paquets ; la notation, le hasard reproductible et les voicings existent déjà dans Tripudium.

**Chez Tripudium :** Grande partie des gestes déjà réécrite; seules nouvelles briques ciblées intéressent.

**Réemploi proposé :** Idées/documentation seulement ; pas de reprise de code sous la politique actuelle du projet. **Effort estimé :** Moyen.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** GitHub archivé, développement Codeberg. Ne pas relancer des agents sur Codeberg selon documentation Tripudium.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://strudel.cc/technical-manual/packages/) · [source 2](https://strudel.cc/technical-manual/patterns/) · [source 3](https://strudel.cc/technical-manual/testing/) · [source 4](https://strudel.cc/learn/xen/) · [source 5](https://github.com/tidalcycles/strudel/blob/main/LICENSE).

#### OSS-12 · Strudel VibeLive · P2

**Dépôt :** [VrchStudio/strudel-vibelive](https://github.com/VrchStudio/strudel-vibelive)
**Licence :** AGPL-3.0. Fork Strudel AGPL; banques de sons distinctes.

**Apport :** Contexte de modèle fondé sur API et sons effectivement chargés ; correction bornée après erreurs ; MIDI soft takeover et conservation mapping lors réécriture.

**Chez Tripudium :** IA locale/distante, validation et fallback déjà présents; comparer contexte sons réels et pickup.

**Réemploi proposé :** Idées ciblées ; Tripudium a déjà modèles, validation et reprise autonome, donc éviter doublon. **Effort estimé :** Moyen.

**Cibles de code :** `website/src/repl/components/agent/agent-harness.mjs`, `test/agent-harness.test.mjs`.

**Limites :** README stocke clés dans navigateur, différence avec stratégie actuelle Tripudium ; ne pas copier ce choix. Validation regex ne constitue pas bac à sable de sécurité.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-10-03T06:24:45Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/VrchStudio/strudel-vibelive/blob/vibelive/README.md) · [source 2](https://github.com/VrchStudio/strudel-vibelive/blob/vibelive/LICENSE) · [source 3](https://github.com/VrchStudio/strudel-vibelive/blob/vibelive/website/src/repl/components/agent/agent-harness.mjs).

#### OSS-13 · TidalCycles · P2

**Dépôt :** [tidalcycles/Tidal](https://codeberg.org/uzu/tidal)
**Licence :** GPL-3.0. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Transitions par échanges de notes entre decks, logique de cycles fractionnaires et composition d'opérations ; Tripudium possède déjà beaucoup de notation Tidal.

**Chez Tripudium :** Grande partie des gestes déjà réécrite; seules nouvelles briques ciblées intéressent.

**Réemploi proposé :** Idées à réécrire ; outil séparé par OSC possible si besoin. **Effort estimé :** Moyen.

**Cibles de code :** `src/Sound/Tidal/Transition.hs`.

**Limites :** GitHub archivé ; dépôt officiel déplacé Codeberg.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-06-13T19:22:15Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://tidalcycles.org/docs/reference/transitions) · [source 2](https://github.com/tidalcycles/Tidal/blob/main/LICENSE).

#### OSS-14 · FoxDot · P3

**Dépôt :** [Qirky/FoxDot](https://github.com/Qirky/FoxDot)
**Licence :** CC BY-SA 4.0 fichier LICENSE ; sons individuels. Licence racine CC BY-SA; sources de samples distinctes.

**Apport :** Syntaxe rapide pour patterns, notation percussive et gestion de players ; inspiration, pas socle nouveau.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Référence conceptuelle seulement. **Effort estimé :** Grand si portage.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** Auteur annonce plus de développement actif, changements mineurs seulement.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-06-07T09:26:41Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/Qirky/FoxDot) · [source 2](https://github.com/Qirky/FoxDot/blob/master/LICENSE).

### DSP, synthèse et plugins — 14 projets

#### OSS-15 · ChucK · P2

**Dépôt :** [ccrma/chuck](https://github.com/ccrma/chuck)
**Licence :** MIT OU GPL-2.0-or-later. Choix MIT ou GPL explicite dans README; LICENSE.MIT lu.

**Apport :** Modèle de concurrence musicale, multicanal et découplage hôte/moteur ; intéressant si futur moteur natif.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Comparer comme moteur optionnel, pas migration par défaut. **Effort estimé :** Grand.

**Cibles de code :** `src/host-examples/`, `src/host-web/`.

**Limites :** README et LICENSE.MIT priment sur tag GitHub GPL seul. Poussée 2026-11.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-11-06T01:20:40Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/ccrma/chuck/blob/main/README.md) · [source 2](https://github.com/ccrma/chuck/blob/main/LICENSE.MIT).

#### OSS-16 · Csound · P2

**Dépôt :** [csound/csound](https://github.com/csound/csound)
**Licence :** LGPL-2.1-or-later. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Banque de techniques et opcodes ; option backend WASM, interopérabilité via API.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Moteur optionnel séparé, pas premier chantier. **Effort estimé :** Grand.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** Développement courant 7.1 beta sur develop ; ne pas présenter beta comme version stable.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-12-17T19:30:38Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/csound/csound/blob/develop/README.md) · [source 2](https://github.com/csound/csound/blob/develop/COPYING) · [source 3](https://csound.com/wasm/).

#### OSS-17 · Elementary Audio · P2

**Dépôt :** [elemaudio/elementary](https://github.com/elemaudio/elementary)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Réconcilier un graphe audio par identités stables pour changer les traitements sans tout recréer ; enrichir les modulations audio et les tests de rendu hors ligne.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Porter des algorithmes isolés en gardant notices ; embarquer un moteur complet serait un changement d'architecture. **Effort estimé :** Grand pour moteur, moyen pour un sous-module.

**Cibles de code :** `js/packages/core/src/Reconciler.res`, `js/packages/web-renderer/index.ts`, `js/packages/web-renderer/raw/WorkletProcessor.js`, `runtime/elem/builtins/SampleSeq.h`, `js/packages/offline-renderer/`.

**Limites :** Non archivé. Le render web crée son Worklet depuis un Blob ; Tripudium a déjà son AudioWorklet, ce n'est pas une lacune.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-01-19T19:25:43Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/elemaudio/elementary/blob/main/README.md) · [source 2](https://github.com/elemaudio/elementary/blob/main/LICENSE.md).

#### OSS-18 · FaustWasm · P2

**Dépôt :** [grame-cncm/faustwasm](https://github.com/grame-cncm/faustwasm)
**Licence :** LGPL-2.1-or-later pour wrapper; compilateur/librairies DSP à vérifier séparément. Wrapper LGPL-2.1+ ; libfaust, bibliothèques et DSP choisis ont leurs licences.

**Apport :** Synthés/effets DSP compilés WASM, mono/polyphonie, rendu hors ligne et paramètres; comparer filtre, drive, compresseur, réverb.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Précompiler quelques DSP choisis; hôte optionnel **Effort estimé :** Moyen à grand.

**Cibles de code :** `src/FaustAudioWorkletNode.ts`, `src/FaustAudioWorkletProcessor.ts`, `src/FaustDspGenerator.ts`, `src/FaustOfflineProcessor.ts`, `test/bench/dsp/moog_vcf.dsp`, `test/bench/dsp/tanh_drive.dsp`, `test/bench/dsp/zita_rev.dsp`.

**Limites :** Déjà inventorié. Le wrapper LGPL ne détermine pas seul licence libfaust et de chaque DSP. Précompiler évite d'embarquer le compilateur complet; benchmark requis.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-13T11:54:47Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/grame-cncm/faustwasm) · [source 2](https://github.com/grame-cncm/faustwasm/blob/master/README.md) · [source 3](https://github.com/grame-cncm/faustwasm/blob/master/COPYING.txt) · [source 4](https://github.com/grame-cncm/faustwasm/blob/master/COPYING.txt).

#### OSS-19 · Gibberish DSP · P2

**Dépôt :** [gibber-cc/gibberish](https://github.com/gibber-cc/gibberish)
**Licence :** MIT déclaré dans README et package.json ; dépendances à vérifier. MIT déclaré dans README/package.json; pas de LICENSE racine. Dépendances distinctes, notamment @strudel.cycles/mini.

**Apport :** Briques de grains filtrés, modulation audio, feedback court, filtres ZDF et bruit ; test comparatif avant adoption pour préserver timbres existants.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Port ciblé de DSP, pas copie du bundle entier. **Effort estimé :** Moyen.

**Cibles de code :** `js/instruments/filtergrains.dsp.js`, `js/instruments/grains.dsp.js`, `js/filters/ladderFilterZeroDelay.js`, `js/oscillators/polyblep.dsp.js`, `js/scheduling/seq2.js`.

**Limites :** package.json contient @strudel.cycles/mini ; l'étiquette MIT ne couvre pas automatiquement la pile. Scheduler nommé HeapQueue effectue un tri de tableau, pas un vrai tas.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-11-04T00:37:13Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/gibber-cc/gibberish/blob/v3/README.markdown) · [source 2](https://github.com/gibber-cc/gibberish/blob/v3/package.json).

#### OSS-20 · SuperCollider · P2

**Dépôt :** [supercollider/supercollider](https://github.com/supercollider/supercollider)
**Licence :** GPL-3.0. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** UGens avancés, synthèse, analyse et routage ; surtout référence et moteur externe OSC.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Processus séparé via OSC si besoin scénique ; intégration complète peu adaptée contrainte simple. **Effort estimé :** Grand.

**Cibles de code :** `README_WASM.md`, `server/`, `SCClassLibrary/`.

**Limites :** Très actif selon API. Le README actuel mentionne aussi navigateur/WASM : pas uniquement natif.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-12-18T11:55:54Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/supercollider/supercollider/blob/develop/README.md) · [source 2](https://github.com/supercollider/supercollider/blob/develop/COPYING).

#### OSS-21 · Tone.js · P2

**Dépôt :** [Tonejs/Tone.js](https://github.com/Tonejs/Tone.js)
**Licence :** MIT. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Patrons éprouvés de transport, scheduling, enveloppes, signaux, synthés et effets; tests audio.

**Chez Tripudium :** Moteur, contexte audio, transport et instruments déjà présents ; éviter les doublons.

**Réemploi proposé :** Modules ciblés et tests de référence, partage d'AudioContext **Effort estimé :** Moyen.

**Cibles de code :** `Tone/core/clock`, `Tone/source/buffer`, `Tone/effect`, `Tone/instrument`.

**Limites :** Tripudium possède déjà moteur/horloge/instruments; remplacer tout le moteur apporterait un doublon. Éviter deux transports ou deux contextes indépendants.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-17T04:56:29Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/Tonejs/Tone.js) · [source 2](https://github.com/Tonejs/Tone.js/blob/dev/README.md) · [source 3](https://github.com/Tonejs/Tone.js/blob/dev/LICENSE.md).

#### OSS-22 · WAM examples · P2

**Dépôt :** [WebAudioModules/wam-examples](https://github.com/webaudiomodules/wam-examples)
**Licence :** MIT à la racine; plugins/dépendances/assets à auditer individuellement. MIT racine ; plugins, moteurs tiers et assets à auditer individuellement.

**Apport :** Chaîne de plugins et état sauvegardable; exemple gain/delay/fuzz/MIDI; future extension de sons sans éditer tout index.html.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Un plugin démonstrateur local et hôte minimal **Effort estimé :** Moyen à grand.

**Cibles de code :** `packages/WamExample`, `packages/template_midi_parammgr`, `packages/midiOutput/src/MidiOutputNode.js`, `packages/midiSequencer/src`.

**Limites :** La licence MIT racine ne rend pas les moteurs OB-Xd/tiers automatiquement MIT. JSON descriptor + modules + ressources gênent export monofichier si tout le catalogue est chargé.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2025-11-02T09:17:29Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/webaudiomodules/wam-examples) · [source 2](https://github.com/webaudiomodules/wam-examples/blob/master/README.md) · [source 3](https://github.com/webaudiomodules/wam-examples/blob/master/LICENSE).

#### OSS-23 · WAM SDK · P2

**Dépôt :** [webaudiomodules/sdk](https://github.com/webaudiomodules/sdk)
**Licence :** MIT déclaré package.json; pas de fichier LICENSE à la racine lors de l'audit. MIT déclaré dans package.json ; pas de LICENSE racine lors de l'audit, notices à consolider avant vendor.

**Apport :** Convention commune d'AudioNode, paramètres, MIDI/automation et état pour plugins Web Audio.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Hôte et protocole optionnels **Effort estimé :** Moyen.

**Cibles de code :** `src/WamNode.js`, `src/WamProcessor.js`, `src/WebAudioModule.js`.

**Limites :** Vérifier distribution exacte/notices avant vendor; SDK observé version 0.0.12 et dernier push 2024. Licence du SDK indépendante de chaque plugin.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2024-07-26T13:31:11Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/webaudiomodules/sdk) · [source 2](https://github.com/webaudiomodules/sdk/blob/master/package.json) · [source 3](https://github.com/webaudiomodules/sdk/blob/master/README.md).

#### OSS-24 · WebChucK · P2

**Dépôt :** [ccrma/webchuck](https://github.com/ccrma/webchuck)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Pont JS vers langage fortement temporisé, remplacement de shreds, variables globales, capteurs et HID.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Backend facultatif à prototyper seulement si DSP maison devient limitant. **Effort estimé :** Grand.

**Cibles de code :** `src/Chuck.ts`, `src/hid/Hid.ts`, `src/accel/Accel.ts`, `src/webchuck_host.js`.

**Limites :** Intégration web documentée ; lourd comparé à un algorithme isolé. Poussée API 2026-04.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-04-19T22:51:47Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/ccrma/webchuck/blob/main/LICENSE) · [source 2](https://chuck.stanford.edu/webchuck/tutorial/).

#### OSS-25 · ZzFX · P2

**Dépôt :** [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX)
**Licence :** MIT. Code du synthétiseur MIT ; presets/exemples tiers à considérer à part.

**Apport :** Génération compacte de sons courts et effets, précalculés en buffers sans banque externe.

**Chez Tripudium :** Synthèse et palette d'instruments déjà riches ; retenir une couleur réellement nouvelle.

**Réemploi proposé :** Module léger optionnel ou adaptation de génération de buffers. **Effort estimé :** Petit.

**Cibles de code :** `ZzFX.js`, `ZzFXMicro.min.js`.

**Limites :** Effets courts, pas remplacement du moteur musical. Aucun gain sonore ou CPU mesuré ici.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-11-03T03:17:17Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/KilledByAPixel/ZzFX/blob/master/README.md) · [source 2](https://github.com/KilledByAPixel/ZzFX/blob/master/LICENSE).

#### OSS-26 · Flocking · P3

**Dépôt :** [lichen-community-systems/Flocking](https://github.com/lichen-community-systems/Flocking)
**Licence :** MIT OU GPL-2.0. Choix MIT ou GPL2 explicite; README de maintenance lu.

**Apport :** Format de synthé sérialisable comme inspiration uniquement.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Écarter comme moteur de production Tripudium. **Effort estimé :** Grand.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** README : plus maintenu, pas AudioWorklet, mal adapté graphiques interactifs lourds. Poussée récente ne vaut pas maintenance active.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-09-15T19:33:48Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/lichen-community-systems/Flocking/blob/main/README.md) · [source 2](https://github.com/lichen-community-systems/Flocking/blob/main/MIT-LICENSE.txt).

#### OSS-27 · genish.js · P3

**Dépôt :** [gibber-cc/genish.js](https://github.com/gibber-cc/genish.js)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Référence bas niveau pour optimiser une chaîne DSP et comprendre la gestion de mémoire.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Source technique complémentaire, pas dépendance prioritaire. **Effort estimé :** Grand.

**Cibles de code :** `src/`.

**Limites :** Dernière poussée API 2021-06 ; ancien outillage à considérer.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2021-06-08T20:25:51Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/gibber-cc/genish.js) · [source 2](https://github.com/gibber-cc/genish.js/blob/wasm/LICENSE).

#### OSS-28 · Overtone · P3

**Dépôt :** [overtone/overtone](https://github.com/overtone/overtone)
**Licence :** MIT actuel ; vérifier ressources historiques individuellement. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Bibliothèque d'idées d'instruments et de structuration live ; utile comme référence sonore.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Designs isolés ou contrôle externe ; pas nouvelle pile Clojure dans Tripudium. **Effort estimé :** Grand.

**Cibles de code :** Documentation/architecture ; aucun fichier précis retenu.

**Limites :** LICENSE courant MIT malgré champ API Other ; anciens designs embarqués ailleurs peuvent avoir autre licence.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-01-24T09:04:34Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/overtone/overtone/blob/master/LICENSE) · [source 2](https://github.com/overtone/overtone).

### Composition, harmonie et temps musical — 3 projets

#### OSS-29 · Tonal · P1

**Dépôt :** [tonaljs/tonal](https://github.com/tonaljs/tonal)
**Licence :** MIT pour packages et documentation ; AGPL-3.0 pour site/apps ; données walking-bass-figures non commerciales de recherche. docs/LICENSE couvre packages/ et site/content/docs. site/ hors docs est AGPL. site/lib/walking-bass-figures.ts relève de conditions distinctes ; absent des packages npm.

**Apport :** Conduite des voix, modèles de voicings, fractions exactes du temps musical et conversion des positions en secondes.

**Chez Tripudium :** Accords, gammes et voicings existent ; enrichir la conduite des voix et la représentation précise du temps.

**Réemploi proposé :** Paquets MIT ciblés ou fonctions adaptées avec notices ; exclure le site et ses données de la reprise permissive. **Effort estimé :** Petit à moyen.

**Cibles de code :** `packages/voicing`, `packages/voice-leading`, `packages/time`, `packages/beat-map`, `packages/events`.

**Limites :** beat-map et events sont expérimentaux 0.x, non inclus dans tonal principal ; voicing-dictionary déprécié. Tonal décrit la musique sans produire le son.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-12-18T09:22:12Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/tonaljs/tonal/blob/main/README.md) · [source 2](https://github.com/tonaljs/tonal/blob/main/docs/LICENSE) · [source 3](https://github.com/tonaljs/tonal/blob/main/site/LICENSE).

#### OSS-30 · TS-Tonnetz · P2

**Dépôt :** [edelveart/TypeScriptTonnetz](https://github.com/edelveart/TypeScriptTonnetz)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Pour enrichir direction harmonique : transformations PRL conservant des notes communes, cycles et parcours. Ne garantit pas à lui seul les meilleurs renversements/voicings.

**Chez Tripudium :** Voicings et accords déjà présents; transformations néo-riemanniennes non démontrées.

**Réemploi proposé :** Petit module optionnel ou adaptation ciblée avec attribution. **Effort estimé :** Moyen.

**Cibles de code :** `src/ts-tonnetz.ts`, `src/test/ts-tonnetz.test.ts`.

**Limites :** README indique explicitement préservation de deux notes communes, pas nécessairement voice-leading. Déjà intégré Topos.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-06-22T05:47:32Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/edelveart/TypeScriptTonnetz/blob/main/README.md) · [source 2](https://github.com/edelveart/TypeScriptTonnetz/blob/main/LICENSE).

#### OSS-31 · Zifferjs · P2

**Dépôt :** [amiika/zifferjs](https://github.com/amiika/zifferjs)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Ratios, cents, divisions égales d'octave et gammes non 12-TET pour une future extension microtonale. Parser inspiré Scala, import complet .scl non démontré.

**Chez Tripudium :** Microtonalité explicitement absente.

**Réemploi proposé :** Port isolé après tests ; ne pas reprendre aveuglément conversion MIDI pitch bend. **Effort estimé :** Moyen.

**Cibles de code :** `src/scale.ts`, `src/parser/scala.pegjs`, `src/test/scale.test.ts`.

**Limites :** README WIP, dernière poussée 2024-01. src/tonnetz.ts réexporte désormais ts-tonnetz.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2024-01-03T10:22:24Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/amiika/zifferjs/blob/main/LICENSE) · [source 2](https://github.com/amiika/zifferjs/blob/main/src/scale.ts) · [source 3](https://github.com/amiika/zifferjs/blob/main/src/parser/scala.pegjs).

### Samples, analyse et montage audio — 8 projets

#### OSS-32 · web-audio-beat-detector · P1

**Dépôt :** [chrisguttandin/web-audio-beat-detector](https://github.com/chrisguttandin/web-audio-beat-detector)
**Licence :** MIT. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** S3 : retourne tempo, BPM et offset estimé du premier beat; apporte une phase initiale à la bibliothèque de disques.

**Chez Tripudium :** Tempo des disques déjà mesuré ; offset du premier beat utile, sans garantie de downbeat ni grille variable.

**Réemploi proposé :** Deuxième analyseur permissif en préparation du bac; comparer sa phase au calage Tripudium et laisser correction manuelle. **Effort estimé :** Petit à moyen.

**Cibles de code :** `src/factories/load-or-return-broker.ts`, `src/module.ts`, `src/tsconfig.json`, `src/worker/worker.ts`.

**Limites :** guess() estime le premier beat, pas le premier temps de mesure et pas une grille variable. Plage par défaut 90–180 BPM inadaptée aux niches 88–212 : régler minTempo/maxTempo par famille et vérifier demi/double tempo. Dépendances à auditer avant vendor.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-08-30T16:27:25Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/chrisguttandin/web-audio-beat-detector) · [source 2](https://github.com/chrisguttandin/web-audio-beat-detector/blob/master/README.md) · [source 3](https://github.com/chrisguttandin/web-audio-beat-detector/blob/master/LICENSE).

#### OSS-33 · aubio · P2

**Dépôt :** [aubio/aubio](https://github.com/aubio/aubio)
**Licence :** GPL-3.0-or-later. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Détection d'attaques, tempo et hauteur; segmentation automatique samples et mesure indépendante.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Outil d'analyse natif séparé **Effort estimé :** Moyen.

**Cibles de code :** `src/onset`, `src/tempo`, `src/pitch`.

**Limites :** Natif C, liaison navigateur à produire; GPL. Utile pour validation plutôt qu'import immédiat.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-04-10T16:42:19Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/aubio/aubio) · [source 2](https://github.com/aubio/aubio/blob/master/README.md) · [source 3](https://github.com/aubio/aubio/blob/master/COPYING).

#### OSS-34 · Essentia.js · P2

**Dépôt :** [mtg/essentia.js](https://github.com/MTG/essentia.js)
**Licence :** AGPL-3.0 (licences commerciales via Essentia). AGPL, avec voie commerciale annoncée séparément par Essentia.

**Apport :** Analyse plus complète de tempo/tonalité/caractéristiques; référence pour vérifier beatgrid et sélection de transitions.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Banc comparatif séparé avant choix de licence **Effort estimé :** Moyen à grand.

**Cibles de code :** `src`, `examples`, `index.js`.

**Limites :** Pas un composant MIT à fondre dans le monolithe. Algorithmes JS pas tous testés selon README; coût WASM et calcul à mesurer.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2025-12-10T15:49:01Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/MTG/essentia.js) · [source 2](https://github.com/MTG/essentia.js/blob/master/README.md) · [source 3](https://github.com/MTG/essentia.js/blob/master/LICENSE).

#### OSS-35 · Meyda · P2

**Dépôt :** [meyda/meyda](https://github.com/meyda/meyda)
**Licence :** MIT. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Descripteurs chroma, MFCC, flux, brillance pour comparer candidats et caractériser les disques.

**Chez Tripudium :** Énergie/graves/brillance déjà présents ; comparer seulement les descripteurs nouveaux.

**Réemploi proposé :** Fonctions pures à adapter dans un Worker / extraction hors ligne **Effort estimé :** Petit à moyen.

**Cibles de code :** `src/extractors/chroma.ts`, `src/extractors/mfcc.ts`, `src/extractors/spectralFlux.ts`, `src/featureExtractors.ts`, `src/utilities.ts`, `src/windowing.ts`.

**Limites :** Le wrapper temps réel src/meyda-wa.ts utilise ScriptProcessorNode. Les fonctions ne fournissent pas seules une grille de beats ni une tonalité fiable. Tripudium a déjà énergie/graves/brillance; prioriser les descripteurs nouveaux.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2024-07-15T23:28:43Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/meyda/meyda) · [source 2](https://github.com/meyda/meyda/blob/main/README.md) · [source 3](https://github.com/meyda/meyda/blob/main/LICENSE.md) · [source 4](https://github.com/meyda/meyda/blob/main/src/meyda-wa.ts).

#### OSS-36 · Rubber Band · P2

**Dépôt :** [breakfastquay/rubberband](https://github.com/breakfastquay/rubberband)
**Licence :** GPL-2.0-or-later ou licence commerciale. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Moteur C++ de référence pour comparer étirement et pitch; traitements natifs de fichiers.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Banc externe / pont natif **Effort estimé :** Grand.

**Cibles de code :** `rubberband`, `src`.

**Limites :** Portage navigateur et compatibilité de redistribution à traiter; pas le premier choix permissif pour monofichier.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-09T15:57:25Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/breakfastquay/rubberband) · [source 2](https://github.com/breakfastquay/rubberband/blob/default/README.md) · [source 3](https://github.com/breakfastquay/rubberband/blob/default/COPYING).

#### OSS-37 · SoundTouchJS · P2

**Dépôt :** [cutterbl/SoundTouchJS](https://github.com/cutterbl/SoundTouchJS)
**Licence :** MPL-2.0. MPL-2.0 actuelle ; fichiers modifiés et assets de démonstration demandent leur traitement.

**Apport :** Alternative de time stretch et pitch; worklets distincts SoundTouch, phase vocoder et correction de formants.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Banc comparatif, dépendance distincte si choisie **Effort estimé :** Moyen.

**Cibles de code :** `packages/audio-worklet`, `packages/phase-vocoder-worklet`, `packages/formant-correction-worklet`, `packages/worklet-base`.

**Limites :** Licence actuelle MPL-2.0 vérifiée dans LICENSE, pas MIT ni l'ancienne étiquette LGPL. Les fichiers modifiés et les assets de démo demandent leur propre traitement.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-08-03T17:39:09Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/cutterbl/SoundTouchJS) · [source 2](https://github.com/cutterbl/SoundTouchJS/blob/master/README.md) · [source 3](https://github.com/cutterbl/SoundTouchJS/blob/master/LICENSE).

#### OSS-38 · Versilian Community Sample Library · P2

**Dépôt :** [sgossner/VCSL](https://github.com/sgossner/VCSL)
**Licence :** CC0-1.0. Collection CC0 ; conserver la provenance déjà documentée dans Tripudium.

**Apport :** Étendre des articulations choisies et maintenir une banque légère à partir de sources connues.

**Chez Tripudium :** Déjà utilisée et créditée dans README et docs/timbres-sources.json.

**Réemploi proposé :** Sélection de samples avec manifeste de provenance et comparaison audio. **Effort estimé :** Petit à moyen.

**Cibles de code :** `README.md`, `articulations à sélectionner`.

**Limites :** Pas une découverte ; ne pas importer la collection entière. Normalisation, boucles et échantillonnage à vérifier.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-01-14T20:39:39Z.
**Antériorité :** Déjà documenté dans le README de Tripudium.

**Sources primaires :** [source 1](https://github.com/sgossner/VCSL/blob/master/README.md) · [source 2](https://github.com/sgossner/VCSL/blob/master/LICENSE).

#### OSS-39 · wavesurfer.js · P2

**Dépôt :** [katspaugh/wavesurfer.js](https://github.com/katspaugh/wavesurfer.js)
**Licence :** BSD-3-Clause. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Édition claire des régions d'entrée/sortie, boucles et coupes, zoom waveform, spectrogramme.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Composants UI connectés aux buffers/repères existants **Effort estimé :** Moyen.

**Cibles de code :** `src/plugins/regions.ts`, `src/plugins/timeline.ts`, `src/plugins/spectrogram.ts`, `src/renderer.ts`.

**Limites :** C'est un affichage/lecteur, pas un moteur de beatmatching ou d'effets. Ne pas doubler le décodage et l'horloge; gros fichiers nécessitent pics pré-calculés.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-16T08:37:01Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/katspaugh/wavesurfer.js) · [source 2](https://github.com/katspaugh/wavesurfer.js/blob/main/README.md) · [source 3](https://github.com/katspaugh/wavesurfer.js/blob/main/LICENSE).

### MIDI, synchronisation et régie — 6 projets

#### OSS-40 · WebMidi.js · P1

**Dépôt :** [djipco/webmidi](https://github.com/djipco/webmidi)
**Licence :** Apache-2.0. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** C1/C3 : messages clock/start/continue/stop/songposition, notes et sortie horodatée; base propre de synchronisation matérielle.

**Chez Tripudium :** Contrôleurs, suivi et relais du pupitre MIDI existent. Le chantier vise notes live et horloge externe, pas l'ajout initial du MIDI.

**Réemploi proposé :** Couche MIDI ciblée ou adaptateur réimplémenté à partir du protocole **Effort estimé :** Moyen.

**Cibles de code :** `src/Input.js`, `src/Output.js`, `src/OutputChannel.js`, `src/Enumerations.js`.

**Limites :** Ce wrapper ne fournit pas à lui seul un asservissement de tempo/phase (PLL). Tripudium doit gérer conversion temps audio/performance, débranchement, note-off, boucles et propriété de l'horloge.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-16T16:26:01Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/djipco/webmidi) · [source 2](https://github.com/djipco/webmidi/blob/master/README.md) · [source 3](https://github.com/djipco/webmidi/blob/master/LICENSE.txt).

#### OSS-41 · Ableton Link · P2

**Dépôt :** [Ableton/link](https://github.com/Ableton/link)
**Licence :** GPL-2.0-or-later ou licence propriétaire. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** C4 : tempo, phase, beat et transport commun avec logiciels/instruments compatibles.

**Chez Tripudium :** Pont local existant ; Link absent selon inventaire courant.

**Réemploi proposé :** Pont natif local avec messages horodatés **Effort estimé :** Grand.

**Cibles de code :** `include/ableton/Link.hpp`, `examples`.

**Limites :** C++ et réseau UDP : pas un import JS qui marche directement dans une page. Le pont doit transmettre temps/phase et compenser latence. Licence à traiter.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-17T13:44:37Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/Ableton/link) · [source 2](https://github.com/Ableton/link/blob/master/README.md) · [source 3](https://github.com/Ableton/link/blob/master/LICENSE.md).

#### OSS-42 · Mixxx · P2

**Dépôt :** [mixxxdj/mixxx](https://github.com/mixxxdj/mixxx)
**Licence :** GPL-2.0 selon COPYING. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Référence métier pour moteur Auto DJ, transitions, grilles, quantisation, keylock, mappings contrôleurs.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Étudier les mécanismes et comparer les comportements; outils séparés **Effort estimé :** Grand pour portage.

**Cibles de code :** `src/engine`, `src/analyzer`, `res/controllers`.

**Limites :** Application native complète; copier quelques gros fichiers C++ n'en fait pas un composant navigateur. Les mappings et sous-composants peuvent avoir notices propres.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-18T12:24:53Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/mixxxdj/mixxx) · [source 2](https://github.com/mixxxdj/mixxx/blob/main/README.md) · [source 3](https://github.com/mixxxdj/mixxx/blob/main/COPYING).

#### OSS-43 · norns · P2

**Dépôt :** [monome/norns](https://github.com/monome/norns)
**Licence :** GPL-3.0. Code principal GPL ; scripts, moteurs et dépôts liés peuvent porter leurs propres licences.

**Apport :** Instrument programmable avec séparation contrôle/DSP, scripts de performance, MIDI/grid et manipulation de samples.

**Chez Tripudium :** Synthèse, samples et MIDI existent ; intérêt dans les gestes d'instrument et de boucle.

**Réemploi proposé :** Référence d'interaction ou matériel externe. **Effort estimé :** Grand pour portage.

**Cibles de code :** `matron`, `crone`, `lua`.

**Limites :** Cible principale Raspberry Pi ; softcut et scripts externes ne sont pas une bibliothèque navigateur automatiquement réutilisable.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-12-11T21:54:57Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/monome/norns/blob/main/readme.md) · [source 2](https://github.com/monome/norns/blob/main/LICENSE.txt).

#### OSS-44 · Orca · P2

**Dépôt :** [hundredrabbits/Orca](https://github.com/hundredrabbits/Orca)
**Licence :** MIT. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Grille de petites opérations indépendante du synthétiseur ; utile comme source externe de commandes/scènes et pour nouvelles formes de séquençage visuel.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Pont de contrôle externe ou module de séquenceur optionnel. **Effort estimé :** Moyen.

**Cibles de code :** `desktop/sources/scripts/core/operator.js`, `desktop/sources/scripts/core/library.js`, `desktop/sources/scripts/core/io/midi.js`, `desktop/sources/scripts/core/io/osc.js`.

**Limites :** Ce n'est pas un synthétiseur. Versions navigateur, Electron, C et petites machines.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2025-11-16T18:19:05Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/hundredrabbits/Orca/blob/main/README.md) · [source 2](https://github.com/hundredrabbits/Orca/blob/main/LICENSE.md).

#### OSS-45 · ossia score · P2

**Dépôt :** [ossia/score](https://github.com/ossia/score)
**Licence :** GPL-3.0-or-later et licences tierces. Application principale GPL3+ ; nombreux plugins/composants tiers sous notices distinctes.

**Apport :** Régie interactive, scénarios, automation OSC/MIDI/DMX, ISF/Faust et liaison entre logiciels audiovisuels.

**Chez Tripudium :** Spout, NDI et OSC existent ; scénarios multimédia et lumières sont des extensions possibles.

**Réemploi proposé :** Outil externe par protocoles ou modèle de conduite scénique. **Effort estimé :** Grand pour portage ; moyen pour liaison.

**Cibles de code :** `README.md`, `src/plugins`.

**Limites :** Application native de scénarios beaucoup plus vaste que le monofichier ; réemploi de composants et dépendances à auditer.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-12-18T11:54:55Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/ossia/score/blob/master/README.md) · [source 2](https://github.com/ossia/score/blob/master/LICENSE.txt).

### Visuels et projection — 6 projets

#### OSS-46 · Butterchurn · P2

**Dépôt :** [jberg/butterchurn](https://github.com/jberg/butterchurn)
**Licence :** MIT pour moteur. MIT du moteur, sans extension automatique aux presets/textures externes.

**Apport :** S2 : ping-pong de textures, feedback/warp, transition de paramètres de visuels; moteur MilkDrop WebGL.

**Chez Tripudium :** Déjà inventorié ; cible nouvelle concrète : feedback cohérent entre aperçu, sorties et pont.

**Réemploi proposé :** Extraire mécanismes de rendu ou moteur optionnel **Effort estimé :** Moyen à grand.

**Cibles de code :** `src/rendering/renderer.js`, `src/rendering/shaders/warp.js`, `src/rendering/blendPattern.js`, `src/audio/audioProcessor.js`.

**Limites :** Déjà inventorié; vraie nouveauté serait du code de feedback testé dans aperçu/sorties/pont. Presets/textures téléchargés n'héritent pas automatiquement de MIT; ne pas aspirer une collection au hasard.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-04-20T01:09:52Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/jberg/butterchurn) · [source 2](https://github.com/jberg/butterchurn/blob/master/README.md) · [source 3](https://github.com/jberg/butterchurn/blob/master/LICENSE) · [source 4](https://github.com/jberg/butterchurn/blob/master/src/audio/audioProcessor.js).

#### OSS-47 · cables.gl · P2

**Dépôt :** [cables-gl/cables](https://github.com/cables-gl/cables)
**Licence :** MIT déclaré package.json; documentation officielle confirme runtime des patches MIT. MIT du runtime selon package et documentation ; patches publics et assets distincts.

**Apport :** Graphe de visuels et export de patches autonomes, opérateurs et surfaces modulaires.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Patches exportés/licenciés ou inspiration UX **Effort estimé :** Grand pour éditeur.

**Cibles de code :** `src/core/index.js`, `src/core`, `src/corelibs`.

**Limites :** Déjà inventorié. Chaque patch public et asset conserve sa propre licence. Installer tout l'éditeur est contraire au format léger actuel.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-18T11:20:58Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/cables-gl/cables) · [source 2](https://github.com/cables-gl/cables/blob/develop/README.md) · [source 3](https://github.com/cables-gl/cables/blob/develop/package.json).

#### OSS-48 · Hydra synth · P2

**Dépôt :** [hydra-synth/hydra-synth](https://github.com/hydra-synth/hydra-synth)
**Licence :** AGPL-3.0. AGPL du moteur ; exemples et médias séparés.

**Apport :** S2 : feedback, modulation et composition de buffers vidéo; gestuelle live de visuels.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Expérience externe ou réimplémentation indépendante des principes **Effort estimé :** Moyen.

**Cibles de code :** `src`, `README.md`.

**Limites :** Déjà inventorié. Il faut conserver synchronisation des trois chemins de rendu et limiteur de flashs Tripudium. Code AGPL, pas simple bibliothèque permissive.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-07-16T18:47:51Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/hydra-synth/hydra-synth) · [source 2](https://github.com/hydra-synth/hydra-synth/blob/main/README.md) · [source 3](https://github.com/hydra-synth/hydra-synth/blob/main/LICENSE).

#### OSS-49 · projectM · P2

**Dépôt :** [projectM-visualizer/projectm](https://github.com/projectM-visualizer/projectm)
**Licence :** LGPL-2.1-or-later. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Visualiseur MilkDrop natif pour pont/OBS, base de comparaison visuelle.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Module natif externe optionnel **Effort estimé :** Grand.

**Cibles de code :** `src/libprojectM`.

**Limites :** Déjà inventorié; aucun preset n'est livré avec la bibliothèque. Licences des packs séparées; peu d'intérêt à porter quand Butterchurn existe côté WebGL.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-16T23:20:07Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/projectM-visualizer/projectm) · [source 2](https://github.com/projectM-visualizer/projectm/blob/master/README.md) · [source 3](https://github.com/projectM-visualizer/projectm/blob/master/COPYING).

#### OSS-50 · audioMotion-analyzer · P3

**Dépôt :** [hvianna/audioMotion-analyzer](https://github.com/hvianna/audioMotion-analyzer)
**Licence :** AGPL-3.0-or-later selon README. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Analyseur spectral visuel haute résolution, comparateur/metering d'interface.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Banc séparé ou inspiration présentation **Effort estimé :** Petit à moyen.

**Cibles de code :** `src/audioMotion-analyzer.js`.

**Limites :** Le studio a déjà analysers/visuels. AGPL et apport moins prioritaire que phase de beatgrid ou synchronisation matérielle.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-07-19T19:08:01Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/hvianna/audioMotion-analyzer) · [source 2](https://github.com/hvianna/audioMotion-analyzer/blob/master/LICENSE).

#### OSS-51 · VEDA · P3

**Dépôt :** [fand/veda](https://github.com/fand/veda)
**Licence :** MIT. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Édition GLSL en direct, textures/vidéo et uniforms audio; idées de hot reload de shader.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Étudier le moteur vedajs et ses exemples **Effort estimé :** Moyen.

**Cibles de code :** `packages`, `vedajs-examples`.

**Limites :** Dernier push observé 2022-09-03; environnement Atom historique. Pas une fondation récente sans reprise de maintenance.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2022-09-03T04:31:09Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/fand/veda) · [source 2](https://github.com/fand/veda/blob/main/README.md) · [source 3](https://github.com/fand/veda/blob/main/LICENSE.md).

### Collaboration et modèles de projet — 6 projets

#### OSS-52 · Weft Loom · P1

**Dépôt :** [alaca/weft-loom](https://github.com/alaca/weft-loom)
**Licence :** AGPL-3.0-or-later. Application AGPL comme Strudel.

**Apport :** Paquet projet contenant code+sons+provenance ; édition visuelle qui réécrit le code ; export stems ; échanges à deux.

**Chez Tripudium :** Confirmé sur e3d6a8d : la prise .tripu ne transporte pas les fichiers des samples personnels, conservés dans le navigateur local.

**Réemploi proposé :** Idées à réimplémenter ; format portable est gain concret pour samples de l'utilisateur. **Effort estimé :** Moyen pour paquet, grand pour collaboration.

**Cibles de code :** `src/library/songfile.ts`, `src/library/recorder.ts`, `src/song/edits.ts`, `src/jam/protocol.ts`.

**Limites :** Desktop Tauri et dev navigateur ; source songfile.ts lue, JSON versionné/base64, traitement par tranches pour éviter gel UI.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-10-23T12:28:30Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/alaca/weft-loom/blob/main/README.md) · [source 2](https://github.com/alaca/weft-loom/blob/main/LICENSE) · [source 3](https://github.com/alaca/weft-loom/blob/main/src/library/songfile.ts).

#### OSS-53 · Estuary · P2

**Dépôt :** [dktr0/estuary](https://github.com/dktr0/estuary)
**Licence :** GPL-3.0. Licence racine ou déclaration officielle; vérifier dépendances et assets avant incorporation.

**Apport :** Sessions d'ensemble réseau, espaces partagés et apprentissage ; une réponse au gap édition multiple.

**Chez Tripudium :** Pas d'absence supposée sans comparaison; voir apport ciblé.

**Réemploi proposé :** Étudier protocoles et UX ; service séparé ou réimplémentation pour collaboration. **Effort estimé :** Grand.

**Cibles de code :** `client/`, `common/`.

**Limites :** Client Haskell/GHCJS et serveur, beaucoup plus lourd que monofichier local.

**Vérification :** GitHub API metadata + fichier licence/README ; lecture code ciblée pour modules prioritaires ; aucun produit exécuté Poussée GitHub observée : 2026-07-07T21:14:33Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/dktr0/estuary/blob/dev/README.md) · [source 2](https://github.com/dktr0/estuary/blob/dev/LICENSE).

#### OSS-54 · Flok · P2

**Dépôt :** [munshkr/flok](https://codeberg.org/munshkr/flok)
**Licence :** GPL-3.0-or-later. Éditeur GPL3+ ; langages intégrés et favicon sous notices distinctes.

**Apport :** Référence d'édition collaborative P2P pour musique et graphismes live.

**Chez Tripudium :** Édition partagée absente ; déjà cité dans docs/composition.md.

**Réemploi proposé :** Idées UX et protocoles à réimplémenter, ou outil séparé. **Effort estimé :** Grand.

**Cibles de code :** `README.md`, `architecture collaborative historique`.

**Limites :** GitHub archivé, développement Codeberg. Aucun nouvel accès Codeberg ; état actuel non vérifié au-delà de l'annonce du déplacement.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2025-06-18T21:40:41Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/munshkr/flok/blob/main/README.md) · [source 2](https://github.com/munshkr/flok/blob/main/LICENSE.txt).

#### OSS-55 · GridSound · P2

**Dépôt :** [gridsound/daw](https://github.com/gridsound/daw)
**Licence :** AGPL-3.0 pour dépôt daw. AGPL du dépôt daw ; service qualifié de half open-source, backend et sous-modules distincts.

**Apport :** DAW WebAudio, piano roll, arrangement, édition et historique UI.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Comparer parcours d'édition et architecture **Effort estimé :** Grand.

**Cibles de code :** `src`, `serviceWorker.js`, `.gitmodules`.

**Limites :** README dit half open-source : ne pas affirmer que tout service/backend est OSS. Sous-modules et assets à auditer. Autre philosophie que performance générative Tripudium.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-07T18:39:36Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/gridsound/daw) · [source 2](https://github.com/gridsound/daw/blob/main/LICENSE) · [source 3](https://github.com/gridsound/daw/blob/main/README.md).

#### OSS-56 · openDAW · P2

**Dépôt :** [andremichelle/openDAW](https://github.com/andremichelle/openDAW)
**Licence :** AGPL-3.0-or-later ou licence commerciale. Licence analysée du code ou de la distribution citée ; dépendances et assets à vérifier dans le périmètre exact de reprise.

**Apport :** Architecture DAW navigateur Rust/WASM+AudioWorklet, transactions undo, modèle projet, OPFS, échanges DAWproject, analyse dans workers.

**Chez Tripudium :** Comparer au code courant avant d'annoncer une fonction absente ; voir l'apport ciblé.

**Réemploi proposé :** Comparer architecture et UX, éventuellement application distincte **Effort estimé :** Grand pour réutilisation.

**Cibles de code :** `introduction.md`, `packages/lib/box`, `packages/lib/dsp`, `packages/lib/fusion`, `packages/lib/inference`, `packages/studio/core-wasm`, `crates`.

**Limites :** Produit plus proche d'un DAW d'édition que de l'autopilote algorave; fort intérêt modèle projet/undo, pas reprise globale sans choix AGPL. Vérifier chemins concrets avant portage.

**Vérification :** README, fichier de licence ou package.json, metadata archived/pushed_at; chemins précis inspectés surtout pour priorités. pushed_at n'est pas une promesse de maintenance. Poussée GitHub observée : 2026-12-18T11:21:43Z.
**Antériorité :** URL non retrouvée dans la base ni le README ; ce n'est pas une affirmation de nouveauté absolue.

**Sources primaires :** [source 1](https://github.com/andremichelle/openDAW) · [source 2](https://github.com/andremichelle/openDAW/blob/main/LICENSE) · [source 3](https://github.com/andremichelle/openDAW/blob/main/introduction.md).

#### OSS-57 · Yjs · P2

**Dépôt :** [yjs/yjs](https://github.com/yjs/yjs)
**Licence :** MIT. CRDT sous MIT ; providers, serveurs, éditeurs et assets ont leur périmètre.

**Apport :** Texte et données partagés, édition concurrente, historique, curseurs et travail hors ligne.

**Chez Tripudium :** Édition à plusieurs absente ; gérer séparément synchronisation du code et de la musique.

**Réemploi proposé :** Collaboration optionnelle en conservant le mode local autonome. **Effort estimé :** Grand pour expérience complète.

**Cibles de code :** `src`, `Y.Text`, `Y.Map`, `UndoManager`.

**Limites :** Synchroniser du texte ne synchronise pas l'audio ; définir transport, maître de tempo, validation et quantification.

**Vérification :** README, licence et métadonnées enregistrés et vérifiés par root ; fusion sans nouvelle recherche. Poussée GitHub observée : 2026-12-14T17:17:21Z.
**Antériorité :** Déjà mentionné dans la base précédente.

**Sources primaires :** [source 1](https://github.com/yjs/yjs/blob/main/README.md) · [source 2](https://github.com/yjs/yjs/blob/main/LICENSE).

## Limites de la recherche

Les fiches indiquent des capacités documentées et des cibles de reprise. Elles ne garantissent ni compatibilité directe, ni gain de performance, ni qualité musicale. Les fichiers simplement repérés par arborescence restent à lire avant un portage. Toute incorporation doit conserver les notices et examiner les dépendances exactes de la version choisie.

Les sources réellement récupérées et les essais locaux sont distingués dans les dossiers [Walzer](walzer/README.md) et [Signalsmith](signalsmith/README.md). Le catalogue n'affirme pas que les 57 logiciels ont été exécutés.

### Piste écartée des suites entièrement libres

RNBO pris comme environnement complet : l'outil de création n'est pas une suite entièrement open source. Le moteur support et les exports ont des régimes distincts ; source officielle et détail conservés dans le JSON.
