# CineList – Modèle de données

## Entité Media (film ou série) – catalogue commun

| Champ    | Type                | Exemple     |
|----------|---------------------|-------------|
| id       | number              | 1           |
| title    | string              | "Inception" |
| type     | `movie` \| `series` | movie       |
| genre    | string              | Science fiction |
| year     | number (1888 → année en cours) | 2010 |
| synopsis | string              | ...         |

Dans les réponses de l'API, un champ `status` est ajouté : c'est le statut de l'utilisateur connecté (`null` sinon).

## Entité Review (avis)

| Champ     | Type                | Exemple       |
|-----------|---------------------|---------------|
| id        | number              | 1             |
| mediaId   | number (FK → Media) | 1             |
| author    | string              | "Salsabil"    |
| rating    | number (1 à 10)     | 8             |
| comment   | string              | "Great movie" |
| createdAt | date                | 2026-11-30    |

## Entité User (utilisateur)

| Champ        | Type              | Exemple |
|--------------|-------------------|---------|
| id           | number            | 1       |
| username     | string (unique)   | "admin" |
| passwordHash | string (bcrypt)   | ...     |
| role         | `admin` \| `user` | admin   |

## Table de liaison UserMedia (statut personnel)

| Champ   | Type                                  | Exemple |
|---------|---------------------------------------|---------|
| userId  | number (FK → User)                    | 2       |
| mediaId | number (FK → Media)                   | 1       |
| status  | `to_watch` \| `watching` \| `watched` | watched |

Clé primaire composée : (userId, mediaId).

## Relations

- Media 1-N Review : un média possède plusieurs avis, un avis appartient à un seul média.
- User N-N Media (via UserMedia) : un utilisateur suit plusieurs médias, un média est suivi par plusieurs utilisateurs, chacun avec son propre statut.
- Supprimer un média supprime ses avis et les statuts associés (ON DELETE CASCADE).

## Rôles

| Action | Visiteur | user | admin |
|--------|:--------:|:----:|:-----:|
| Consulter les médias et les avis | ✅ | ✅ | ✅ |
| Définir son statut personnel     | ❌ | ✅ | ✅ |
| Publier un avis                  | ❌ | ✅ | ✅ |
| Ajouter / modifier / supprimer un média | ❌ | ❌ | ✅ |
| Modifier / supprimer un avis     | ❌ | ❌ | ✅ |

## Routes de l'API

### Auth
- `POST   /api/auth/login` – connexion, renvoie un token JWT

### Media
- `GET    /api/media` – liste des médias (token facultatif)
- `GET    /api/media/:id` – détail d'un média (token facultatif)
- `GET    /api/media/:id/reviews` – avis d'un média
- `POST   /api/media` – créer un média (admin)
- `PUT    /api/media/:id` – modifier un média (admin)
- `DELETE /api/media/:id` – supprimer un média (admin)
- `PUT    /api/media/:id/status` – définir son statut (connecté)
- `DELETE /api/media/:id/status` – retirer de sa liste (connecté)

### Review
- `GET    /api/reviews` – liste des avis
- `GET    /api/reviews/:id` – détail d'un avis
- `POST   /api/reviews` – créer un avis (connecté)
- `PUT    /api/reviews/:id` – modifier un avis (admin)
- `DELETE /api/reviews/:id` – supprimer un avis (admin)