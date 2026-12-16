# Cinq gestes du live

Dans **Composition → Techniques → Deconstruct Lab**, les liens 07 à 11 ouvrent une session temporaire dans un autre onglet. Clique sur **Jouer**. Les deux platines suivent la même partition. **A · Sans** retire un seul paramètre. **B · Avec** le rétablit. Clique sur le nom du paramètre en haut de l’éditeur pour le sélectionner dans B. Modifie-le, puis clique sur **Évaluer B**. Exporte la session pour la garder.

Pour jouer sur ton propre code, sélectionne une voix dans **Techniques**, clique sur la carte puis évalue la platine. Les cinq paramètres acceptent des valeurs de 0 à 1 et des courbes du langage live. La valeur 0 désactive le geste. Les cartes sont disponibles dans toutes les niches. Le directeur autonome applique les règles d’arrangement ci-dessous dans **București · deep dub**. Depuis le 16 décembre, `pickup`, `dubsend`, `shuttle` et `sweep` servent aussi dans d’autres niches, et [sept études de plus](recolte.md) suivent la même méthode.

## Ce qui a été étudié

Dans les [180 fiches](ressources-musicales.json), 108 renvoient à des publications de Deconstruct Lab, 5 aux ateliers de Techno Lessons 001 et 67 à d’autres références. La [méthode de collecte](atelier-bucuresti.md) précise les limites du relevé. Certaines publications sont des visuels ou des annonces. Plusieurs illustrent la même technique.

Dans l’archive, les cinq arrangements de 50 mesures isolent les étapes du travail. Les 34 fichiers MIDI donnent les événements et leurs durées à 960 impulsions par noire. Les 5 WAV permettent de mesurer les timbres. Les 11 documents décrivent notamment les routages et les automations absents du MIDI. Les réglages de synthèse et les choix d’écriture qui suivent sont des adaptations de Tripudium. Le moteur synthétise ses propres retours. Aucun média, texte de cours ou fichier MIDI de l’archive ne lui est nécessaire.

## 07 · La relance de basse

Le passage de huit à dix notes sur deux mesures pourrait faire croire que deux notes suffisent. Le changement décisif concerne aussi l’espace laissé au kick. À 132 BPM, la médiane de durée passe de 154,83 à 85,23 ms. Les levées mesurées durent 45,93 ms.

- À pleine intensité, `pickup` vise 0,75 double croche sur un appui, 0,405 sur la levée et 1,65 sur la réponse, dans la limite de la place écrite. Les quatre contretemps ont des poids relatifs de 1, 0,57, 0,76 et 0,91. La coupure suit l’accent.
- Le directeur cherche une place libre au dixième pas sur seize. Une fois sur deux, le dernier contretemps peut remonter d’un à trois demi-tons vers la gamme. Le glissement agit sur les oscillateurs. Un sample importé garde sa propre hauteur et une courbe `bend` écrite par le DJ reste prioritaire.
- Avec le même tempo et la même hauteur de départ, écoute la fin de la deuxième mesure. Dans le mix témoin de la graine 22, on passe de 28 à 32 attaques sur huit mesures. Les basses longues restent à l’écart du procédé.

## 08 · La réponse dub

Le motif de départ n’a que deux frappes en deux mesures. La répétition vient du retour. À 132 BPM, trois doubles croches durent 340,91 ms. À 124 BPM, elles durent 362,90 ms.

- `dubsend` alimente six répétitions finies. Le premier niveau vaut 0,65 fois l’envoi. Chaque répétition multiplie le niveau par 0,54 et la coupure du passe-bas par 0,74, à partir de 3 kHz. L’alternance droite-gauche rend la décroissance plus lisible.
- Le kick audible abaisse le retour de 12 dB. Après 18 ms, le gain remonte et récupère 90 % de l’écart en 110 ms. Un kick muet laisse l’écho tranquille.
- Le directeur cherche une attaque libre entre basse, caisse claire, accord et soliste. Il remplace le délai ordinaire de cette voix et laisse au plus une frappe par mesure. Sur la graine 9, 40 attaques sèches deviennent 7. En manuel, espace les frappes avant d’ouvrir cet envoi.

## 09 · Le charley décalé

Dans les deux clips à 133 BPM, les seize coups d’appui restent en place. Chacun des seize coups intermédiaires glisse de 48 impulsions, soit 22,56 ms. Les deux clips partagent les mêmes vélocités. L’articulation se lit aussi dans les pistes séparées et le guide.

- `shuttle 1` donne un rapport de 60/40. Le moteur interpole depuis le swing existant, atténue les fluctuations de jeu sur cette grille et conserve le retard explicite de la piste. Les subdivisions ternaires restent libres.
- Les frappes d’appui ont une fenêtre de 55 ms. Les intermédiaires tombent à 25 ms et à 58/88 de l’accent. La dernière réponse du deuxième tour remonte à 78/88. Les sons naturellement plus brefs peuvent finir avant la fermeture.
- Compare d’abord `hat "x*16" shuttle 1` et la même ligne à 0. Le directeur peut aussi combler une place laissée vide. La graine 1 passe de 40 à 48 coups.

## 10 · L’accord en mouvement

Le clip à 134 BPM tient cinq notes sur huit mesures, soit 14,328 s. Le guide fait évoluer la couleur alors que les hauteurs restent fixes.

- `sweep` donne à chaque canal son propre filtre. Le centre est à 980 Hz et l’excursion à pleine profondeur va d’environ 718 à 1 339 Hz sur huit mesures. La droite précède la gauche de 36°. Le niveau dérive de ±4 % sur quatre mesures.
- Essaie `pad "[0,2,4,6]" slow 8 sweep 1`. Dans le titre de la graine 37, le directeur garde les changements harmoniques toutes les deux mesures. Les accords restent ouverts jusqu’au suivant et le balayage continue sur la phrase. Sur une nappe plus courte le mouvement s’entend par fragments.
- Écoute les mesures 2 et 6 au casque puis vérifie en mono. Les hauteurs changent avec l’harmonie du titre, indépendamment des filtres.

## 11 · La pièce du kick

Le kick et le retour de référence ont tous deux leur maximum spectral près de 53 Hz. Ce pic ne suffit pas à déduire la note perçue. Le retour mesuré concentre 99,8 % de son énergie entre 35 et 190 Hz. Cette valeur décrit le fichier source.

- `undertow` envoie le kick de la platine vers une pièce mono synthétique de 840 ms, après une double croche. Un passe-haut à 35 Hz et un passe-bas à 190 Hz encadrent la matière. Une saturation douce et un second passe-bas contrôlent les harmoniques.
- À chaque kick audible, ce retour baisse de 14,4 dB puis récupère 90 % de l’écart en 112 ms après une tenue de 10 ms. Le directeur réserve l’effet aux suspensions sans basse et évite les kicks les plus longs. Les deux derniers temps ferment l’envoi pour libérer la reprise.
- En manuel, coupe la basse avant d’essayer `kick "x*4" decay .22 undertow .5`. Le choix de superposer des graves reste au DJ.

## Quand le directeur renonce

Cette partie décrit București, où les gestes sont écrits dans les notes. Les autres styles peuvent aussi les recevoir, avec [leurs propres limites](recolte.md#ce-que-le-moteur-refuse).

Un titre peut garder son jeu initial, poser une question, développer une seule idée, laisser une phrase sèche puis revenir à une intensité différente. L’instrumentation, le motif et les silences déterminent l’éligibilité. Les cinq gestes automatiques sont écartés dans les recouvrements du set continu et dans les zones de transition repérées du mix hybride. Les queues déjà déclenchées restent naturelles. Lors de la préécoute, répéter le même geste que le titre précédent coûte 2,5 points aux candidats compatibles. La continuité harmonique et l’échange du grave passent avant ce critère.

Le directeur local écrit les décisions dans le code, qui reste enregistrable en Prises. Les agents facultatifs reçoivent une indication musicale courte, limitée par la place disponible après l’harmonie. Il n’y a ni entraînement de modèle ni envoi de l’archive.

| Fiches rapprochées | Traduction musicale |
| --- | --- |
| DL061 et DL063 | L’accent ouvre le filtre de basse. La deuxième mesure accueille une réponse plus longue. |
| DL013, DL030, DL031 et DL033 | On enlève des frappes pour laisser vivre l’écho. On ferme l’envoi grave avant la reprise. |
| DL003, DL006 et DL051 | La conduite des voix préexistante conserve les notes communes. La nouvelle couleur de filtre peut évoluer indépendamment. |
| DL062 et DL064 | Les dialogues de bois et de basse préexistants ménagent des places que l’écho peut occuper. |
| DL074, DL075 et DL090 | Les rotations impaires préexistantes s’accompagnent d’une variante pour les ostinatos dépouillés. Une coupure évolue sur 17 mesures sans relancer le motif à chaque bloc de huit. |
| DL081 et DL091 | La correspondance entre fréquence et hauteur est vérifiée séparément. À la4 = 440 Hz, 41,2 Hz est proche de mi1. |

## Vérifier ce qu’on entend

Dans le lecteur de comparaison, **Piste + kick** lit la même écriture avec et sans le paramètre. Le kick de référence est abaissé de 12 dB, le grain de fond est coupé et la paire est alignée à −24 LUFS. Pour l’étude 11, le kick est la piste elle-même. **Mix complet** compare le générateur précédent et le nouveau à graine, tempo, tonalité et énergie identiques, à −18 LUFS. Si aucune page antérieure n’est fournie au banc, ce second test conserve aussi la même écriture. La démo modifiable dans le studio utilise le mix entier et retire un seul paramètre sur A. Les niveaux de la console y restent libres.

Le test `tests/gestes.cjs` contrôle le signal hors ligne et l’éditeur Chrome. Dans les phases 6 et 8 de 512 graines de 128 mesures, les 1 024 phrases donnent 173 relances, 98 réponses dub, 159 charleys, 123 balayages et 65 pièces du kick. Sur les 512 phrases de phase 6, 96 restent sans ces cinq gestes. Il s’agit d’une couverture des branches du générateur. La qualité du résultat musical se juge à l’écoute.

Pour reproduire le lecteur, utiliser Chrome, Node, `playwright-core` et FFmpeg. Fournir une copie de confiance de la page antérieure pour inclure le changement d’écriture dans la comparaison du mix. Le banc de référence utilise le fichier `index.html` du commit `43e0680`.

```sh
node tests/gestes.cjs
node tests/bucuresti.cjs
node outils/gestes.cjs /tmp/banc /tmp/page-avant.html
node outils/ecoutes-gestes.cjs /tmp/banc /tmp/ecoute
```

Le dossier de sortie contient `Ouvrir.html`, les vingt extraits en FLAC, les cinq partitions, les mesures de niveau et le studio autonome. Le lien du set continu apparaît si un lecteur `Ecouter.html` est présent. Aucune connexion à un modèle n’est requise.
