# Walzer : sources ciblées pour Tripudium

Ce dossier conserve **15 fichiers de code MIT de Walzer**, deux documents de référence, la licence originale et les notices pertinentes. Les sources sont copiées à l’identique au commit [`45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea`](https://github.com/DominikScholz/walzer/tree/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea). Le manifeste enregistre leur origine, leur taille et leur SHA-256.

Le dossier constitue une réserve de code et un petit banc de comparaison. Il ne modifie pas le moteur, l’interface ni le comportement de Tripudium. Les modules qui dépendent du reste de Walzer restent des références à adapter ; ce dossier ne constitue pas une installation de Walzer.

## Pourquoi ces éléments

Tripudium possède déjà des graines reproductibles, un compilateur de DSL, des événements par mesure, des contrôles mute/solo, des changements quantifiés, des exports et des tests audio. Les sources retenues permettent de comparer les invariants, les limites et les choix d’architecture. Leur présence ne signifie pas que ces fonctions manquent à Tripudium.

L’intérêt principal de Walzer est la séparation entre code de composition, partition JSON validée et rendu audio. Le moteur Rust/WASM est une piste à expérimenter séparément : il n’est pas copié ici, et son adoption n’est pas requise pour reprendre les bonnes idées.

## Exécuter le démonstrateur

Depuis la racine du dépôt :

```bash
node --test tests/opensource-walzer.cjs
```

Le test nécessite **Node.js 22.13 ou plus récent**, avec `node:module.stripTypeScriptTypes`. Il a été exécuté sur Node.js 24.24.0. Il ne demande ni installation npm, ni navigateur, ni accès réseau. Il retire uniquement les annotations TypeScript en mémoire puis exécute les trois modules autonomes suivants, sans modifier leurs fichiers :

- `upstream/src/core/seeded.ts` ;
- `upstream/src/ui/mixer.ts` ;
- `upstream/src/backends/timing.ts`.

Il vérifie la conservation des fichiers et leurs empreintes, l’indépendance du hasard par rapport à l’ordre des appels, les flux séparés, la continuité du bruit lent, les interactions mute/solo et le calcul des queues de release, delay, réverbération et samples. Ce sont des tests de fonctions et de provenance ; ils ne valident pas le son rendu par Walzer ni une intégration dans Tripudium. Les annotations de type ne sont pas vérifiées par cette exécution.

Les tests lisent les SHA-256 du manifeste. Ils détectent un fichier changé accidentellement, mais ne remplacent pas une comparaison avec le commit amont si quelqu’un modifie simultanément le fichier et son manifeste.

## Sélection et adaptations nécessaires

| Sources conservées | Ce qu’on peut reprendre | Ce qui doit être adapté ou fourni |
| --- | --- | --- |
| `src/core/seeded.ts` | Tirages purs indexés par temps musical, graine et numéro de tirage ; bruit lent déterministe | Tripudium utilise déjà `seeded()` et d’autres tirages reproductibles. Comparer les comportements avant toute substitution : changer l’algorithme modifierait les compositions existantes. Le temps Walzer est exprimé en mesures. |
| `src/ui/mixer.ts` | Mute/solo conservé par nom de piste, solo exclusif ou additif, restauration du mute après audition | Raccorder aux identités stables et aux deux platines de Tripudium. Le module ne produit aucun son et ne contient pas les fondus audio. |
| `src/backends/timing.ts` | Estimation explicite de la durée d’extinction des notes, samples et effets | Entrées au format Score v2 Walzer, en secondes. Adapter aux enveloppes, bus et samples de Tripudium. Les plafonds de 3 s pour le calcul live et de 15 s pour l’export sont des choix Walzer, pas des normes. |
| `src/score/types.ts`, `controls.ts`, `validate.ts` | Contrat JSON versionné, références contrôlées, nombres finis, limites de taille et de polyphonie | Ces trois fichiers forment une unité de validation sans package tiers à l’exécution. Ils valident Score v2, pas les sessions `.tripu` ni les objets du compilateur actuel. Conserver les règles métier de Tripudium. |
| `src/score/check.ts` | Validation d’un message de compilation complet : score, assets, avertissements et positions dans le code | Dépend encore de modules Walzer non copiés (`samples.ts`, `packs.ts`, types du compilateur). Le reprendre comme modèle ou adapter ses imports et son contrat ; il ne s’exécute pas seul ici. |
| `src/backends/wasm.ts`, `public/engine/worklet.js` | Préparer le remplacement pendant la lecture, basculer à la mesure, laisser finir les voix et les effets | Nécessite le moteur WASM, son ABI, le chargement des samples, des workers et des modules internes absents. Tripudium a déjà un transport quantifié ; comparer surtout l’extinction des anciens sons et la borne de moteurs retirés. |
| `web/sandbox.ts`, `web/compiler.worker.ts` | Séparer une compilation de JavaScript arbitraire du contexte de la page, avec origine opaque et CSP | Dépend du bundling Vite `virtual:compiler-script` et du compilateur Walzer absent. À considérer seulement si Tripudium accepte du JavaScript exécutable ou des plugins ; le DSL actuel ne devient pas du JavaScript pour profiter de ce dossier. |
| `src/ui/source-edit.ts`, `src/ui/chain.ts` | Éditer statiquement un gain ou une région de morceau sans exécuter le code | Dépend de Lezer et de la syntaxe JavaScript de Walzer. Tripudium dispose déjà d’édition graphique du code ; adapter l’approche au parser de son DSL, pas les positions syntaxiques telles quelles. |
| `src/core/theory.ts` | Noms de notes, gammes, accords, choix de voicings et conduite des voix | Dépend de `@tonaljs/scale-type` et `@tonaljs/voicing`, non installés ici. Comparer avec `docs/harmonie.md` et `tests/harmonie.cjs` avant d’ajouter une dépendance. |
| `scripts/verify-audio.ts` | Exemple de contrôle d’audibilité, peak, DC, valeurs finies, déterminisme, instants des notes et parité native/WASM | Script de référence uniquement : il réclame le dépôt Walzer complet, ses morceaux, samples, outils Node et binaires Rust/WASM. Réemployer les critères sur les propres scènes Tripudium. |

Tous les chemins de ce tableau sont relatifs à `upstream/`. Les imports des sources sont volontairement inchangés afin que les empreintes correspondent au commit cité. Le script de référence `verify-audio.ts` n’a pas été exécuté dans ce pack.

## Ordre conseillé de travail dans Tripudium

1. **Comparer les garanties déjà présentes.** Confronter les scénarios de ce démonstrateur aux tests `generation`, `audio`, `session`, `transport` et `code` existants. Ne pas présenter les seeds ou le mute/solo comme des nouveautés.
2. **Formaliser le contrat des événements.** Examiner si une partition sérialisable peut relier le DSL, les prises, l’autopilote et l’export, tout en conservant les comportements déjà validés. Les objets et le format de Walzer ne sont pas automatiquement compatibles.
3. **Vérifier les fins de notes et les transitions.** Tester une cymbale longue, un delay avec feedback, une note tenue et une succession rapide de modifications. Adapter la durée d’extinction au moteur actuel avant de considérer le WASM.
4. **Étendre le banc sonore à bon escient.** Les métriques d’amplitude et de calendrier sont utiles ; elles ne suffisent pas à garantir une qualité musicale. Garder les écoutes et les critères de composition du projet.

## Licences et provenance

- [`upstream/LICENSE`](upstream/LICENSE) conserve intégralement la licence MIT et le copyright de Dominik Scholz. Les fichiers Walzer restent soumis à cette notice lors d’une reprise ou redistribution.
- [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt) contient les sections Lezer et Tonal copiées des notices amont, avec une préface locale expliquant le périmètre. Leurs packages ne sont pas inclus. Le manifeste distingue cet extrait d’une copie intégrale.
- L’attribution du MurmurHash3 d’Austin Appleby, placé dans le domaine public selon le fichier amont, reste dans les commentaires de `seeded.ts`.
- Aucun son, binaire, package tiers ou code de dépendance copyleft n’est inclus dans ce pack. Les sources peuvent mentionner des dépendances ou des banques absentes ; une mention ou une chaîne de caractères n’est pas un import de leurs contenus.
- La documentation amont de licence est conservée pour le contexte. Elle couvre aussi des composants **non présents** ici : notamment les banques de samples et l’intégration native Firewheel. Elle ne signifie pas que tous ces composants ont été récupérés.

Pour ajouter ultérieurement des banques de sons, vérifier leur licence et conserver leur provenance à part. Walzer signale lui-même que Dirt-Samples n’a pas de licence globale vérifiée et que le pack `tidal-drum-machines` n’en publie pas ; ces banques ne sont pas reprises.

## Repères amont

- [Dépôt Walzer](https://github.com/DominikScholz/walzer)
- [Architecture au commit retenu](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/ARCHITECTURE.md)
- [API au commit retenu](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/API.md)
- [Licences au commit retenu](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/LICENSING.md)

Walzer partage des symboles de mini-notation avec Tidal/Strudel, mais sa documentation précise qu’il ne lance pas leurs programmes tels quels. Le dossier ne fournit pas de convertisseur entre ces langages et Tripudium.
