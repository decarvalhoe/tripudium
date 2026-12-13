# Carnet d’écoute de Tripudium

Les huit styles d’origine restent disponibles. Chaque étude ajoute un parcours de set, une écriture pour huit voix et une entrée dans **Composer**. Pour essayer un set sans charger ni écraser la dernière session, ouvre un lien d’écoute et clique sur **Lancer le set**. La graine du set pilote la suite des titres. Celle du compositeur sert à travailler un seul titre.

| Étude | Écoute | État |
| --- | --- | --- |
| 01 · București, minimal deep et dub | [4 min 08](https://decarvalhoe.github.io/tripudium/?ecoute=roDub) · [58 min 50](https://decarvalhoe.github.io/tripudium/?ecoute=roDub&long=1) | Rendu court et deux passages de basse écoutés, parcours long vérifié par programme |

La première série vise seize études. L’ordre de travail privilégie des pratiques de club distinctes. Les références servent à dégager des contraintes de jeu. Les notes, les timbres et les réglages sont des propositions originales. Aucune piste de référence n’est importée, aucune mesure audio n’est attribuée aux disques cités.

## 01 · București, minimal deep et dub

### Où porter l’oreille

- [Barac, *When We See One EP*, critique de Resident Advisor](https://ra.co/reviews/22809). Sur *Maintain Eye Contact*, la voix intervient dans le dialogue rythmique. Ici un son de bois bref répond à la basse en laissant des trous entre les phrases.
- [Melodie, *Echo Rhythm EP*, Resident Advisor](https://ra.co/reviews/16963). L’économie de la ligne acide d’*Acid Sunday* inspire une cellule courte qui réapparaît au-dessus des percussions. Les accords de Tripudium jouent sur les septièmes et les neuvièmes.
- [Petre Inspirescu, RA.193, enregistré à Fabric](https://ra.co/podcast/193). Le mouvement entre minimal, house et techno suggère de faire monter la densité du jeu en gardant le tempo. [Vlad Caia et Priku dans XLR8R](https://xlr8r.com/features/romania-exquisitely-elusive/) décrivent les durées étendues et les possibilités de mélanger les disques sur la longueur.
- [*Mixing Microhouse*, Attack](https://www.attackmagazine.com/technique/tutorials/mixing-microhouse/) et [El Choop, conception d’accords dub, Ableton](https://www.ableton.com/en/blog/designing-dub-chords-in-ableton-live-with-el-chooppizza-hotline/) donnent deux pistes de travail sur la séparation des percussions et le filtrage des répétitions. Ici, le retour d’écho est filtré et le grave reste centré.

### Jouer et mixer

Choisir **București · deep dub** dans **Set live**. Le plan long à 124 BPM déroule huit titres de 256 mesures. Chaque titre se développe sur 32 phrases de huit mesures. Deux titres peuvent partager un centre dorien, puis le suivant déplace ce centre d’une quinte. Le moteur garde le kick droit et fait tourner le rim sur cinq, sept ou neuf doubles croches. Les variations de vélocité, les réponses de basse et les accords ne décalent pas tous ensemble.

Dans **Composer**, pars de la graine **413**. Verrouille la batterie, change seulement la basse et écoute en alternance *Empreinte* et *Suspension*. Pour une entrée manuelle sur B, préécoute les percussions, ouvre les accords pendant la deuxième phrase et échange le grave au milieu. L’entrée **Dub · 32** automatise les quatre phases. Baisse l’écho de la piste *dub* pour un relais plus sec. **M** suspend le pilote et **Maj + M** reprend sur la platine dominante.

### Essai reproductible

- [Plan court](sets/Bucuresti-124.json), graine **541**, trois titres en fa, fa et do doriens. Le premier relais commence vers 1 min 02, le second vers 2 min 04. À 1 min 33, écouter la place laissée au bois par la première basse. À 2 min 35, le changement de tonique ressort davantage. Le son court du grave laisse entendre le retour des accords.
- `node tests/studies.cjs roDub - bucaresti.wav` rend les 128 mesures utiles en stéréo à 48 kHz dans Chrome. Mesure avec `ffmpeg -i bucaresti.wav -af ebur128=peak=true -f null -` sur le WAV de travail de 247,88 s. Niveau intégré de −15,7 LUFS, crête vraie de −3,3 dBTP, plage de dynamique de 2,2 LU. Le master du banc de test est à 0,795. Les liens d’écoute démarrent à 32 %. Les bruits synthétiques peuvent légèrement varier entre deux rendus.
- Les huit titres longs ont été générés et contrôlés sur 1 824 mesures de set, chevauchements déduits. Les 128 graines testées dans le compositeur ont donné 126 motifs mélodiques, 80 progressions et 45 empreintes rythmiques de basse sur la section testée. Cette diversité ne préjuge pas de la qualité de chaque tirage.
- Le test de régie prend la main vers 20 % du fondu et la rend après avoir dépassé le centre. B poursuit son titre puis A accueille le suivant. Les messages FLX4 sont simulés. L’écoute porte sur des extraits du rendu court. Il reste à éprouver la durée complète en conditions de club avec le contrôleur physique et le système de diffusion.
