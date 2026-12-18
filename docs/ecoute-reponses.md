# Évaluer les propositions musicales en situation

Le test porte sur une voix dans son mix. L’objectif est de pouvoir reconnaître le morceau, entendre une réponse et avoir envie de rester sur le motif suivant. Les mesures techniques ne décident pas du goût.

## Essai en scène

Lancer Auto, ouvrir Agent puis Écriture musicale et choisir Proposer sur A. Choisir une voix active dans le titre. **Réponse locale** travaille sur la partition sans consulter de fournisseur. Pour essayer un modèle, autoriser le partage sur cette platine et activer le fournisseur dans Agent. Les modalités sont dans le [guide d’écriture](ecriture-musicale.md).

| Niche | Intention | À surveiller à l’oreille |
| --- | --- | --- |
| Peak Time | Garder l’entrée du thème et résoudre l’appel près de l’accord | Les notes ajoutées coupent-elles la tenue du stab ou brouillent-elles le retour du kick ? |
| Hypnotic | Déplacer une réponse par trois doubles croches quand le motif s’y prête | La cellule reste-t-elle perceptible avec la FM et les silences de la voix voisine ? |
| București deep/dub | Dégager la queue du delay et la réponse de basse | Les notes de passage effacent-elles le creux entre deux frappes ? |
| Dalston acid | Jouer la relance de la 303 en place, avec des sauts d’octave possibles | La nouvelle note tombe-t-elle bien sous l’accent, le filtre et le glissé existants ? |

**Écarter** laisse le set en cours et n’ajoute aucun refus artistique. **Mémoriser le refus** concerne la proposition d’une seule voix active du modèle ou du générateur local. La mémoire reste consultable et modifiable dans le navigateur. Le motif de refus « répétition » permet de reconnaître le même dessin malgré un changement de réglage. La remarque libre reste sur le poste.

## Ce que juge le studio

- Le générateur examine jusqu’à huit variantes et garde les premières attaques du thème, les groupes de notes simultanées et les silences des autres mesures. Le premier accord d’une mesure peut être long. Une note ajoutée doit respecter sa durée.
- Sur la voix ciblée, il compare les événements calculés après les transformations de la partition. Il tient compte des hauteurs déjà présentes, des demi-tons qui se chevauchent, des grands sauts, du nombre d’attaques et de la place du kick. Le nombre affiché compte les notes jouées, y compris les notes simultanées d’un accord.
- Le travail local peut porter sur deux mesures actives non consécutives, dans une phrase de quatre ou huit mesures. Les pauses écrites restent en place. Le modèle peut s’abstenir avec deux mesures de silence. Une réponse surchargée ou incomplète peut être adaptée. Le studio le signale et montre le code résultant avant accord en mode Proposer.
- Pour une écriture libre du modèle, une augmentation marquée des dissonances tenues ou des doublures kick/basse appelle une validation du DJ, y compris en mode Diriger. Une phrase qui a changé entre proposition et départ est recontrôlée. Le timbre et les réglages de la phrase d’arrivée restent en place pour une modification de motif. L’API manuelle et le client conservent leur liberté d’écriture.
- Les boucles verrouillées, les sélecteurs imbriqués et les rythmes que la grille ne peut représenter peuvent conduire à une abstention. La cible peut également être muette à l’arrivée. Le contrôle des hauteurs porte sur les notes de la partition. Il ne mesure ni la justesse du timbre, ni les résonances du delay, ni la perception du public.

## Écoute à l’aveugle

Avec Chrome, Node.js et playwright-core disponibles, exécuter depuis la racine du projet dans un dossier de sortie neuf.

```sh
node outils/ecoute-reponses.cjs extraits
node outils/ecoute-aveugle.cjs extraits ecoute.html
```

Pour une reprise ciblée, ajouter par exemple `peakTek:918 hypnotic:4242` à la première commande. Les fichiers WAV et JSON restent locaux. Le lecteur peut aussi intégrer des copies FLAC sans perte portant le même nom. Il fonctionne ensuite sans réseau.

Le banc compare le motif local fixe de la PR 38 et la nouvelle réponse locale dans le même arrangement. Les deux utilisent la même version des instruments et du master. Les essais de Qwen se font séparément. Chaque titre comporte trois paires de deux mesures, aux mesures 25, 49 et 81. Une ligne mélodique active est privilégiée, avec repli sur une voix disponible. La ligne peut changer entre les trois sections. Chaque extrait est normalisé à −21 LUFS, avec un contrôle de crête vraie sous −1 dBTP.

1. Écouter les côtés A et B dans les trois sections. Basculer au même endroit dans la boucle avec les touches A et B. Changer de section avec 1, 2 et 3.
2. Appuyer sur M au premier instant gênant. Noter ce qui a changé musicalement et indiquer si le défaut est éliminatoire.
3. Garder A ou B, refuser les deux ou les déclarer équivalentes. Le lecteur révèle la répartition après le vote. Exporter les décisions en JSON. Elles restent indépendantes de la mémoire du set.

Chaque niche a trois graines de travail et trois réservées à la comparaison. Le seuil pilote proposé dans [#28](https://github.com/decarvalhoe/tripudium/issues/28) est de quatre préférences sur six pour la nouvelle réponse dont deux sur les graines réservées, sans défaut éliminatoire. Aucune validation d’écoute n’est présumée. Une transition A/B complète, les breaks et le développement sur la durée demandent un essai en scène.

## Périmètre par niche

[L’atelier](atelier.md) distingue 43 niches après traitement de București et Peak Time. Ensemble elles forment les 45 niches du catalogue. Les huit styles généraux portent le total à 53 entrées. L’API `language.schema` conserve la liste `niches` et détaille chaque entrée dans `catalogue` avec sa portée et son approche de réponse. Les quatre exemples ci-dessus forment le premier banc d’écoute. Le [bilan des 45 niches](dialogue-niches.md) explique le classement des variantes et les contrôles de transition.
