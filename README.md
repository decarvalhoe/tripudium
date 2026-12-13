# Tripudium

*Tripudium* : danse rituelle romaine où l'on frappe le sol du pied en cadence.

Scène d'algorave en direct dans le navigateur. Un autopilote écrit et joue le code à l'écran ;
on clique dans le code pour prendre la main. Un seul fichier, `index.html`, sans dépendance
ni compilation : Web Audio pour le son, WebGL2 pour les visuels (la police vient de Google Fonts).

## Lancer

Ouvrir `index.html` dans un navigateur récent, ou :

```sh
python3 -m http.server 8000
```

## Jouer

Une ligne par voix : un nom, un motif d'une mesure, des réglages.

```
bpm 134
scale a phrygian
visu tunnel rouge
kick "x*4" dist .3
hat "x(11,16)" gain "[.6 .25]*8"
acid "0 0 7 0 <3 5> 0 1 8" fast 2 cut 400..2600/8 reso 16 delay .3 every 4 rev
```

| Raccourci | Effet |
| --- | --- |
| Ctrl+Entrée | évaluer, à la mesure suivante |
| Ctrl+. | lancer ou arrêter |
| Ctrl+M | couper la ligne du curseur |

Le vocabulaire complet est dans le bouton « Aide ». Le set de l'autopilote est le tableau `SET`
au début du script.

Attention : visuels très contrastés et rapides.
