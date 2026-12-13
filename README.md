# incidents-labo-frontend

Interface React (Vite) au thème **Cyberpunk / Dark Neon** permettant de superviser les locaux et postes informatiques en temps réel, signaler des incidents et suivre leur résolution. Elle consomme l'API REST du service backend ([`incidents-labo-backend`](https://github.com/Nashaky-organization/incidents-labo-backend.git)) sans aucune donnée simulée.

![Frontend CI](https://github.com/Nashaky-organization/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)
[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=Nashaky-organization_incidents-labo-frontend&metric=alert_status&token=c4beb99a57e43d27b2521f287f11f04f8d2403b7)](https://sonarcloud.io/summary/new_code?id=Nashaky-organization_incidents-labo-frontend)

## Démarrer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...` sont automatiquement redirigés vers le backend (`http://localhost:8080`) grâce au proxy configuré dans `vite.config.js` — démarrez donc aussi le backend en parallèle.

## Tests, qualité et build de production

```bash
# Vérifier le style de code avec oxlint
npm run lint

# Exécuter les tests unitaires et générer le rapport de couverture
npm run test:coverage

# Construire les fichiers statiques dans dist/
npm run build
```

Les fichiers statiques sont générés dans `dist/`. En production (Kubernetes), c'est l'Ingress qui route les requêtes `/api` vers le backend et `/` vers ces fichiers statiques — aucune URL de backend n'est codée en dur dans le frontend.

## Structure

| Dossier / Fichier | Rôle |
|---|---|
| `public/favicon.svg` | Icône vectorielle (moniteur et alerte) partagée entre l'onglet et la barre HUD |
| `src/api` | Client HTTP centralisé (`fetch`) vers l'API REST |
| `src/pages` | Les 5 vues de l'application (`ListeLocaux`, `ListePostes`, `ListeIncidents`, `CreerIncident`, `DetailIncident`) |
| `src/components` | Composants réutilisables (`BarreNavigation`, `Footer`, `GrilleKpi`, `EtatsAffichage`) |
| `src/index.css` | Thème Cyberpunk / Dark Neon, variables CSS et grilles responsives |
| `src/__tests__` | Suites de tests unitaires Vitest (`client`, composants HUD et les 5 pages) |

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Liste des locaux | Télémétrie globale, filtrage par bâtiment (`SECTEUR`) et jauge de disponibilité par local |
| `/locaux/:localId/postes` | Postes d'un local | Indicateurs du local, filtres par état, tickets actifs et signalement pré-rempli |
| `/incidents` | Liste des incidents | Indicateurs de tickets et filtres par statut et priorité |
| `/incidents/nouveau` | Signaler un incident | Formulaire en cascade à 3 niveaux (Bâtiment $\rightarrow$ Local $\rightarrow$ Poste) avec pré-remplissage par URL |
| `/incidents/:id` | Détail d'un incident | Vue à deux colonnes avec fiche technique et changement de statut |

## Déploiement Docker & GitOps (GHCR / AKS)

À chaque création d'un tag `v*.*.*`, le pipeline CI/CD :
1. Exécute les tests (`Vitest`), le linter (`oxlint`), l'analyse `SonarCloud` et le scan de vulnérabilités `Trivy`.
2. Construit et publie l'image multi-architecture (`linux/amd64` et `linux/arm64`) sur GitHub Container Registry.
3. Met à jour automatiquement le tag d'image dans le dépôt GitOps `incidents-labo-kube_config` pour déclencher le déploiement sur Azure Kubernetes Service (AKS).

Exécution manuelle du conteneur :

```bash
docker pull ghcr.io/nashaky-organization/incidents-labo-frontend:latest
docker run -d -p 8080:80 ghcr.io/nashaky-organization/incidents-labo-frontend:latest
```