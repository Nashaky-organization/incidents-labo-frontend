# incidents-labo-api — Frontend

Interface React (Vite) permettant de consulter les locaux et postes, signaler des incidents et suivre
leur résolution. Elle consomme l'API REST du dossier `backend/` (aucune donnée simulée/mockée).

## Démarrer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...` sont
automatiquement redirigés vers le backend (`http://localhost:8080`) grâce au proxy configuré dans
`vite.config.js` — démarrez donc aussi le backend en parallèle.

## Tests, qualité et build de production

```bash
# Vérifier le style de code avec oxlint
npm run lint

# Exécuter les tests unitaires et générer le rapport de couverture
npx vitest run --coverage

# Construire les fichiers statiques dans dist/
npm run build
```

Les fichiers statiques sont générés dans `dist/`. En production (Kubernetes), c'est l'Ingress qui route
les requêtes `/api` vers le backend et `/` vers ces fichiers statiques — aucune URL de backend n'est
donc codée en dur dans le frontend.

## Structure

| Dossier | Rôle |
|---|---|
| `src/api` | Client HTTP centralisé (`fetch`) vers l'API REST |
| `src/pages` | Les 5 pages de l'application |
| `src/components` | Composants réutilisables (navigation, états de chargement/erreur) |
| `src/index.css` | Variables de thème et styles globaux — personnalisez-les pour votre identité visuelle |

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Liste des locaux | Affiche tous les locaux |
| `/locaux/:localId/postes` | Postes d'un local | Liste des postes d'un local sélectionné |
| `/incidents` | Liste des incidents | Avec filtres par statut et priorité |
| `/incidents/nouveau` | Signaler un incident | Formulaire de création |
| `/incidents/:id` | Détail d'un incident | Détails + changement de statut |

## État du build

![Frontend CI](https://github.com/Nashaky-organization/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)
[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=Nashaky-organization_incidents-labo-frontend&metric=alert_status&token=c4beb99a57e43d27b2521f287f11f04f8d2403b7)](https://sonarcloud.io/summary/new_code?id=Nashaky-organization_incidents-labo-frontend)

## Déploiement Docker (GHCR)

L'image multi-architecture (`linux/amd64` et `linux/arm64`) publiée automatiquement sur chaque tag `v*.*.*` est disponible sur GitHub Container Registry :

```bash
docker pull ghcr.io/nashaky-organization/incidents-labo-frontend:latest
docker run -d -p 8080:80 ghcr.io/nashaky-organization/incidents-labo-frontend:latest
```