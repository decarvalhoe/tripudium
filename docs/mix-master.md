# Mixage, composition Peak Time et master

Révision du 15 décembre 2026. Le point de comparaison est le commit `7264bc8`. Les extraits de [l’étude Peak Time](peaktime.md) ont été produits avec les anciens réglages.

## La préécoute et les relais

Chaque titre entendu avant sa mise à l’antenne reçoit une correction de niveau et jusqu’à huit corrections de pistes. L’arrangement écrit d’abord ses gains. La console ajoute ensuite ces corrections une seule fois, avant le relais et les gestes protégés du DJ. Auparavant, 43 des 45 niches effaçaient ces corrections. Un titre qui démarre avant la fin de sa préécoute garde son niveau de départ. Les pistes coupées restent coupées.

Le relais de break conserve le charley de la seconde batterie. Les transitions piano gardent leur propre mouvement de percussions. Les écarts de niveau entre les deux titres ne doivent pas ramener au premier plan la basse ou la caisse claire qui vient de céder la place. Pour les fondus longs, le second thème s’efface davantage si la première platine joue une phrase mélodique et que la tonalité ou le mode change. Le DJ garde la priorité. Le moteur de mix hybride conserve ses propres règles.

Sur les transitions longues, filtrées et par échange, les corrections des deux égaliseurs de grave suivaient une droite en décibels. À mi-parcours, chaque côté perdait 12,5 dB. Les gains suivent désormais le sinus et le cosinus d’un même angle. Cette règle s’applique aux égaliseurs. Les faders, la phase et les notes réellement jouées influencent encore le niveau du grave aux enceintes.

## Peak Time à l’écoute

Sur le titre *Voltage*, la sirène glissait de plusieurs demi-tons pendant que des accords de percussion et des frappes métalliques occupaient le même espace. Elle reste disponible en code manuel. L’écriture automatique alterne maintenant les interventions du motif et du thème. Le break principal utilise les silences du thème pour faire entrer une nappe sur le même accord.

- Quand le grave tient la tonique, les accords sont choisis parmi les degrés I, III, IV et VI. Les voix se déplacent par renversements proches. Une basse mobile autorise d’autres cadences.
- La mélodie reprend le rythme et le contour du thème. Les notes s’appuient sur l’accord de deux mesures. Les attaques du motif et de la réponse occupent des mesures différentes. Les queues de réverbération et d’écho peuvent se croiser.
- Les sons percussifs métalliques et la basse saturée sont plus rares. Les timbres de la ligne principale et de sa réponse se distinguent. Les figures de batterie et les cinq formes de grave sont conservées.
- Les essais de diversité couvrent 128 graines du compositeur. Sur Peak Time, ils donnent 125 motifs, 36 progressions d’accords et 73 rythmes de basse distincts. Ces comptes ne mesurent pas la réussite musicale.

Les contraintes harmoniques concernent la composition automatique de Peak Time. Les autres niches gardent leurs gammes et leurs intentions, y compris les dissonances choisies. Un changement manuel, une substitution d’instrument ou une proposition externe peut s’écarter de ces choix. Les premières écoutes à refaire en salle concernent les transitions, la variété des appels sur un long set et les aigus des percussions.

## Profils du master

Le sélecteur **Pur / Live / Club** est accessible sur la console et dans **Studio → Master & FX**. Live est le réglage par défaut. Le profil est mémorisé dans la session du studio et reste un choix de diffusion lors de la relecture d’un fichier de code. Il ne modifie pas le format des prises.

Le même processeur traite la lecture, l’enregistrement du programme, les départs vidéo avec son, les écoutes de composition et l’export WAV. La préécoute des titres qui sert à l’agent mesure le signal avant master. Le signal de casque des platines reste séparé.

| Profil | Gain | Dynamique |
| --- | ---: | --- |
| Pur | 0 dB | Limiteur actif seul après les réglages de couleur et de largeur |
| Live | +2,6 dB | Compression douce, retour progressif |
| Club | +5,8 dB | Compression plus soutenue, retour plus rapide sur les crêtes isolées |

Le compresseur utilise un détecteur commun aux deux canaux. Il réduit le poids du grave dans le détecteur sans filtrer à nouveau le programme. Le limiteur examine les crêtes à quatre phases avec une interpolation sur 16 échantillons. Une fenêtre glissante et une rampe de gain préparent la réduction avant le transitoire. Le plafond visé est de −1,35 dBTP estimé. Le processeur retarde le programme de 208 échantillons à 48 kHz, soit 4,33 ms, hors latence de la carte et du navigateur.

Le niveau court terme utilise une pondération K sur les trois dernières secondes. Les crêtes et la réduction du limiteur sont actualisées toutes les 100 ms avant le volume général. Les mesures intégrées ci-dessous ont été vérifiées séparément avec FFmpeg. Une conversion ultérieure, par exemple en MP3, peut produire d’autres crêtes. La mesure de crête interpolée reste une estimation.

Le navigateur doit pouvoir charger un AudioWorklet. Sur une origine incompatible ou en cas de panne du processeur, le programme revient au compresseur natif suivi du plafond doux. Le panneau signale le mode de secours. Le traitement ne dépend d’aucun compte et fonctionne hors ligne.

## Mesures reproductibles

Le banc joue quatre mesures d’une section pleine à 48 kHz, avec le master à gain de sortie unitaire. Il effectue une préécoute réelle puis mesure le signal stéréo pondéré K, sans porte de mesure. Pour chaque niche, on prend la différence entre le niveau le plus élevé et le plus faible des trois graines. On calcule ensuite la moyenne de ces 45 écarts. Il s’agit d’un contrôle de stabilité sur ces extraits, sans mesure de la qualité des mélodies.

| État | Rendus | Écart moyen dans une niche | Plus grand écart |
| --- | ---: | ---: | ---: |
| Version publiée | 135 | 1,01 dB | 2,68 dB |
| Correction des gains avec l’ancien master | 135 | 0,39 dB | 1,05 dB |
| Version révisée, profil Live | 135 | 0,56 dB | 1,42 dB |

Sur un autre banc, dix arrangements Peak Time se suivent pendant 141 secondes. Le volume après traitement vaut 0,92. FFmpeg mesure −16,2 LUFS intégrés en Pur, −15,1 en Live et −13,1 en Club, avec une crête estimée à −1,9 dBTP dans les trois cas. Ces valeurs décrivent le banc. Le niveau d’un set dépend des titres, des effets, du mix et du volume choisi.

```sh
node tests/balance.cjs
node tests/set.cjs
node tests/peaktime.cjs
node tests/generation.cjs
node tests/master.cjs
node outils/controle-mix.cjs live.json index.html all 119,2307,30461 live
node outils/controle-mix.cjs club.json index.html peakTek,roDub,bristolRoll 119,2307 club
node outils/rendu.cjs voltage.wav --niche peakTek --graine 141226 --duree 64 --mesures 48
node outils/rendu.cjs bristol.wav --niche bristolRoll --graine 119 --duree 64 --mesures 72
node outils/profils.cjs pur.wav clean
node outils/profils.cjs live.wav live
node outils/profils.cjs club.wav club
ffmpeg -i voltage.wav -filter_complex ebur128=peak=true -f null -
```

Le contrôle de balance couvre 8 640 gains et 630 points de relais avec des corrections opposées. La suite des sets parcourt 49 792 mesures et 13 types de transition. Les essais du master utilisent des impulsions, des crêtes entre les échantillons et des signaux stéréo à 44,1, 48 et 96 kHz. Les tests Chrome ont été réalisés sans diffuser de son sur les sorties physiques. Ils ne valident ni la latence de la FLX4 sur ce poste, ni l’acoustique d’une salle.
