# Le passage entre deux titres en code live

## Première écoute

Lancer **Hypnotic** en code live continu avec la graine 4242, en ajoutant `?live=hypnotic&set=128.peak.4242` à l’adresse du studio. Dans **Auto → Agent**, laisser **Relais par voix** coché. Écouter une première phrase, puis **Avancer** si l’on souhaite rapprocher le passage. Le repère « grave m. » donne la mesure de bascule prévue. Sur *Hollow → Grotto*, suivre la place laissée entre les deux voix FM, puis le retour de la voix principale.

Décocher **Relais par voix** pour retrouver l’arrangement initial à la prochaine phrase de huit mesures. La touche **M**, hors des champs de saisie, rend la main en maintenant la lecture. Le relais couvre les [45 niches du code live continu](dialogue-niches.md). Le jeu manuel, les disques de la banque et le mode hybride gardent leur arrangement.

## Ce que change l’agent

- **Avant le passage**, à partir de seize mesures de la transition, une demande de variation vise la fin audible du motif. Le classement avantage une réponse courte avec une résolution proche de l’accord courant. Le DJ conserve le choix entre Observer, Proposer et Diriger.
- **Pendant le passage**, le studio compare les attaques, hauteurs et durées calculées sur les partitions A et B, par phrases de huit mesures. Il tient compte des silences, des masques, du solo et du niveau des pistes. Les kicks alignés et les basses qui se recouvrent donnent normalement la priorité au titre sortant puis à l’entrant à mi-parcours. Les demi-tons prolongés et les doublures de mélodie peuvent céder la place à la voix prioritaire. Deux voix denses dans un même registre peuvent alterner par mesure. Hypnotic inverse l’appel par groupes de deux mesures autour du pivot. Dalston peut annoncer sa réponse dès la dernière mesure avant le pivot.
- **Après le passage**, pendant huit mesures, une variation monodique peut reprendre le mouvement des dernières notes du titre précédent. Le studio conserve au plus trois intervalles, cherche des degrés voisins dans la nouvelle gamme et préserve le début du motif. Le rappel est une possibilité parmi les réponses classées. Il dépend de la présence d’une ligne exploitable et d’une demande de variation.

Le studio écrit les silences dans les `mask` de la partition. Les choix de filtrage, d’égalisation et de fondu du set continuent de s’appliquer. La paire doit recompiler avant son remplacement. Un échec garde les deux partitions initiales. Les lignes tenues par le DJ, les solos et les boucles sont prioritaires. Deux gestes protégés peuvent donc maintenir un conflit. Le calcul utilise la grille de la partition. Il ne mesure pas la réverbération ni les queues de basse sur la sortie audio.

Dans `score.read`, `handoff` signale la proximité du passage et `relay` décrit la décision en cours, les voix touchées et les éventuels conflits protégés. Le nouveau champ envoyé au modèle dans `writing.relay` donne uniquement la phase, la distance en mesures et la durée. Le contour du titre précédent reste local. Avec un modèle local ou par abonnement, actualiser le relais du poste pour bénéficier de cette indication. Le moteur de transition fonctionne aussi sans fournisseur.

## Écoute comparative

Le lecteur autonome compare le même passage avec et sans la répartition des voix. Il contient quatre mesures avant, l’intégralité du passage, puis quatre mesures après. Les deux rendus utilisent les mêmes titres et le même tempo. L’ordre A/B est tiré au sort à la fabrication du lecteur. Les lettres désignent les versions du mix complet, indépendamment des platines du studio.

| Niche | Titres | Graine | BPM | Passage | Point à écouter |
| --- | --- | --- | --- | --- | --- |
| Hypnotic | Hollow → Grotto | 4242 | 130 | 32 mesures | Les deux voix FM se répondent-elles sans casser la transe ? |
| Dalston | Dalston Lane → Resonance | 141425 | 142 | 16 mesures | L’annonce de l’acid garde-t-elle son élan au changement de basse ? |
| București | Umbră → Calcar | 731 | 124 | 16 mesures | Le grave reste-t-il souple sous les accords ? |
| Peak Time | Impact Zone → Main Floor | 918 | 136 | 16 mesures | L’entrée du second thème est-elle lisible et le timbre convaincant ? |

**1**, **2** et **3** rejoignent le départ, les deux mesures qui précèdent l’échange du grave et la fin du passage. **A** et **B** changent de version au même instant. **M** marque une mesure dans le lecteur. Écouter les deux, noter le défaut le plus gênant et exporter le JSON. Un double refus est possible. Ces notes restent sur le poste.

### Refaire les rendus

Avec Chrome, Node et `playwright-core`, depuis la racine du dépôt, choisir un dossier vide distinct des extraits de [réponses musicales](ecoute-reponses.md).

```sh
node outils/ecoute-relais.cjs ecoute-transitions
node outils/ecoute-aveugle.cjs ecoute-transitions transitions.html
```

Pour une autre paire, ajouter par exemple `hypnotic:4242` à la première commande. Le générateur crée deux WAV stéréo à 44,1 kHz et une fiche JSON par paire. Le lecteur accepte aussi les copies FLAC de même nom. Régénérer ces copies après tout changement des WAV.

Les huit rendus de travail sont alignés à −20 LUFS intégrés, avec une crête vraie maximale de −6,5 dBTP. Sur le premier temps de la bascule, la variation mesurée dans le grave va de −0,27 dB sur Hypnotic à +1,29 dB sur Dalston. Mesure par transformée de Fourier de la moyenne stéréo sur un temps, entre 32 et 120 Hz. Le changement sur Peak Time est faible, −0,02 dB sur ce repère. Ces mesures servent à repérer des écarts de niveau. La qualité des timbres, la cohérence mélodique et la préférence de mix restent à juger à l’écoute. Les comparaisons isolent l’arrangement du passage et ne contiennent aucune réponse d’un fournisseur.

### Contrôles reproductibles

- `node tests/relais.cjs` examine vingt phrases sur huit passages A → B et B → A, les doublures, les masques déjà présents, les mains du DJ, la préparation et la durée du rappel.
- `node tests/lecture-relais.cjs` joue une transition Hypnotic de 32 mesures dans Chrome, suit le grave et le fondu, puis vérifie le retour manuel.
- `node tests/favoris-relais.cjs` accélère seize écritures des deux partitions avec trois favoris par platine, deux brouillons, une sélection et un défilement propres à chaque éditeur.

Les quatre paires constituent des essais de travail. Les votes sur d’autres graines, le contrôle physique et la répétition longue restent suivis dans les issues [#28](https://github.com/decarvalhoe/tripudium/issues/28), [#30](https://github.com/decarvalhoe/tripudium/issues/30) et [#32](https://github.com/decarvalhoe/tripudium/issues/32).
