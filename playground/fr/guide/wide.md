---
wide: true
---

# Mise en page large

`wide: true` dans le frontmatter élargit la colonne de texte à toute la bande et masque le sommaire, pour les tableaux et les listes d'API qui ont besoin de place.

## Comparatif

| Jeton | Clair | Sombre | Utilisé par | Notes |
| --- | --- | --- | --- | --- |
| `--ff-color-accent` | `#1b6f75` | `#85ced1` | Liens, marqueurs, anneaux de focus | Remplacé en bloc par `ff.preset`. |
| `--ff-color-secondary` | `#e9e6df` | `#1f1e1c` | Sponsors | Un neutre plus profond : contraste par la valeur, pas par la teinte. |
| `--ff-color-rule` | gris filet | gris filet | Filets de section, tableaux, pied de page | S'estompe vers la droite sous chaque `h2`. |
| `--ff-motion-duration` | `0.2s` | `0.2s` | Transitions au survol | Ramené à zéro sous `prefers-reduced-motion`. |
| `--ff-layout-wide` | `76rem` | `76rem` | Accueil, navigation, pages larges | Définit aussi la bande extérieure de chaque page. |
