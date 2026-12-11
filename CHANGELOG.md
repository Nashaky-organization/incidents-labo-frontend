# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.
Ce projet suit le [Semantic Versioning](https://semver.org/lang/fr/).

## [Non publié]

## [1.0.0] - 2026-12-11

### Ajouté
- Pipeline CI/CD complet avec GitHub Actions (`oxlint`, tests unitaires et couverture Vitest, build Vite, analyse statique SonarCloud avec Quality Gate bloquant, scan de vulnérabilités Trivy SARIF et bloquant, publication automatique sur GHCR et création de Release sur tag).
- Conteneurisation Docker multi-architecture (`linux/amd64` et `linux/arm64` via QEMU) avec serveur Nginx configuré pour le routage SPA (`Dockerfile`, `nginx.conf`, `.dockerignore`).
- Infrastructure de tests unitaires et de couverture avec Vitest (`vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`) et suite de tests unitaires complète pour le client API (`src/__tests__/client.test.js`).