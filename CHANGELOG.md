# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.
Ce projet suit le [Semantic Versioning](https://semver.org/lang/fr/).

## [Non publié]

## [1.2.0] - 2026-12-13

- **Statistiques par local dans la vue des postes (`ListePostes`) :**
  - Ajout de la méthode `obtenirStatLocal(id)` dans le client API (`GET /api/locaux/{id}/stat`).
  - Affichage du **temps moyen de résolution** (`MOY. RÉSOLUTION`, en minutes ou `N/A`) et du **poste le plus signalé** (`POSTE + SIGNALÉ`, numéro du poste ou `AUCUN`) dans la grille de KPI d'un local.
  - Alimentation du compteur `TICKETS ACTIFS` directement depuis les statistiques agrégées du local.
- **Tests unitaires :**
  - Ajout des tests Vitest pour `api.obtenirStatLocal` dans `client.test.js`.
  - Ajout des tests d'affichage des statistiques (valeurs calculées et cas `N/A` / `AUCUN`) dans `ListePostes.test.jsx`.
  
## [1.1.0] - 2026-12-12

### Ajouté
- **Thème visuel Cyberpunk / Dark Neon :** refonte graphique complète avec polices `Orbitron` et `JetBrains Mono`, grille de fond animée, cartes biseautées (`clip-path`) et indicateurs lumineux.
- **Composant réutilisable `<GrilleKpi />` :** bandeau de télémétrie à 4 indicateurs déployé sur les vues *Locaux*, *Postes* et *Incidents*.
- **Supervision sectorielle des locaux (`ListeLocaux`) :** regroupement des locaux par bâtiment (`SECTEUR`), onglets de filtrage rapide et jauge visuelle de disponibilité des postes par local (avec gestion des locaux vides `N/A`).
- **Tableau de bord des postes (`ListePostes`) :** filtres par état (`TOUS`, `FONCTIONNELS`, `HORS SERVICE`), affichage des tickets actifs par terminal et lien direct de signalement pré-rempli.
- **Barre de navigation et pied de page HUD (`BarreNavigation`, `Footer`) :** horloge système en temps réel, compteur dynamique d'incidents actifs, voyants d'état de connexion à l'API (`SYS::ONLINE` / `STATUS::CONNECTED`) et icône vectorielle `/favicon.svg`.
- **Tests unitaires des composants et vues (`src/__tests__/`) :** ajout des suites Vitest (`jsdom`, `@testing-library/react`) pour les composants HUD (`components.test.jsx`) et les 5 pages de l'application (`ListeLocaux.test.jsx`, `ListePostes.test.jsx`, `ListeIncidents.test.jsx`, `CreerIncident.test.jsx`, `DetailIncident.test.jsx`), portant la couverture globale à ~90 %.
- **Pipeline CI/CD & GitOps AKS :** séparation de la configuration Helm dans le dépôt `incidents-labo-kube_config` avec mise à jour automatique des tags d'images GHCR et déploiement atomique sur Azure Kubernetes Service.

### Modifié
- **Formulaire de signalement (`CreerIncident`) :** sélection en cascade à 3 niveaux (Bâtiment → Local → Poste), gestion des états vides/désactivés, pré-remplissage via paramètres d'URL et tri naturel des bâtiments via `localeCompare('fr', { numeric: true })`.
- **Vue détaillée d'un incident (`DetailIncident`) :** passage à une mise en page structurée à deux colonnes (détails de l'incident et panneau d'actions/statuts).
- **Configuration de test (`vite.config.js`) :** activation de l'environnement `jsdom` et inclusion explicite de `src/**/*.{js,jsx}` dans le rapport de couverture V8/LCOV.
- **Optimisation CSS (`index.css`) :** nettoyage des variables inutilisées et ciblage des transitions CSS pour l'analyse statique SonarCloud.

## [1.0.0] - 2026-12-11

### Ajouté
- Pipeline CI/CD complet avec GitHub Actions (`oxlint`, tests unitaires et couverture Vitest, build Vite, analyse statique SonarCloud avec Quality Gate bloquant, scan de vulnérabilités Trivy SARIF et bloquant, publication automatique sur GHCR et création de Release sur tag).
- Conteneurisation Docker multi-architecture (`linux/amd64` et `linux/arm64` via QEMU) avec serveur Nginx configuré pour le routage SPA (`Dockerfile`, `nginx.conf`, `.dockerignore`).
- Infrastructure de tests unitaires et de couverture avec Vitest (`vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`) et suite de tests unitaires complète pour le client API (`src/__tests__/client.test.js`).