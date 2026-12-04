# 🎬 CineList

Application web de suivi de films et de séries avec avis, réalisée dans le cadre du module **Développement Angular**.

Les visiteurs consultent le catalogue et les avis. Les utilisateurs connectés gèrent leur propre liste (à voir, en cours, vu) et publient des avis notés sur 10. Les administrateurs gèrent le catalogue.

## Fonctionnalités

- Catalogue de films et séries (CRUD complet réservé aux administrateurs)
- Avis notés de 1 à 10, avec moyenne calculée automatiquement
- Statut de visionnage personnel pour chaque utilisateur
- Authentification par token JWT, avec deux rôles (`admin`, `user`)
- API REST documentée avec Swagger UI
- Lancement complet avec une seule commande Docker

## Technologies

| Partie | Technologies |
|---|---|
| Frontend | Angular 21 (composants standalone, Signals, formulaires réactifs), TypeScript, Vitest |
| Backend | Node.js 20, Express, swagger-jsdoc, swagger-ui-express, jsonwebtoken, bcryptjs |
| Base de données | PostgreSQL 17 |
| Déploiement | Docker, Docker Compose, Nginx |

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (avec Docker Compose)
- Git

## Lancement

```bash
git clone https://github.com/SalsabilKortas/kortas-salsabil-cinelist.git
cd kortas-salsabil-cinelist
docker compose up --build
```

Le fichier `.env` est facultatif : sans lui, des valeurs par défaut sont utilisées. Pour personnaliser les mots de passe, copiez le modèle avant le lancement :

```bash
cp .env.example .env          # macOS / Linux
Copy-Item .env.example .env   # Windows PowerShell
```

Pour arrêter : `Ctrl+C` puis `docker compose down`. Pour repartir d'une base vide : `docker compose down -v`.

## Accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| API REST | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/api-docs |

### Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Administrateur | `admin` | `admin123` |
| Utilisateur | `user` | `user123` |

Des films, séries et avis de démonstration sont insérés automatiquement au premier lancement.

## Documentation de l'API (Swagger UI)

Chaque endpoint est documenté : description, paramètres, corps de requête, codes de réponse et sécurité. Pour tester les routes protégées : se connecter avec `POST /api/auth/login`, copier le token, puis cliquer sur **Authorize**.

![Swagger UI – Media](docs/swagger-media.png)
![Swagger UI – Reviews](docs/swagger-reviews.png)
![Swagger UI – Schemas](docs/swagger-schemas.png)

Le modèle de données complet, les rôles et la liste des routes sont décrits dans [docs/data-model.md](docs/data-model.md).

## Structure du dépôt

```
kortas-salsabil-cinelist/
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/       Application Angular + Dockerfile (Node puis Nginx)
├── backend/        API Express + Dockerfile
├── docs/           Modèle de données, captures Swagger
├── rapport/        Rapport du projet (PDF)
└── presentation/   Support de présentation
```

## Principes Angular mis en œuvre

| Principe | Où le trouver |
|---|---|
| Composants réutilisables, `@Input` / `@Output` | `components/media-card`, `components/review-form` |
| Directives structurelles (`@if`, `@for`, `@empty`) | toutes les pages (`pages/`) |
| Pipes personnalisés | `pipes/rating.pipe.ts`, `pipes/media-status.pipe.ts` |
| Services et injection de dépendances | `services/` |
| Routage et paramètres de route | `app.routes.ts`, `pages/media-detail` (`/media/:id`) |
| Formulaires réactifs et validateur personnalisé | `pages/media-form`, `validators/year.validator.ts` |
| HttpClient (CRUD complet) | `services/media.service.ts`, `services/review.service.ts` |
| Gestion d'état avec Signals | `services/media.service.ts`, `services/auth.service.ts` |
| Tests unitaires | `*.spec.ts` (service, composants, pipe) |
| **Bonus** – Guards | `guards/auth.guard.ts` |
| **Bonus** – Interceptors | `interceptors/auth.interceptor.ts`, `interceptors/error.interceptor.ts` |

## Développement local (sans Docker pour l'API et Angular)

```bash
docker compose up -d db       # base de données seule
cd backend && npm install && npm run dev       # API sur le port 3000
cd frontend && npm install && npx ng serve     # Angular sur le port 4200
```

Tests unitaires du frontend :

```bash
cd frontend
npx ng test --watch=false
```

## Sources externes

- [Documentation Angular](https://angular.dev)
- [Documentation Express](https://expressjs.com)
- [node-postgres (pg)](https://node-postgres.com)
- [swagger-jsdoc](https://github.com/Surnet/swagger-jsdoc) et [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) et [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- [Documentation Docker](https://docs.docker.com)
- [Assistance d'un outil d'IA]

## Auteur

**Salsabil Kortas** – projet individuel, module Développement Angular.