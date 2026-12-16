# Schéma de la base de composition

Un lot = un fichier `lots/<lot>.json`, UTF-8, avec cinq listes. Tout le texte rédigé est en français.

```json
{
  "sources":   [{"url":"https://…","titre":"…","auteur":"…","type":"article|interview|forum|video|social|doc|livre|etude|cours","langue":"en","acces":"lue|partielle|resume"}],
  "conseils":  [{"niches":["forestPsy"],"axe":"basse","conseil":"…","parametres":{"bpm":"148-152","note":"…"},"pourquoi":"…","exemple":"Artiste, Titre (facultatif)","tripudium":"ligne de code ou réglage (facultatif)","sources":["https://…"],"nature":"fait|pratique|avis"}],
  "ecoutes":   [{"niches":["forestPsy"],"artiste":"…","titre":"…","annee":2010,"ecouter":"ce qu'il faut entendre","sources":["https://…"]}],
  "materiel":  [{"niches":["*"],"nom":"…","type":"synthe|boite|effet|plugin|echantillons|logiciel|controleur|reference","gratuit":true,"licence":"…","usage":"…","sources":["https://…"]}],
  "createurs": [{"niches":["*"],"nom":"…","plateforme":"YouTube|Instagram|TikTok|SoundCloud|Reddit|Patreon|site|autre","url":"https://…","apport":"…","sources":["https://…"]}]
}
```

## Axes

`rythme kick basse percussion groove harmonie melodie synthese texture voix espace arrangement transition mixage master methode`

## Accès

- `lue` : la page a été ouverte par un outil de lecture, qui en rend souvent un compte rendu et non le texte brut. Revoir la page avant de s'appuyer sur une valeur critique.
- `partielle` : une partie seulement a été lue.
- `resume` : seul un résultat de recherche a été vu. Une vidéo dont seuls le titre ou la description ont été vus est `resume`.

## Règles

- Chaque entrée cite au moins une URL présente dans `sources` du même lot. Une URL n'est jamais devinée.
- Un conseil dit quoi faire, avec une valeur ou un geste précis quand la source en donne. Les valeurs viennent de la source.
- Reformuler. Aucun paragraphe, parole, MIDI, échantillon ou fichier recopié.
- `nature` : `fait` (mesure, documentation, fiche technique), `pratique` (méthode décrite par un producteur ou un tutoriel), `avis` (forum, préférence).
- `tripudium` est une proposition de ce projet, pas une affirmation de la source. Les mots du langage doivent exister.
- `moteur` (facultatif) : consigne en phrase pour Tripudium. `controle` (facultatif) : réserve relevée à la vérification.
- `niches: ["*"]` vaut pour tous les styles.
