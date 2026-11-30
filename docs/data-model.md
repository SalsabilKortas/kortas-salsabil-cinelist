# CineList – Modèle de données

## Entité Media (film ou série)

| Champ    | Type                                  | Exemple     |
|----------|---------------------------------------|-------------|
| id       | number                                | 1           |
| title    | string                                | "Inception" |
| type     | `movie` \| `series`                   | movie       |
| genre    | string                                | Sci-Fi      |
| year     | number                                | 2010        |
| synopsis | string                                | ...         |
| status   | `to_watch` \| `watching` \| `watched` | watched     |

## Entité Review (avis)

| Champ     | Type                | Exemple       |
|-----------|---------------------|---------------|
| id        | number              | 1             |
| mediaId   | number (FK → Media) | 1             |
| author    | string              | "Salsabil"    |
| rating    | number (1 à 10)     | 8             |
| comment   | string              | "Great movie" |
| createdAt | date                | 2026-11-30    |

## Relation

Un Media possède plusieurs Review (1-N). Une Review appartient à un seul Media.

## Routes de l'API

### Media
- `GET    /api/media` – liste des médias
- `GET    /api/media/:id` – détail d'un média
- `POST   /api/media` – créer un média
- `PUT    /api/media/:id` – modifier un média
- `DELETE /api/media/:id` – supprimer un média
- `GET    /api/media/:id/reviews` – avis d'un média

### Review
- `GET    /api/reviews` – liste des avis
- `GET    /api/reviews/:id` – détail d'un avis
- `POST   /api/reviews` – créer un avis
- `PUT    /api/reviews/:id` – modifier un avis
- `DELETE /api/reviews/:id` – supprimer un avis