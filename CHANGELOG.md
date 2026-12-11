# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.
Ce projet suit le [Semantic Versioning](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté
- Pipeline CI/CD complet avec GitHub Actions (`oxlint`, infrastructure Vitest, build Vite, analyse statique SonarCloud avec Quality Gate bloquant, scan de vulnérabilités Trivy SARIF et bloquant, publication automatique sur GHCR et création de Release sur tag).
- Conteneurisation Docker avec serveur Nginx configuré pour le routage SPA (`Dockerfile`, `nginx.conf`, `.dockerignore`).
- Infrastructure de tests unitaires et de couverture avec Vitest (`vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`).